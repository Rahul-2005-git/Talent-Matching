"""
Role Routes
GET    /api/roles        — list all roles
POST   /api/roles        — create a new role
PUT    /api/roles/<id>   — update a role
DELETE /api/roles/<id>   — delete a role
GET    /api/roles/<id>   — get single role
"""

from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, request, jsonify, current_app

roles_bp = Blueprint("roles", __name__)


def _serialize(doc):
    doc["id"] = str(doc.get("_id", ""))
    doc.pop("_id", None)
    return doc


# ─── List all roles ───────────────────────────────────────────────────────────
@roles_bp.route("/roles", methods=["GET"])
def get_roles():
    mongo = current_app.mongo
    roles = [_serialize(doc) for doc in mongo.db.roles.find()]
    return jsonify({"roles": roles, "total": len(roles)})


# ─── Get single role ──────────────────────────────────────────────────────────
@roles_bp.route("/roles/<role_id>", methods=["GET"])
def get_role(role_id):
    mongo = current_app.mongo
    try:
        doc = mongo.db.roles.find_one({"_id": ObjectId(role_id)})
    except InvalidId:
        return jsonify({"error": "Invalid role ID"}), 400
    if not doc:
        return jsonify({"error": "Role not found"}), 404
    return jsonify(_serialize(doc))


# ─── Create role ──────────────────────────────────────────────────────────────
@roles_bp.route("/roles", methods=["POST"])
def create_role():
    mongo = current_app.mongo
    data = request.get_json()

    required_fields = ["title", "required_skills"]
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing required field: {field}"}), 400

    # Default weights
    weights = data.get("weights", {
        "skill": 40, "experience": 20, "project": 20,
        "education": 10, "certification": 10
    })

    role = {
        "title": data["title"],
        "description": data.get("description", ""),
        "required_skills": data["required_skills"],
        "experience_min": int(data.get("experience_min", 0)),
        "experience_max": int(data.get("experience_max", 10)),
        "required_education": data.get("required_education", []),
        "preferred_certifications": data.get("preferred_certifications", []),
        "weights": weights,
        "openings": int(data.get("openings", 1))
    }

    result = mongo.db.roles.insert_one(role)
    role["id"] = str(result.inserted_id)
    role.pop("_id", None)

    return jsonify({"role": role, "message": "Role created successfully"}), 201


# ─── Update role ──────────────────────────────────────────────────────────────
@roles_bp.route("/roles/<role_id>", methods=["PUT"])
def update_role(role_id):
    mongo = current_app.mongo
    data = request.get_json()

    try:
        oid = ObjectId(role_id)
    except InvalidId:
        return jsonify({"error": "Invalid role ID"}), 400

    # Don't allow overwriting _id
    data.pop("_id", None)
    data.pop("id", None)

    result = mongo.db.roles.update_one({"_id": oid}, {"$set": data})
    if result.matched_count == 0:
        return jsonify({"error": "Role not found"}), 404

    return jsonify({"message": "Role updated successfully"})


# ─── Delete role ──────────────────────────────────────────────────────────────
@roles_bp.route("/roles/<role_id>", methods=["DELETE"])
def delete_role(role_id):
    mongo = current_app.mongo
    try:
        result = mongo.db.roles.delete_one({"_id": ObjectId(role_id)})
    except InvalidId:
        return jsonify({"error": "Invalid role ID"}), 400

    if result.deleted_count == 0:
        return jsonify({"error": "Role not found"}), 404
    return jsonify({"message": "Role deleted successfully"})
