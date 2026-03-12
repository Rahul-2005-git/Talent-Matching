"""
Dataset Generator for Automated Talent Matching System
Generates 300+ realistic fake IT candidates with various skills, education, and experience
"""

import random
import json
import csv
import os
from datetime import datetime

# ─── Seed for reproducibility ──────────────────────────────────────────────────
random.seed(42)

# ─── Skill pools by domain ─────────────────────────────────────────────────────
SKILL_POOLS = {
    "frontend": ["React", "Vue.js", "Angular", "JavaScript", "TypeScript", "HTML", "CSS",
                 "Tailwind CSS", "Next.js", "Redux", "GraphQL", "Webpack", "Figma"],
    "backend": ["Python", "Java", "Node.js", "Spring Boot", "Django", "FastAPI",
                "Express.js", "Go", "Ruby on Rails", "PHP", "Laravel", "REST API"],
    "database": ["SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch",
                 "Oracle", "SQLite", "Firebase", "DynamoDB"],
    "devops": ["Docker", "Kubernetes", "AWS", "Azure", "GCP", "CI/CD", "Jenkins",
               "Terraform", "Ansible", "Linux", "Git", "GitHub Actions"],
    "data": ["Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Pandas",
             "NumPy", "Scikit-learn", "Power BI", "Tableau", "Spark", "Hadoop", "NLP"],
    "mobile": ["Android", "iOS", "React Native", "Flutter", "Swift", "Kotlin", "Xamarin"],
    "security": ["Cybersecurity", "Penetration Testing", "OWASP", "Network Security",
                 "Ethical Hacking", "SIEM", "IAM"]
}

# ─── Certifications ────────────────────────────────────────────────────────────
CERTIFICATIONS = [
    "AWS Certified Solutions Architect",
    "AWS Certified Developer",
    "Google Cloud Professional",
    "Azure Administrator",
    "Certified Kubernetes Administrator",
    "CompTIA Security+",
    "Certified Ethical Hacker",
    "Oracle Java Certification",
    "PMP",
    "Scrum Master",
    "ITIL Foundation",
    "Google Data Analytics",
    "TensorFlow Developer Certificate",
    "MongoDB Certified Developer",
    "Cisco CCNA"
]

# ─── Project templates ─────────────────────────────────────────────────────────
PROJECT_TEMPLATES = [
    "E-Commerce Platform",
    "HR Management System",
    "Portfolio Website",
    "Real-time Chat App",
    "Task Management Tool",
    "Inventory Management System",
    "Blog Platform",
    "Weather Dashboard",
    "Expense Tracker",
    "Social Media Clone",
    "Online Learning Platform",
    "Food Delivery App",
    "Ride Sharing Service",
    "Healthcare Management System",
    "Banking Application",
    "IoT Dashboard",
    "ML Fraud Detection System",
    "Recommendation Engine",
    "Data Pipeline",
    "API Gateway",
    "Microservices Architecture",
    "DevOps CI/CD Pipeline",
    "Chatbot Integration",
    "Video Streaming Platform",
    "NFT Marketplace"
]

# ─── Education levels ──────────────────────────────────────────────────────────
EDUCATION = [
    "B.Tech (Computer Science)",
    "B.Tech (Information Technology)",
    "B.E. (Computer Engineering)",
    "BCA (Bachelor of Computer Applications)",
    "MCA (Master of Computer Applications)",
    "M.Tech (Computer Science)",
    "B.Sc (Computer Science)",
    "B.Sc (Information Technology)",
    "MBA (Information Systems)",
    "Ph.D (Computer Science)"
]

# ─── Indian cities ─────────────────────────────────────────────────────────────
LOCATIONS = [
    "Bangalore", "Mumbai", "Hyderabad", "Chennai", "Pune", "Delhi", "Noida",
    "Gurgaon", "Kolkata", "Ahmedabad", "Jaipur", "Chandigarh", "Indore",
    "Coimbatore", "Kochi", "Thiruvananthapuram", "Bhubaneswar", "Remote"
]

