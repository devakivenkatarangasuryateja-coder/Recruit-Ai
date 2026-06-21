import numpy as np
from sentence_transformers import SentenceTransformer
from backend.skill_db import extract_skills_from_text

_model = None

def get_model():
    """Lazy initialization of the SentenceTransformer model to speed up server startups."""
    global _model
    if _model is None:
        try:
            _model = SentenceTransformer('all-MiniLM-L6-v2')
        except Exception as e:
            print(f"Error loading SentenceTransformer: {e}. Semantic matching will fall back to Jaccard similarity.")
    return _model

def cosine_similarity(v1, v2):
    """Calculates cosine similarity between two 1D numpy arrays."""
    norm1 = np.linalg.norm(v1)
    norm2 = np.linalg.norm(v2)
    if norm1 == 0.0 or norm2 == 0.0:
        return 0.0
    return float(np.dot(v1, v2) / (norm1 * norm2))

def compute_semantic_similarity(text1: str, text2: str) -> float:
    """Computes semantic similarity (0.0 to 1.0) using SentenceTransformers."""
    if not text1.strip() or not text2.strip():
        return 0.0
        
    model = get_model()
    if model is None:
        # Fallback Jaccard
        s1 = set(text1.lower().split())
        s2 = set(text2.lower().split())
        if not s1 or not s2:
            return 0.0
        return float(len(s1 & s2)) / len(s1 | s2)
        
    try:
        embeddings = model.encode([text1, text2])
        sim = cosine_similarity(embeddings[0], embeddings[1])
        # Rescale cosine similarity from [-1, 1] or similar to [0, 1]
        return float(max(0.0, min(1.0, sim)))
    except Exception as e:
        print(f"Error in model encoding: {e}")
        return 0.0

def analyze_skills_gap(jd_text: str, candidate_text: str):
    """
    Identifies required skills (found in JD), found candidate skills,
    missing required skills, and bonus/extra skills.
    """
    _, _, jd_skills = extract_skills_from_text(jd_text)
    _, _, cand_skills = extract_skills_from_text(candidate_text)
    
    # 1. Required skills found: JD skills that the candidate has
    required_found = list(jd_skills & cand_skills)
    
    # 2. Missing skills: JD skills that the candidate lacks
    missing_skills = list(jd_skills - cand_skills)
    
    # 3. Bonus skills: Candidate skills not explicitly in JD
    bonus_skills = list(cand_skills - jd_skills)
    
    return {
        "jd_skills": list(jd_skills),
        "candidate_skills": list(cand_skills),
        "required_found": required_found,
        "missing_skills": missing_skills,
        "bonus_skills": bonus_skills
    }

def match_candidate_to_jd(jd_text: str, parsed_resume: dict) -> dict:
    """
    Computes overall and section-specific semantic matches between JD and Candidate.
    """
    raw_text = parsed_resume.get("raw_text", "")
    sections = parsed_resume.get("sections", {})
    
    # Overall semantic score
    overall_sim = compute_semantic_similarity(jd_text, raw_text)
    
    # Section specific semantic scores (with fallbacks to overall if section text is sparse)
    exp_text = sections.get("experience", "")
    proj_text = sections.get("projects", "")
    edu_text = sections.get("education", "")
    
    exp_sim = compute_semantic_similarity(jd_text, exp_text) if len(exp_text) > 30 else overall_sim * 0.9
    proj_sim = compute_semantic_similarity(jd_text, proj_text) if len(proj_text) > 30 else overall_sim * 0.8
    edu_sim = compute_semantic_similarity(jd_text, edu_text) if len(edu_text) > 20 else overall_sim * 0.7
    
    # Skills gap analysis
    skills_gap = analyze_skills_gap(jd_text, raw_text)
    
    return {
        "overall_similarity": overall_sim,
        "experience_similarity": exp_sim,
        "projects_similarity": proj_sim,
        "education_similarity": edu_sim,
        "skills_gap": skills_gap
    }
