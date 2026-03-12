"""
Candidate Routes
GET  /api/candidates          — list with search/filter/pagination
POST /api/upload-dataset      — bulk import from JSON or CSV
GET  /api/candidate/<id>      — single candidate detail
DELETE /api/candidate/<id>    — remove candidate
"""

import json
import csv
import io
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, request, jsonify, current_app

candidates_bp = Blueprint("candidates", __name__)


def _serialize(doc):
    """Convert MongoDB ObjectId to string for JSON serialisation."""
    doc["id"] = str(doc.get("_id", ""))
    doc.pop("_id", None)
    return doc


# ─── List candidates ───────────────────────────────────────────────────────────
@candidates_bp.route("/candidates", methods=["GET"])
def get_candidates():
    mongo = current_app.mongo
    page = int(request.args.get("page", 1))
    limit = int(request.args.get("limit", 20))
    search = request.args.get("search", "").strip()
    skill_filter = request.args.get("skill", "").strip()
    location_filter = request.args.get("location", "").strip()

    query = {}

    # Full-text search on name
    if search:
        query["name"] = {"$regex": search, "$options": "i"}

    # Filter by skill
    if skill_filter:
        query["skills"] = {"$in": [skill_filter]}

    # Filter by location
    if location_filter:
        query["location"] = {"$regex": location_filter, "$options": "i"}

    total = mongo.db.candidates.count_documents(query)
    cursor = (
        mongo.db.candidates.find(query)
        .skip((page - 1) * limit)
        .limit(limit)
    )

    candidates = [_serialize(doc) for doc in cursor]

    return jsonify({
        "candidates": candidates,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit
    })


# ─── Upload / bulk import dataset ─────────────────────────────────────────────
@candidates_bp.route("/upload-dataset", methods=["POST"])
def upload_dataset():
    mongo = current_app.mongo

    # Accept either a file upload or a JSON body
    if request.files.get("file"):
        file = request.files["file"]
        filename = file.filename.lower()

        if filename.endswith(".json"):
            data = json.load(file)
        elif filename.endswith(".csv"):
            content = file.read().decode("utf-8")
            reader = csv.DictReader(io.StringIO(content))
            data = []
            for row in reader:
                # Explode semicolon-separated skill / cert / project lists
                row["skills"] = [s.strip() for s in row.get("skills", "").split(";") if s.strip()]
                row["certifications"] = [c.strip() for c in row.get("certifications", "").split(";") if c.strip()]
                row["projects"] = [p.strip() for p in row.get("projects", "").split(";") if p.strip()]
                row["experience_years"] = int(float(row.get("experience_years", 0)))
                row["available"] = row.get("available", "True").lower() == "true"
                data.append(row)
        else:
            return jsonify({"error": "Unsupported file type. Use JSON or CSV."}), 400

    elif request.is_json:
        data = request.get_json()
        if not isinstance(data, list):
            return jsonify({"error": "JSON body must be an array of candidates."}), 400
    else:
        return jsonify({"error": "No data provided."}), 400

    if not data:
        return jsonify({"error": "Empty dataset."}), 400

    # Remove duplicate _id keys to let MongoDB auto-generate them
    for doc in data:
        doc.pop("_id", None)

    result = mongo.db.candidates.insert_many(data)
    return jsonify({
        "inserted": len(result.inserted_ids),
        "message": f"Successfully imported {len(result.inserted_ids)} candidates."
    }), 201


# ─── Single candidate ─────────────────────────────────────────────────────────
@candidates_bp.route("/candidate/<candidate_id>", methods=["GET"])
def get_candidate(candidate_id):
    mongo = current_app.mongo
    try:
        oid = ObjectId(candidate_id)
    except InvalidId:
        # Try matching by custom _id string
        doc = mongo.db.candidates.find_one({"_id": candidate_id})
        if not doc:
            return jsonify({"error": "Candidate not found"}), 404
        return jsonify(_serialize(doc))

    doc = mongo.db.candidates.find_one({"_id": oid})
    if not doc:
        return jsonify({"error": "Candidate not found"}), 404
    return jsonify(_serialize(doc))


# ─── Delete candidate ──────────────────────────────────────────────────────────
@candidates_bp.route("/candidate/<candidate_id>", methods=["DELETE"])
def delete_candidate(candidate_id):
    mongo = current_app.mongo
    try:
        oid = ObjectId(candidate_id)
        result = mongo.db.candidates.delete_one({"_id": oid})
    except InvalidId:
        result = mongo.db.candidates.delete_one({"_id": candidate_id})

    if result.deleted_count == 0:
        return jsonify({"error": "Candidate not found"}), 404
    return jsonify({"message": "Candidate deleted successfully"})


# ─── Stats endpoint (skills distribution etc.) ────────────────────────────────
@candidates_bp.route("/candidates/stats", methods=["GET"])
def candidate_stats():
    mongo = current_app.mongo

    # Aggregate top skills
    pipeline_skills = [
        {"$unwind": "$skills"},
        {"$group": {"_id": "$skills", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 15}
    ]
    top_skills = [
        {"skill": d["_id"], "count": d["count"]}
        for d in mongo.db.candidates.aggregate(pipeline_skills)
    ]

    # Experience distribution
    pipeline_exp = [
        {"$bucket": {
            "groupBy": "$experience_years",
            "boundaries": [0, 1, 3, 6, 10, 20],
            "default": "Other",
            "output": {"count": {"$sum": 1}}
        }}
    ]
    exp_dist_raw = list(mongo.db.candidates.aggregate(pipeline_exp))
    labels = ["0 yrs", "1-2 yrs", "3-5 yrs", "6-9 yrs", "10+ yrs"]
    exp_dist = []
    for i, bucket in enumerate(exp_dist_raw):
        if i < len(labels):
            exp_dist.append({"range": labels[i], "count": bucket["count"]})

    # Location distribution
    pipeline_loc = [
        {"$group": {"_id": "$location", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ]
    locations = [
        {"location": d["_id"], "count": d["count"]}
        for d in mongo.db.candidates.aggregate(pipeline_loc)
    ]

    total = mongo.db.candidates.count_documents({})

    return jsonify({
        "total_candidates": total,
        "top_skills": top_skills,
        "experience_distribution": exp_dist,
        "location_distribution": locations
    })