# ─── Indian names ──────────────────────────────────────────────────────────────
FIRST_NAMES = [
    "Aarav", "Aditya", "Akash", "Arjun", "Arnav", "Ayaan", "Deepak", "Dev",
    "Dhruv", "Gaurav", "Harsh", "Ishan", "Karan", "Kartik", "Kunal", "Manish",
    "Nikhil", "Pranav", "Raj", "Rahul", "Rishi", "Rohan", "Sanjay", "Shyam",
    "Siddharth", "Suresh", "Tarun", "Varun", "Vikram", "Yash", "Aisha", "Anjali",
    "Ananya", "Deepika", "Divya", "Isha", "Kavya", "Meera", "Neha", "Nikita",
    "Pooja", "Priya", "Riya", "Sakshi", "Shruti", "Simran", "Sneha", "Swati",
    "Tanvi", "Tanya", "Aditi", "Bhavna", "Charu", "Diya", "Ekta", "Gauri"
]

LAST_NAMES = [
    "Sharma", "Patel", "Verma", "Singh", "Kumar", "Gupta", "Joshi", "Mishra",
    "Yadav", "Agarwal", "Mehta", "Kapoor", "Bose", "Chatterjee", "Nair",
    "Pillai", "Reddy", "Rao", "Iyer", "Menon", "Saxena", "Tiwari", "Pandey",
    "Srivastava", "Choudhary", "Shah", "Desai", "Trivedi", "Bhatt", "Jain"
]


def generate_skills(experience_years: int) -> list:
    """
    Generate a realistic skill set based on experience level.
    Junior devs have fewer skills; seniors have broader skill sets.
    """
    # Base number of skills increases with experience
    base_skills = min(3 + experience_years, 12)
    num_skills = random.randint(base_skills, min(base_skills + 4, 15))

    # Pick 1-2 primary domains
    primary_domains = random.sample(list(SKILL_POOLS.keys()), k=random.randint(1, 2))
    skills = set()

    for domain in primary_domains:
        domain_skills = random.sample(SKILL_POOLS[domain],
                                      k=min(num_skills // len(primary_domains) + 2,
                                            len(SKILL_POOLS[domain])))
        skills.update(domain_skills)

    # Add a few cross-domain skills for experienced candidates
    if experience_years > 3:
        extra_domain = random.choice(list(SKILL_POOLS.keys()))
        skills.update(random.sample(SKILL_POOLS[extra_domain], k=2))

    return list(skills)[:num_skills]


def generate_certifications(experience_years: int) -> list:
    """
    More experienced candidates tend to have more certifications.
    """
    if experience_years < 1:
        max_certs = 1
    elif experience_years < 3:
        max_certs = 2
    else:
        max_certs = 4

    num_certs = random.randint(0, max_certs)
    if num_certs == 0:
        return []
    return random.sample(CERTIFICATIONS, k=num_certs)


def generate_projects(experience_years: int) -> list:
    """
    Generate relevant projects — more with more experience.
    """
    num_projects = random.randint(1, min(2 + experience_years, 6))
    return random.sample(PROJECT_TEMPLATES, k=min(num_projects, len(PROJECT_TEMPLATES)))


