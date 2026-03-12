"""
Dashboard Routes
GET /api/dashboard/stats — summary stats for the main dashboard
"""

from flask import Blueprint, jsonify, current_app

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/dashboard/stats", methods=["GET"])
def dashboard_stats():
    mongo = current_app.mongo

    total_candidates = mongo.db.candidates.count_documents({})
    total_roles = mongo.db.roles.count_documents({})
    total_runs = mongo.db.matching_results.count_documents({})

    # Latest 5 matching runs
    recent_runs = list(
        mongo.db.matching_results
        .find({}, {"results": 0})
        .sort("run_at", -1)
        .limit(5)
    )
    for r in recent_runs:
        r["id"] = str(r.pop("_id"))

    # Top 5 candidates across all runs (by highest score achieved)
    pipeline_top = [
        {"$unwind": "$results"},
        {"$sort": {"results.final_score": -1}},
        {"$limit": 5},
        {"$project": {
            "role_title": 1,
            "candidate_name": "$results.candidate_name",
            "score": "$results.final_score",
            "skills": "$results.skills",
            "experience": "$results.experience_years"
        }}
    ]
    top_candidates = []
    for doc in mongo.db.matching_results.aggregate(pipeline_top):
        doc["id"] = str(doc.pop("_id"))
        top_candidates.append(doc)

    # Role distribution (openings count)
    roles_summary = []
    for role in mongo.db.roles.find({}, {"title": 1, "openings": 1, "required_skills": 1}):
        roles_summary.append({
            "id": str(role["_id"]),
            "title": role["title"],
            "openings": role.get("openings", 1),
            "skills_count": len(role.get("required_skills", []))
        })

    return jsonify({
        "total_candidates": total_candidates,
        "total_roles": total_roles,
        "total_matching_runs": total_runs,
        "recent_runs": recent_runs,
        "top_candidates": top_candidates,
        "roles_summary": roles_summary
    })
