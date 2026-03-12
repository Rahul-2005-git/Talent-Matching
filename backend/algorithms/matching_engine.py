"""
Matching Engine for Automated Talent Matching System
─────────────────────────────────────────────────────
Implements a weighted multi-factor scoring algorithm to rank candidates
against a given IT job role.

Score Formula:
  Match Score = (Skill Match × Skill Weight)
              + (Experience Match × Exp Weight)
              + (Project Match × Project Weight)
              + (Education Match × Education Weight)
              + (Certification Match × Cert Weight)

All weights are user-configurable per role. Default weights sum to 100.
"""

import re
from typing import Dict, List, Any, Optional

# ─── Education tier mapping ─────────────────────────────────────────────────
# Maps education qualifications to numeric tier (higher = more qualified)
EDUCATION_TIERS = {
    "ph.d": 5,
    "m.tech": 4, "mtech": 4,
    "m.e.": 4, "me ": 4,
    "mca": 3, "m.ca": 3,
    "mba": 3,
    "m.sc": 3, "msc": 3,
    "b.tech": 2, "btech": 2,
    "b.e.": 2, "be ": 2,
    "bca": 1, "b.ca": 1,
    "b.sc": 1, "bsc": 1,
    "diploma": 0,
}


def _education_tier(education_str: str) -> int:
    """Return the numeric tier for an education string."""
    edu_lower = education_str.lower()
    for key, tier in EDUCATION_TIERS.items():
        if key in edu_lower:
            return tier
    return 1  # default: undergraduate level


def _normalize_skill(skill: str) -> str:
    """Lowercase and strip punctuation for comparison."""
    return re.sub(r"[^a-z0-9]", "", skill.lower())


def calculate_skill_match(candidate_skills: List[str],
                          required_skills: List[str]) -> Dict[str, Any]:
    """
    Calculate what percentage of required skills the candidate has.

    Uses normalized string comparison (case-insensitive, punctuation-free).
    Returns a dict with the raw score and which skills matched / were missing.
    """
    if not required_skills:
        return {"score": 1.0, "matched": [], "missing": [], "total_required": 0}

    norm_candidate = {_normalize_skill(s): s for s in candidate_skills}
    norm_required = [_normalize_skill(s) for s in required_skills]

    matched = []
    missing = []
    for idx, norm_req in enumerate(norm_required):
        if norm_req in norm_candidate:
            matched.append(required_skills[idx])
        else:
            missing.append(required_skills[idx])

    score = len(matched) / len(required_skills)
    return {
        "score": score,
        "matched": matched,
        "missing": missing,
        "total_required": len(required_skills),
        "total_matched": len(matched)
    }


def calculate_experience_match(candidate_years: int,
                                min_years: int,
                                max_years: int) -> Dict[str, Any]:
    """
    Score how well the candidate's experience fits the required range.

    - If within range: full score (1.0)
    - If slightly above range: 0.8 (overqualified, still good)
    - If below range: proportional score
    - If way above: 0.7 (too overqualified, may ask for high salary)
    """
    if min_years == 0 and max_years == 0:
        # No experience requirement set
        return {"score": 1.0, "status": "no_requirement"}

    if min_years <= candidate_years <= max_years:
        return {"score": 1.0, "status": "perfect_match"}

    if candidate_years > max_years:
        overshoot = candidate_years - max_years
        if overshoot <= 2:
            return {"score": 0.8, "status": "slightly_overqualified"}
        return {"score": 0.65, "status": "overqualified"}

    # Under minimum
    if min_years > 0:
        ratio = candidate_years / min_years
        return {"score": round(min(ratio, 0.95), 3), "status": "underqualified"}

    return {"score": 0.5, "status": "no_experience"}


def calculate_education_match(candidate_education: str,
                               required_education: List[str]) -> Dict[str, Any]:
    """
    Score education match.

    - Exact keyword match: 1.0
    - Higher tier than required: 1.0 (overqualified is acceptable for education)
    - One tier below: 0.7
    - Two or more tiers below: 0.4
    """
    if not required_education:
        return {"score": 1.0, "status": "no_requirement"}

    candidate_tier = _education_tier(candidate_education)

    # Check each required education option (OR logic)
    req_tiers = [_education_tier(e) for e in required_education]
    min_req_tier = min(req_tiers)

    # Direct keyword match
    candidate_lower = candidate_education.lower()
    for req in required_education:
        req_keywords = req.lower().replace("(", "").replace(")", "").split()
        if any(kw in candidate_lower for kw in req_keywords if len(kw) > 2):
            return {"score": 1.0, "status": "exact_match"}

    # Tier-based comparison
    if candidate_tier >= min_req_tier:
        return {"score": 1.0, "status": "tier_match"}
    elif candidate_tier == min_req_tier - 1:
        return {"score": 0.7, "status": "slightly_below"}
    else:
        return {"score": 0.4, "status": "below_requirement"}


def calculate_certification_match(candidate_certs: List[str],
                                   preferred_certs: List[str]) -> Dict[str, Any]:
    """
    Score certification match.

    Certifications are treated as nice-to-have (bonus points).
    Even zero certifications is acceptable (score = 0.5 baseline).
    """
    if not preferred_certs:
        return {"score": 1.0, "matched": [], "status": "no_requirement"}

    norm_candidate = [_normalize_skill(c) for c in candidate_certs]

    matched = []
    for cert in preferred_certs:
        if _normalize_skill(cert) in norm_candidate:
            matched.append(cert)

    # Baseline of 0.5 — having zero certs isn't disqualifying
    ratio = len(matched) / len(preferred_certs)
    score = 0.5 + (0.5 * ratio)

    return {
        "score": round(score, 3),
        "matched": matched,
        "total_preferred": len(preferred_certs),
        "total_matched": len(matched)
    }