def generate_candidate(index: int) -> dict:
    """
    Generate a single realistic candidate document.
    """
    first_name = random.choice(FIRST_NAMES)
    last_name = random.choice(LAST_NAMES)
    full_name = f"{first_name} {last_name}"

    experience_years = random.choices(
        population=list(range(0, 16)),
        weights=[5, 8, 10, 12, 12, 10, 9, 8, 7, 5, 4, 3, 3, 2, 1, 1],
        k=1
    )[0]

    # Adjust education based on experience
    if experience_years >= 8:
        education = random.choice([e for e in EDUCATION if "M." in e or "Ph.D" in e] + [
            "B.Tech (Computer Science)", "B.E. (Computer Engineering)"
        ])
    else:
        education = random.choice(EDUCATION)

    skills = generate_skills(experience_years)
    certifications = generate_certifications(experience_years)
    projects = generate_projects(experience_years)
    location = random.choice(LOCATIONS)

    # Generate a pseudo-LinkedIn URL
    slug = f"{first_name.lower()}-{last_name.lower()}-{random.randint(100, 999)}"
    linkedin_url = f"https://www.linkedin.com/in/{slug}"

    # Salary expectation (in LPA, Indian market)
    if experience_years < 2:
        salary_lpa = round(random.uniform(3.0, 7.0), 1)
    elif experience_years < 5:
        salary_lpa = round(random.uniform(7.0, 18.0), 1)
    elif experience_years < 10:
        salary_lpa = round(random.uniform(15.0, 35.0), 1)
    else:
        salary_lpa = round(random.uniform(30.0, 70.0), 1)

    return {
        "_id": f"candidate_{index:04d}",
        "name": full_name,
        "linkedin_url": linkedin_url,
        "skills": skills,
        "experience_years": experience_years,
        "education": education,
        "certifications": certifications,
        "projects": projects,
        "location": location,
        "salary_expectation_lpa": salary_lpa,
        "available": random.choice([True, True, True, False]),  # 75% available
        "created_at": datetime.now().isoformat()
    }


def generate_dataset(num_candidates: int = 300) -> list:
    """Generate the full candidate dataset."""
    candidates = []
    for i in range(1, num_candidates + 1):
        candidates.append(generate_candidate(i))
    return candidates


def save_to_json(candidates: list, filepath: str):
    """Save candidates to JSON file."""
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(candidates, f, indent=2, ensure_ascii=False)
    print(f"✅ Saved {len(candidates)} candidates to {filepath}")


def save_to_csv(candidates: list, filepath: str):
    """Save candidates to CSV file (flatten lists to semicolon-separated strings)."""
    flat_candidates = []
    for c in candidates:
        flat_candidates.append({
            "_id": c["_id"],
            "name": c["name"],
            "linkedin_url": c["linkedin_url"],
            "skills": "; ".join(c["skills"]),
            "experience_years": c["experience_years"],
            "education": c["education"],
            "certifications": "; ".join(c["certifications"]),
            "projects": "; ".join(c["projects"]),
            "location": c["location"],
            "salary_expectation_lpa": c["salary_expectation_lpa"],
            "available": c["available"],
            "created_at": c["created_at"]
        })

    with open(filepath, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=flat_candidates[0].keys())
        writer.writeheader()
        writer.writerows(flat_candidates)
    print(f"✅ Saved {len(candidates)} candidates to {filepath}")


if __name__ == "__main__":
    print("🚀 Generating IT candidate dataset...")
    candidates = generate_dataset(350)

    os.makedirs("data", exist_ok=True)
    save_to_json(candidates, "data/candidates.json")
    save_to_csv(candidates, "data/candidates.csv")

    # Print stats
    print("\n📊 Dataset Statistics:")
    exp_ranges = {"0-2 yrs": 0, "3-5 yrs": 0, "6-10 yrs": 0, "10+ yrs": 0}
    for c in candidates:
        yrs = c["experience_years"]
        if yrs <= 2: exp_ranges["0-2 yrs"] += 1
        elif yrs <= 5: exp_ranges["3-5 yrs"] += 1
        elif yrs <= 10: exp_ranges["6-10 yrs"] += 1
        else: exp_ranges["10+ yrs"] += 1

    for k, v in exp_ranges.items():
        print(f"  {k}: {v} candidates")

    all_skills = []
    for c in candidates:
        all_skills.extend(c["skills"])
    top_skills = {}
    for s in all_skills:
        top_skills[s] = top_skills.get(s, 0) + 1
    top_10 = sorted(top_skills.items(), key=lambda x: x[1], reverse=True)[:10]
    print("\n🔝 Top 10 Skills:")
    for skill, count in top_10:
        print(f"  {skill}: {count}")
