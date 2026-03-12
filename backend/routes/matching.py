"""
Matching Routes
POST /api/run-matching          — run algorithm for a role
GET  /api/matching-results      — list all past matching runs
GET  /api/matching-results/<id> — single run details
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app
from algorithms.matching_engine import run_matching

matching_bp = Blueprint("matching", __name__)


def _serialize(doc):
    doc["id"] = str(doc.get("_id", ""))
    doc.pop("_id", None)
    return doc


# ─── Run matching ─────────────────────────────────────────────────────────────
@matching_bp.route("/run-matching", methods=["POST"])
def run_matching_route():
    mongo = current_app.mongo
    data = request.get_json()

    role_id = data.get("role_id")
    if not role_id:
        return jsonify({"error": "role_id is required"}), 400

    # Fetch role
    try:
        role_doc = mongo.db.roles.find_one({"_id": ObjectId(role_id)})
    except InvalidId:
        return jsonify({"error": "Invalid role ID"}), 400

    if not role_doc:
        return jsonify({"error": "Role not found"}), 404

    # Optional: allow overriding weights per run
    if "weights" in data:
        role_doc["weights"] = data["weights"]

    # Fetch all available candidates
    candidates = list(mongo.db.candidates.find({"available": {"$ne": False}}))
    if not candidates:
        return jsonify({"error": "No candidates in database. Please upload a dataset first."}), 400

    # Run the matching algorithm
    results = run_matching(candidates, role_doc)

    # Store the run in matching_results collection
    run_doc = {
        "role_id": str(role_doc["_id"]),
        "role_title": role_doc["title"],
        "run_at": datetime.utcnow().isoformat(),
        "total_candidates": len(candidates),
        "results": results[:50],  # Store top 50 to keep doc size manageable
        "weights_used": role_doc.get("weights", {}),
    }
    insert_result = mongo.db.matching_results.insert_one(run_doc)
    run_doc["id"] = str(insert_result.inserted_id)
    run_doc.pop("_id", None)

    return jsonify({
        "run_id": run_doc["id"],
        "role_title": role_doc["title"],
        "total_candidates": len(candidates),
        "results": results,   # Return ALL results to the UI
        "message": f"Matching completed. {len(results)} candidates ranked."
    })


# ─── List all matching runs ────────────────────────────────────────────────────
@matching_bp.route("/matching-results", methods=["GET"])
def get_matching_results():
    mongo = current_app.mongo
    limit = int(request.args.get("limit", 20))
    runs = list(
        mongo.db.matching_results
        .find({}, {"results": 0})   # Exclude large results array for listing
        .sort("run_at", -1)
        .limit(limit)
    )
    return jsonify({"runs": [_serialize(r) for r in runs]})


# ─── Single run detail ────────────────────────────────────────────────────────
@matching_bp.route("/matching-results/<run_id>", methods=["GET"])
def get_matching_result(run_id):
    mongo = current_app.mongo
    try:
        doc = mongo.db.matching_results.find_one({"_id": ObjectId(run_id)})
    except InvalidId:
        return jsonify({"error": "Invalid run ID"}), 400

    if not doc:
        return jsonify({"error": "Run not found"}), 404
    return jsonify(_serialize(doc))