def calculate_project_match(candidate_projects: List[str],
                              required_skills: List[str],
                              min_projects: int = 1) -> Dict[str, Any]:
    """
    Score project relevance.

    Since project names are free-form, we use keyword overlap between
    project names and required skills as a proxy for relevance.
    We also consider the sheer number of projects.
    """
    if not candidate_projects:
        return {"score": 0.3, "status": "no_projects"}

    # Quantity score
    qty_score = min(len(candidate_projects) / max(min_projects, 3), 1.0)

    # Relevance score: how many projects mention a relevant keyword
    relevant_keywords = {_normalize_skill(s) for s in required_skills}
    relevant_count = 0
    for proj in candidate_projects:
        proj_words = {_normalize_skill(w) for w in proj.split()}
        if proj_words & relevant_keywords:
            relevant_count += 1

    relevance_score = relevant_count / len(candidate_projects) if candidate_projects else 0

    # Blend: 60% quantity, 40% relevance
    combined = (0.6 * qty_score) + (0.4 * relevance_score)
    # Floor at 0.4 — having projects at all is worth something
    score = max(0.4, combined)

    return {
        "score": round(score, 3),
        "total_projects": len(candidate_projects),
        "relevant_projects": relevant_count,
        "status": "evaluated"
    }


def compute_match_score(candidate: Dict[str, Any],
                        role: Dict[str, Any]) -> Dict[str, Any]:
    """
    Main entry point: compute the full match score for a candidate vs a role.

    Expected role dict keys:
      - required_skills: List[str]
      - experience_min: int
      - experience_max: int
      - required_education: List[str]
      - preferred_certifications: List[str]
      - weights: Dict with keys skill, experience, project, education, certification

    Returns a detailed breakdown dict including a final percentage score.
    """
    # ── Extract role parameters ────────────────────────────────────────────
    required_skills = role.get("required_skills", [])
    exp_min = role.get("experience_min", 0)
    exp_max = role.get("experience_max", 10)
    required_education = role.get("required_education", [])
    preferred_certs = role.get("preferred_certifications", [])

    # Weights (default: skill=40, experience=20, project=20, education=10, cert=10)
    weights = role.get("weights", {})
    w_skill = weights.get("skill", 40)
    w_experience = weights.get("experience", 20)
    w_project = weights.get("project", 20)
    w_education = weights.get("education", 10)
    w_certification = weights.get("certification", 10)

    # Normalize weights so they always sum to 100
    total_weight = w_skill + w_experience + w_project + w_education + w_certification
    if total_weight == 0:
        total_weight = 100

    # ── Calculate individual component scores ─────────────────────────────
    skill_result = calculate_skill_match(
        candidate.get("skills", []), required_skills
    )
    exp_result = calculate_experience_match(
        candidate.get("experience_years", 0), exp_min, exp_max
    )
    edu_result = calculate_education_match(
        candidate.get("education", ""), required_education
    )
    cert_result = calculate_certification_match(
        candidate.get("certifications", []), preferred_certs
    )
    proj_result = calculate_project_match(
        candidate.get("projects", []), required_skills
    )

    # ── Compute weighted total ─────────────────────────────────────────────
    weighted_score = (
        (skill_result["score"] * w_skill)
        + (exp_result["score"] * w_experience)
        + (proj_result["score"] * w_project)
        + (edu_result["score"] * w_education)
        + (cert_result["score"] * w_certification)
    ) / total_weight  # normalised

    # Convert to 0–100 percentage
    final_score = round(weighted_score * 100, 2)

    return {
        "candidate_id": str(candidate.get("_id", "")),
        "candidate_name": candidate.get("name", ""),
        "final_score": final_score,
        "breakdown": {
            "skill": {
                "raw_score": round(skill_result["score"] * 100, 1),
                "weight": w_skill,
                "weighted": round(skill_result["score"] * w_skill, 2),
                "matched_skills": skill_result.get("matched", []),
                "missing_skills": skill_result.get("missing", []),
            },
            "experience": {
                "raw_score": round(exp_result["score"] * 100, 1),
                "weight": w_experience,
                "weighted": round(exp_result["score"] * w_experience, 2),
                "status": exp_result.get("status", ""),
            },
            "project": {
                "raw_score": round(proj_result["score"] * 100, 1),
                "weight": w_project,
                "weighted": round(proj_result["score"] * w_project, 2),
                "total_projects": proj_result.get("total_projects", 0),
            },
            "education": {
                "raw_score": round(edu_result["score"] * 100, 1),
                "weight": w_education,
                "weighted": round(edu_result["score"] * w_education, 2),
                "status": edu_result.get("status", ""),
            },
            "certification": {
                "raw_score": round(cert_result["score"] * 100, 1),
                "weight": w_certification,
                "weighted": round(cert_result["score"] * w_certification, 2),
                "matched_certs": cert_result.get("matched", []),
            },
        }
    }


def run_matching(candidates: List[Dict], role: Dict) -> List[Dict]:
    """
    Run the matching algorithm over all candidates for a given role.
    Returns the ranked list (highest score first) with rank numbers.
    """
    results = []
    for candidate in candidates:
        score_data = compute_match_score(candidate, role)
        # Attach snapshot candidate fields for display
        score_data["skills"] = candidate.get("skills", [])
        score_data["experience_years"] = candidate.get("experience_years", 0)
        score_data["education"] = candidate.get("education", "")
        score_data["location"] = candidate.get("location", "")
        score_data["certifications"] = candidate.get("certifications", [])
        results.append(score_data)

    # Sort by final_score descending
    results.sort(key=lambda x: x["final_score"], reverse=True)

    # Assign ranks
    for idx, result in enumerate(results):
        result["rank"] = idx + 1

    return results
