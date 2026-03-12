"""
Automated Talent Matching System — Flask Backend
=================================================
Main application entry point. Registers all blueprints and configures Flask.
"""

import os
import json
from flask import Flask
from flask_cors import CORS
from flask_pymongo import PyMongo

# ─── App factory ──────────────────────────────────────────────────────────────
def create_app():
    app = Flask(__name__)

    # CORS: allow all origins for development (restrict in production)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # MongoDB configuration
    mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/talent_matching")
    app.config["MONGO_URI"] = mongo_uri

    # Initialise PyMongo
    mongo = PyMongo(app)
    app.mongo = mongo

    # ── Register blueprints ────────────────────────────────────────────────
    from routes.candidates import candidates_bp
    from routes.roles import roles_bp
    from routes.matching import matching_bp
    from routes.dashboard import dashboard_bp

    app.register_blueprint(candidates_bp, url_prefix="/api")
    app.register_blueprint(roles_bp, url_prefix="/api")
    app.register_blueprint(matching_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")

    # ── Seed default roles on first run ───────────────────────────────────
    with app.app_context():
        _seed_default_roles(mongo)

    return app


def _seed_default_roles(mongo):
    """Insert default IT job roles if the roles collection is empty."""
    if mongo.db.roles.count_documents({}) > 0:
        return  # already seeded

    default_roles = [
        {
            "title": "Frontend Developer",
            "description": "Build responsive UIs with modern JS frameworks",
            "required_skills": ["React", "JavaScript", "HTML", "CSS", "TypeScript"],
            "experience_min": 1,
            "experience_max": 4,
            "required_education": ["B.Tech", "BCA", "MCA", "B.Sc"],
            "preferred_certifications": [],
            "weights": {"skill": 40, "experience": 20, "project": 20, "education": 10, "certification": 10},
            "openings": 3
        },
        {
            "title": "Backend Developer",
            "description": "Design and build scalable REST APIs and microservices",
            "required_skills": ["Python", "Java", "Node.js", "SQL", "REST API", "Docker"],
            "experience_min": 2,
            "experience_max": 6,
            "required_education": ["B.Tech", "M.Tech", "MCA"],
            "preferred_certifications": ["AWS Certified Developer"],
            "weights": {"skill": 40, "experience": 25, "project": 15, "education": 10, "certification": 10},
            "openings": 4
        },
        {
            "title": "Full Stack Developer",
            "description": "End-to-end web development across frontend and backend",
            "required_skills": ["React", "Node.js", "JavaScript", "MongoDB", "SQL", "Git"],
            "experience_min": 2,
            "experience_max": 7,
            "required_education": ["B.Tech", "MCA", "M.Tech"],
            "preferred_certifications": [],
            "weights": {"skill": 45, "experience": 20, "project": 20, "education": 10, "certification": 5},
            "openings": 5
        },
        {
            "title": "Data Scientist",
            "description": "Analyse large datasets and build predictive ML models",
            "required_skills": ["Python", "Machine Learning", "Pandas", "NumPy", "Scikit-learn", "SQL"],
            "experience_min": 1,
            "experience_max": 5,
            "required_education": ["B.Tech", "M.Tech", "M.Sc", "Ph.D"],
            "preferred_certifications": ["Google Data Analytics", "TensorFlow Developer Certificate"],
            "weights": {"skill": 45, "experience": 20, "project": 20, "education": 10, "certification": 5},
            "openings": 2
        },
        {
            "title": "DevOps Engineer",
            "description": "Manage CI/CD, infrastructure, and cloud deployments",
            "required_skills": ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Git", "Terraform"],
            "experience_min": 3,
            "experience_max": 8,
            "required_education": ["B.Tech", "B.E.", "M.Tech"],
            "preferred_certifications": ["AWS Certified Solutions Architect", "Certified Kubernetes Administrator"],
            "weights": {"skill": 40, "experience": 25, "project": 15, "education": 10, "certification": 10},
            "openings": 2
        },
        {
            "title": "Machine Learning Engineer",
            "description": "Build and deploy production ML models at scale",
            "required_skills": ["Python", "TensorFlow", "PyTorch", "Machine Learning", "Deep Learning", "AWS"],
            "experience_min": 2,
            "experience_max": 7,
            "required_education": ["B.Tech", "M.Tech", "Ph.D"],
            "preferred_certifications": ["TensorFlow Developer Certificate", "AWS Certified Solutions Architect"],
            "weights": {"skill": 45, "experience": 20, "project": 20, "education": 10, "certification": 5},
            "openings": 2
        },
        {
            "title": "Mobile App Developer",
            "description": "Build native and cross-platform mobile applications",
            "required_skills": ["React Native", "Flutter", "JavaScript", "Android", "iOS"],
            "experience_min": 1,
            "experience_max": 5,
            "required_education": ["B.Tech", "BCA", "MCA"],
            "preferred_certifications": [],
            "weights": {"skill": 45, "experience": 20, "project": 25, "education": 5, "certification": 5},
            "openings": 3
        },
        {
            "title": "Cloud Architect",
            "description": "Design and oversee cloud infrastructure strategy",
            "required_skills": ["AWS", "Azure", "GCP", "Terraform", "Kubernetes", "CI/CD", "Docker"],
            "experience_min": 5,
            "experience_max": 15,
            "required_education": ["B.Tech", "M.Tech", "MBA"],
            "preferred_certifications": ["AWS Certified Solutions Architect", "Google Cloud Professional", "Azure Administrator"],
            "weights": {"skill": 35, "experience": 30, "project": 15, "education": 10, "certification": 10},
            "openings": 1
        }
    ]

    mongo.db.roles.insert_many(default_roles)
    print(f"✅ Seeded {len(default_roles)} default job roles")


# ─── Run ───────────────────────────────────────────────────────────────────────
app = create_app()

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
