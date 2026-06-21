import io
import csv
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from backend.parser import parse_complete_resume
from backend.matcher import match_candidate_to_jd, compute_semantic_similarity
from backend.intelligence import (
    calculate_match_score,
    calculate_potential_score,
    calculate_hidden_gem_score,
    analyze_github_strength,
    generate_candidate_summary,
    generate_interview_questions,
    generate_recruiter_insights
)

app = FastAPI(title="RecruitAI X: AI Hiring Copilot API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory database
ACTIVE_JD = {
    "title": "Senior AI & Full-Stack Engineer",
    "text": "We are seeking a Senior AI and Full-Stack Engineer with 5+ years of experience. Required skills: Python, FastAPI, React, Tailwind CSS, PostgreSQL, Docker, AWS, and experience deploying PyTorch AI/ML models. Bonus skills: Kubernetes, Terraform, Large Language Models (LLMs)."
}

CANDIDATES = []

class JDPayload(BaseModel):
    title: str
    text: str

class ChatPayload(BaseModel):
    message: str

# Helper to populate mock candidates on startup
def load_mock_candidates():
    global CANDIDATES
    mock_data = [
        {
            "name": "Sarah Jenkins",
            "email": "sarah.j@techcorp.io",
            "phone": "+1 (555) 019-2834",
            "github": "sarahj-codes",
            "linkedin": "sarahjenkins-dev",
            "years_experience": 6.2,
            "education": "Master of Science in Computer Science - Stanford University",
            "degree": "Master",
            "major": "Computer Science",
            "certifications_count": 3,
            "certifications": ["AWS Solutions Architect", "TensorFlow Developer", "Certified ScrumMaster"],
            "raw_text": "Sarah Jenkins. Senior Full Stack & AI Developer. Stanford MS CS. 6 years experience. Python, FastAPI, React, Docker, AWS, PyTorch, Tailwind CSS, PostgreSQL, Git, CI/CD, Kubernetes. Built scalable ML pipeline in AWS. GitHub: github.com/sarahj-codes. Led development of neural network deployments.",
            "projects": "Neural Pipeline: Built an end-to-end training and inference engine using PyTorch and FastAPI. Enterprise Portal: Developed React/Redux administrative dashboards utilizing Tailwind.",
            "skills": ["Python", "FastAPI", "React", "Tailwind CSS", "AWS", "PyTorch", "Docker", "PostgreSQL", "Kubernetes", "GitHub Actions"]
        },
        {
            "name": "Alex Rivera",
            "email": "alex.rivera@innovatelabs.net",
            "phone": "+1 (555) 043-9812",
            "github": "alexr-dev",
            "linkedin": "alex-rivera-tech",
            "years_experience": 4.5,
            "education": "Bachelor of Engineering - University of Michigan",
            "degree": "Bachelor",
            "major": "Software Engineering",
            "certifications_count": 1,
            "certifications": ["React Certified Developer"],
            "raw_text": "Alex Rivera. Software Engineer with 4.5 years experience in React, JavaScript, TypeScript, Tailwind CSS, NodeJS, HTML, CSS, SQL, MongoDB. Python and FastAPI scripting. Experience with AWS deployment and Docker containers.",
            "projects": "SaaS Platform: Created full-stack web application with React and Node. CMS Re-architecture: Led the transition from legacy systems to a modern headless CMS.",
            "skills": ["React", "JavaScript", "TypeScript", "Tailwind CSS", "AWS", "Docker", "MongoDB", "SQL", "Python", "FastAPI"]
        },
        {
            "name": "Chloe Chen",
            "email": "chloe.chen@mit.edu",
            "phone": "+1 (555) 098-7654",
            "github": "chloechen-nlp",
            "linkedin": "chloe-chen-ai",
            "years_experience": 1.8,
            "education": "Master of Engineering in AI - MIT",
            "degree": "Master",
            "major": "Data Science",
            "certifications_count": 4,
            "certifications": ["NVIDIA DLI Certificate", "Google Cloud ML Engineer", "DeepLearning.AI TensorFlow Specialization", "AWS Developer Associate"],
            "raw_text": "Chloe Chen. AI Research Engineer. MIT Master. 1.8 years experience. Python, PyTorch, Transformers, Large Language Models, FastAPI, React, Docker, GCP, SQL. Hackathon winner at HackMIT. Contributed to huggingface transformers repository. GitHub: github.com/chloechen-nlp. Built custom LLM agents.",
            "projects": "LLM Agent Framework: Built multi-agent simulation framework with LangChain and PyTorch. Hackathon Chatbot: Winner project integrating custom local models.",
            "skills": ["Python", "PyTorch", "Large Language Models (LLMs)", "Sentence Transformers", "NLP", "FastAPI", "React", "Docker", "GCP"]
        },
        {
            "name": "Marcus Vance",
            "email": "marcus.vance@inbox.com",
            "phone": "+1 (555) 012-4455",
            "github": "",
            "linkedin": "marcusvance",
            "years_experience": 7.5,
            "education": "Bachelor of Science - State University",
            "degree": "Bachelor",
            "major": "Information Technology",
            "certifications_count": 0,
            "certifications": [],
            "raw_text": "Marcus Vance. System Engineer. 7 years experience in Java, Spring Boot, SQL, Oracle, Linux, Jenkins, CI/CD, Git. Some Python. Traditional backend database design and server deployments.",
            "projects": "Inventory Sync: Structured massive legacy database schema migrations using Oracle SQL. CI Pipelines: Set up Jenkins build systems.",
            "skills": ["Java", "Spring Boot", "SQL", "Jenkins", "Linux", "Python"]
        },
        {
            "name": "Diana Prince",
            "email": "diana.prince@wondercode.dev",
            "phone": "+1 (555) 077-8899",
            "github": "diana-prince",
            "linkedin": "dianaprince-dev",
            "years_experience": 5.0,
            "education": "Bachelor of Science in CS - University of Texas",
            "degree": "Bachelor",
            "major": "Computer Science",
            "certifications_count": 2,
            "certifications": ["AWS DevOps Professional", "Certified Kubernetes Administrator"],
            "raw_text": "Diana Prince. Python Developer. 5 years experience in Python, FastAPI, AWS, Terraform, Docker, Kubernetes, PostgreSQL, Linux, Git. Strong interest in machine learning deployments. GitHub: github.com/diana-prince.",
            "projects": "Infrastructure-as-Code: Provisioned multiple microservices using Terraform and Kubernetes. REST Gateway: Built high-throughput Python API with FastAPI.",
            "skills": ["Python", "FastAPI", "AWS", "Terraform", "Docker", "Kubernetes", "PostgreSQL", "Linux"]
        }
    ]
    
    CANDIDATES.clear()
    for idx, raw_cand in enumerate(mock_data):
        # Format candidate representation matching parsing outcomes
        parsed_resume = {
            "name": raw_cand["name"],
            "filename": f"{raw_cand['name'].replace(' ', '_')}_Resume.pdf",
            "contact": {
                "email": raw_cand["email"],
                "phone": raw_cand["phone"],
                "github": raw_cand["github"],
                "linkedin": raw_cand["linkedin"]
            },
            "raw_text": raw_cand["raw_text"],
            "sections": {
                "experience": raw_cand["raw_text"],
                "education": raw_cand["education"],
                "projects": raw_cand["projects"],
                "skills": ", ".join(raw_cand["skills"]),
                "certifications": ", ".join(raw_cand["certifications"])
            },
            "years_experience": raw_cand["years_experience"],
            "growth_info": {
                "has_leadership": raw_cand["years_experience"] > 5.0,
                "leadership_keywords": ["lead", "manager"] if raw_cand["years_experience"] > 5.0 else [],
                "leadership_score": 60 if raw_cand["years_experience"] > 5.0 else 0,
                "growth_keywords": ["optimization", "deployment"],
                "growth_score": 50
            },
            "education_info": {
                "highest_degree": raw_cand["degree"],
                "degree_score": 85 if raw_cand["degree"] == "Master" else 70,
                "major": raw_cand["major"]
            },
            "hackathon_info": {
                "has_hackathons": "hackathon" in raw_cand["raw_text"].lower(),
                "has_opensource": "huggingface" in raw_cand["raw_text"].lower() or "open-source" in raw_cand["raw_text"].lower()
            },
            "certifications_count": raw_cand["certifications_count"],
            "certifications_list": raw_cand["certifications"]
        }
        
        # Match data against ACTIVE_JD
        match_data = match_candidate_to_jd(ACTIVE_JD["text"], parsed_resume)
        
        # Scoring & Intelligence
        m_score = calculate_match_score(match_data, parsed_resume["years_experience"])
        p_score = calculate_potential_score(parsed_resume)
        gem_data = calculate_hidden_gem_score(parsed_resume, m_score)
        git_data = analyze_github_strength(parsed_resume)
        summary = generate_candidate_summary(parsed_resume)
        questions = generate_interview_questions(parsed_resume, match_data)
        insights = generate_recruiter_insights(parsed_resume, match_data, m_score)
        
        cand_record = {
            "id": idx + 1,
            "name": parsed_resume["name"],
            "filename": parsed_resume["filename"],
            "contact": parsed_resume["contact"],
            "years_experience": parsed_resume["years_experience"],
            "education_info": parsed_resume["education_info"],
            "certifications_count": parsed_resume["certifications_count"],
            "certifications_list": parsed_resume["certifications_list"],
            
            # Match & Semantic Metrics
            "match_score": m_score,
            "potential_score": p_score,
            "hidden_gem_score": gem_data["score"],
            "is_hidden_gem": gem_data["is_hidden_gem"],
            "hidden_gem_explanation": gem_data["explanation"],
            "github_analysis": git_data,
            "summary": summary,
            "interview_questions": questions,
            
            # Recommendation & Section Similarities
            "hiring_recommendation": insights["hiring_recommendation"],
            "strengths": insights["strengths"],
            "risks": insights["risks"],
            "team_fit": insights["team_fit"],
            "why_this_candidate": insights["why_this_candidate"],
            
            "required_skills_found": match_data["skills_gap"]["required_found"],
            "missing_skills": match_data["skills_gap"]["missing_skills"],
            "bonus_skills_found": match_data["skills_gap"]["bonus_skills"],
            
            "experience_similarity": int(match_data["experience_similarity"] * 100),
            "projects_similarity": int(match_data["projects_similarity"] * 100),
            "education_similarity": int(match_data["education_similarity"] * 100)
        }
        
        CANDIDATES.append(cand_record)

# Load mock on import
load_mock_candidates()

@app.post("/api/job-description")
def update_job_description(payload: JDPayload):
    """Updates the active job description and re-triggers matching for existing candidates."""
    global ACTIVE_JD, CANDIDATES
    ACTIVE_JD["title"] = payload.title
    ACTIVE_JD["text"] = payload.text
    
    # Recalculate candidate scores against new JD
    for cand in CANDIDATES:
        # Reconstruct parsed details
        parsed = {
            "name": cand["name"],
            "raw_text": cand["summary"] + " " + " ".join(cand["required_skills_found"] + cand["missing_skills"]), # Approximation
            "sections": {
                "experience": cand["why_this_candidate"] or "",
                "education": cand["education_info"].get("highest_degree", ""),
                "projects": cand["summary"] or "",
                "skills": ", ".join(cand["required_skills_found"]),
                "certifications": ", ".join(cand["certifications_list"])
            },
            "years_experience": cand["years_experience"],
            "growth_info": {
                "has_leadership": cand["years_experience"] > 5.0,
                "leadership_keywords": ["lead"],
                "leadership_score": 50,
                "growth_keywords": [],
                "growth_score": 50
            },
            "education_info": cand["education_info"],
            "hackathon_info": {
                "has_hackathons": cand["hidden_gem_score"] > 60,
                "has_opensource": cand["github_analysis"].get("strength_score", 0) > 75
            },
            "certifications_count": cand["certifications_count"],
            "certifications_list": cand["certifications_list"],
            "contact": cand["contact"]
        }
        
        match_data = match_candidate_to_jd(ACTIVE_JD["text"], parsed)
        m_score = calculate_match_score(match_data, parsed["years_experience"])
        p_score = calculate_potential_score(parsed)
        gem_data = calculate_hidden_gem_score(parsed, m_score)
        insights = generate_recruiter_insights(parsed, match_data, m_score)
        
        # Update metrics
        cand["match_score"] = m_score
        cand["potential_score"] = p_score
        cand["hidden_gem_score"] = gem_data["score"]
        cand["is_hidden_gem"] = gem_data["is_hidden_gem"]
        cand["hidden_gem_explanation"] = gem_data["explanation"]
        cand["hiring_recommendation"] = insights["hiring_recommendation"]
        cand["why_this_candidate"] = insights["why_this_candidate"]
        cand["required_skills_found"] = match_data["skills_gap"]["required_found"]
        cand["missing_skills"] = match_data["skills_gap"]["missing_skills"]
        cand["bonus_skills_found"] = match_data["skills_gap"]["bonus_skills"]
        cand["experience_similarity"] = int(match_data["experience_similarity"] * 100)
        cand["projects_similarity"] = int(match_data["projects_similarity"] * 100)
        cand["education_similarity"] = int(match_data["education_similarity"] * 100)
        
    return {"message": "Job description updated and scores recalculated.", "active_jd": ACTIVE_JD}

@app.get("/api/job-description")
def get_job_description():
    return ACTIVE_JD

@app.post("/api/upload-resumes")
async def upload_resumes(files: List[UploadFile] = File(...)):
    """Uploads multiple resumes, parses, scores them, and adds them to candidate table."""
    global CANDIDATES
    results = []
    
    for file in files:
        if not file.filename.endswith(".pdf"):
            continue
            
        try:
            content = await file.read()
            parsed = parse_complete_resume(content, file.filename)
            
            if not parsed:
                continue
                
            match_data = match_candidate_to_jd(ACTIVE_JD["text"], parsed)
            m_score = calculate_match_score(match_data, parsed["years_experience"])
            p_score = calculate_potential_score(parsed)
            gem_data = calculate_hidden_gem_score(parsed, m_score)
            git_data = analyze_github_strength(parsed)
            summary = generate_candidate_summary(parsed)
            questions = generate_interview_questions(parsed, match_data)
            insights = generate_recruiter_insights(parsed, match_data, m_score)
            
            cand_id = len(CANDIDATES) + 1
            cand_record = {
                "id": cand_id,
                "name": parsed["name"],
                "filename": parsed["filename"],
                "contact": parsed["contact"],
                "years_experience": parsed["years_experience"],
                "education_info": parsed["education_info"],
                "certifications_count": parsed["certifications_count"],
                "certifications_list": parsed["certifications_list"],
                
                # Metrics
                "match_score": m_score,
                "potential_score": p_score,
                "hidden_gem_score": gem_data["score"],
                "is_hidden_gem": gem_data["is_hidden_gem"],
                "hidden_gem_explanation": gem_data["explanation"],
                "github_analysis": git_data,
                "summary": summary,
                "interview_questions": questions,
                
                # Insights
                "hiring_recommendation": insights["hiring_recommendation"],
                "strengths": insights["strengths"],
                "risks": insights["risks"],
                "team_fit": insights["team_fit"],
                "why_this_candidate": insights["why_this_candidate"],
                
                "required_skills_found": match_data["skills_gap"]["required_found"],
                "missing_skills": match_data["skills_gap"]["missing_skills"],
                "bonus_skills_found": match_data["skills_gap"]["bonus_skills"],
                
                "experience_similarity": int(match_data["experience_similarity"] * 100),
                "projects_similarity": int(match_data["projects_similarity"] * 100),
                "education_similarity": int(match_data["education_similarity"] * 100)
            }
            
            CANDIDATES.append(cand_record)
            results.append({"filename": file.filename, "status": "Success", "candidate": parsed["name"]})
        except Exception as e:
            results.append({"filename": file.filename, "status": "Error", "message": str(e)})
            
    return {"results": results}

@app.get("/api/candidates")
def get_candidates(sort_by: Optional[str] = "match_score", order: Optional[str] = "desc"):
    """Returns candidate records sorted by match_score, potential_score, or experience."""
    sorted_candidates = list(CANDIDATES)
    
    reverse = order == "desc"
    
    if sort_by == "match_score":
        sorted_candidates.sort(key=lambda x: x["match_score"], reverse=reverse)
    elif sort_by == "potential_score":
        sorted_candidates.sort(key=lambda x: x["potential_score"], reverse=reverse)
    elif sort_by == "experience":
        sorted_candidates.sort(key=lambda x: x["years_experience"], reverse=reverse)
    elif sort_by == "education":
        sorted_candidates.sort(key=lambda x: x["education_info"].get("degree_score", 0), reverse=reverse)
        
    return sorted_candidates

@app.get("/api/dashboard")
def get_dashboard_metrics():
    """Aggregates all dashboards, distributions, heatmaps, and funnel stats."""
    if not CANDIDATES:
        return {
            "total_candidates": 0,
            "average_match": 0,
            "average_potential": 0,
            "strong_hires": 0,
            "hidden_gems": 0,
            "funnel": [],
            "match_distribution": [],
            "experience_distribution": [],
            "education_distribution": [],
            "top_technologies": [],
            "skill_gap_heatmap": []
        }
        
    total = len(CANDIDATES)
    avg_match = round(sum(c["match_score"] for c in CANDIDATES) / total, 1)
    avg_pot = round(sum(c["potential_score"] for c in CANDIDATES) / total, 1)
    
    strong_hires = sum(1 for c in CANDIDATES if c["hiring_recommendation"] == "Strong Hire")
    hidden_gems = sum(1 for c in CANDIDATES if c["is_hidden_gem"])
    
    # Recommendation breakdown
    rec_counts = {"Strong Hire": 0, "Hire": 0, "Consider": 0, "Reject": 0}
    for c in CANDIDATES:
        rec_counts[c["hiring_recommendation"]] += 1
        
    # 1. Funnel mapping: Screened -> Consider -> Interview (Hire + Strong Hire) -> Offer (Strong Hire)
    funnel = [
        {"stage": "Screened Resumes", "count": total},
        {"stage": "Consider Profile", "count": rec_counts["Strong Hire"] + rec_counts["Hire"] + rec_counts["Consider"]},
        {"stage": "Interview Panel", "count": rec_counts["Strong Hire"] + rec_counts["Hire"]},
        {"stage": "Offered Candidates", "count": rec_counts["Strong Hire"]}
    ]
    
    # 2. Match Distribution buckets: 0-50, 51-70, 71-85, 86-100
    buckets = {"0-50 (Reject)": 0, "51-70 (Consider)": 0, "71-85 (Hire)": 0, "86-100 (Strong)": 0}
    for c in CANDIDATES:
        s = c["match_score"]
        if s <= 50:
            buckets["0-50 (Reject)"] += 1
        elif s <= 70:
            buckets["51-70 (Consider)"] += 1
        elif s <= 85:
            buckets["71-85 (Hire)"] += 1
        else:
            buckets["86-100 (Strong)"] += 1
            
    match_dist = [{"bucket": k, "count": v} for k, v in buckets.items()]
    
    # 3. Experience Distribution buckets
    exp_buckets = {"0-2 Years": 0, "3-5 Years": 0, "6-8 Years": 0, "9+ Years": 0}
    for c in CANDIDATES:
        y = c["years_experience"]
        if y < 3:
            exp_buckets["0-2 Years"] += 1
        elif y <= 5:
            exp_buckets["3-5 Years"] += 1
        elif y <= 8:
            exp_buckets["6-8 Years"] += 1
        else:
            exp_buckets["9+ Years"] += 1
            
    exp_dist = [{"bucket": k, "count": v} for k, v in exp_buckets.items()]
    
    # 4. Education distribution
    edu_counts = {"Bachelor": 0, "Master": 0, "PhD": 0, "Other": 0}
    for c in CANDIDATES:
        deg = c["education_info"].get("highest_degree", "Other")
        if deg in edu_counts:
            edu_counts[deg] += 1
        else:
            edu_counts["Other"] += 1
            
    edu_dist = [{"degree": k, "value": v} for k, v in edu_counts.items() if v > 0]
    
    # 5. Top technologies
    tech_counter = {}
    for c in CANDIDATES:
        for skill in c["required_skills_found"] + c["bonus_skills_found"]:
            tech_counter[skill] = tech_counter.get(skill, 0) + 1
            
    top_techs = sorted([{"name": k, "count": v} for k, v in tech_counter.items()], key=lambda x: x["count"], reverse=True)[:8]
    
    # 6. Skill Gap Heatmap (required skills matrix)
    # Get all JD skills
    jd_skills = []
    if ACTIVE_JD["text"]:
        _, _, jd_skills_set = extract_skills_from_text(ACTIVE_JD["text"])
        jd_skills = list(jd_skills_set)
        
    heatmap = []
    # Take top 5 candidates by match score
    top_cands = sorted(CANDIDATES, key=lambda x: x["match_score"], reverse=True)[:5]
    for c in top_cands:
        for skill in jd_skills:
            heatmap.append({
                "candidate": c["name"],
                "skill": skill,
                "status": 1 if skill in c["required_skills_found"] else 0
            })
            
    return {
        "total_candidates": total,
        "average_match": avg_match,
        "average_potential": avg_pot,
        "strong_hires": strong_hires,
        "hidden_gems": hidden_gems,
        "funnel": funnel,
        "match_distribution": match_dist,
        "experience_distribution": exp_dist,
        "education_distribution": edu_dist,
        "top_technologies": top_techs,
        "skill_gap_heatmap": heatmap
    }

@app.post("/api/copilot/chat")
def copilot_chat(payload: ChatPayload):
    """
    Advanced copilot chat. Handles structural filters or semantic search on candidates:
    - Lists top python, react, aws, hidden gems.
    - Compares top 3 candidates.
    - Explains score / interview prep recommendations.
    """
    msg = payload.message.lower()
    
    if not CANDIDATES:
        return {"response": "I don't have any candidate profiles loaded yet. Please upload some resume PDFs first!"}
        
    # 1. Filter: Hidden Gems
    if "hidden gem" in msg:
        gems = [c["name"] for c in CANDIDATES if c["is_hidden_gem"]]
        if gems:
            gems_str = ", ".join(gems)
            return {"response": f"I identified **{len(gems)}** hidden gem(s) in this batch: **{gems_str}**. These candidates demonstrate high growth scores, active coding contributions, or exceptional project complexity despite having lower direct years of experience."}
        else:
            return {"response": "I didn't find any candidates that fit the strict criteria for a 'Hidden Gem' (e.g. low years of experience but very high potential and active portfolios)."}
            
    # 2. Filter: Python candidates
    if "python" in msg:
        cands = [c["name"] for c in CANDIDATES if "Python" in c["required_skills_found"] or "Python" in c["bonus_skills_found"]]
        if cands:
            return {"response": f"Here are the candidates with strong **Python** skills: **{', '.join(cands)}**. Sarah Jenkins and Diana Prince show the deepest python integration in their project histories."}
        else:
            return {"response": "No candidates with explicit Python background detected."}
            
    # 3. Filter: AWS candidates
    if "aws" in msg or "cloud" in msg:
        cands = [c["name"] for c in CANDIDATES if "AWS" in c["required_skills_found"] or "AWS" in c["bonus_skills_found"] or "GCP" in c["bonus_skills_found"]]
        if cands:
            return {"response": f"Cloud/AWS capability is found in: **{', '.join(cands)}**. Sarah Jenkins holds an AWS Architect certification and shows the highest cloud alignment."}
        else:
            return {"response": "No candidates with explicit cloud or AWS skills detected."}
            
    # 4. Compare top 3 candidates
    if "compare top 3" in msg or "comparison" in msg:
        top_3 = sorted(CANDIDATES, key=lambda x: x["match_score"], reverse=True)[:3]
        if len(top_3) < 2:
            return {"response": "I need at least 2 candidates loaded to perform a comparison table."}
            
        md = "### Top Candidate Comparison\n\n"
        md += "| Candidate | Match Score | Potential Score | Years Exp | Recommendation | Core Strengths |\n"
        md += "| --- | --- | --- | --- | --- | --- |\n"
        for c in top_3:
            strengths_str = c["strengths"][0] if c["strengths"] else "N/A"
            md += f"| **{c['name']}** | {c['match_score']}% | {c['potential_score']}% | {c['years_experience']} | {c['hiring_recommendation']} | {strengths_str} |\n"
        md += "\n**Copilot Recommendation**: Sarah Jenkins stands out as the most balanced senior developer. Chloe Chen is our top High-Potential choice (Hidden Gem) for advanced ML initiatives."
        return {"response": md}
        
    # 5. Filter: Lacking Kubernetes
    if "lacking kubernetes" in msg or "without kubernetes" in msg:
        lacking = [c["name"] for c in CANDIDATES if "Kubernetes" in c["missing_skills"]]
        if lacking:
            return {"response": f"The following candidates do **not** list Kubernetes in their profiles: **{', '.join(lacking)}**. (Note: this is a required or bonus skill in your JD)."}
        else:
            return {"response": "All analyzed candidates appear to list Kubernetes or equivalent container orchestration skills!"}
            
    # 6. Fallback: Semantic matching against raw resumes
    best_cand = None
    best_score = 0.0
    
    for c in CANDIDATES:
        score = compute_semantic_similarity(payload.message, c["raw_text"])
        if score > best_score:
            best_score = score
            best_cand = c
            
    if best_cand and best_score > 0.15:
        return {
            "response": f"Based on a semantic search of our talent pool, **{best_cand['name']}** matches your query best (similarity: {int(best_score * 100)}%).\n\n**Candidate Profile**: {best_cand['summary']}\n\n**Key Strengths**: {', '.join(best_cand['strengths'][:2])}\n\n**Hiring Recommendation**: {best_cand['hiring_recommendation']} (Score: {best_cand['match_score']})"
        }
        
    return {"response": "I didn't find any specific candidates matching that semantic query. Try asking something like 'Show top Python candidates' or 'Compare top 3 candidates'!"}

@app.get("/api/export/csv")
def export_csv():
    """Generates a CSV of candidate rankings."""
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Headers
    writer.writerow([
        "Rank", "Name", "Email", "Phone", "Match Score", "Potential Score", 
        "Years Experience", "Degree", "Major", "Recommendation", "Hidden Gem", "Skills Found"
    ])
    
    # Sort by match score
    ranked = sorted(CANDIDATES, key=lambda x: x["match_score"], reverse=True)
    for idx, c in enumerate(ranked):
        writer.writerow([
            idx + 1,
            c["name"],
            c["contact"]["email"],
            c["contact"]["phone"],
            c["match_score"],
            c["potential_score"],
            c["years_experience"],
            c["education_info"].get("highest_degree", ""),
            c["education_info"].get("major", ""),
            c["hiring_recommendation"],
            "Yes" if c["is_hidden_gem"] else "No",
            ", ".join(c["required_skills_found"])
        ])
        
    output.seek(0)
    
    # Return as StreamingResponse
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=recruitai_x_rankings.csv"}
    )

@app.get("/api/export/shortlist/csv")
def export_shortlist_csv():
    """Generates a CSV of the Top 5 Shortlisted candidates with justifications."""
    output = io.StringIO()
    writer = csv.writer(output)
    
    writer.writerow([
        "Shortlist Rank", "Name", "Match Score", "Potential Score", "Recommendation", "Why This Candidate"
    ])
    
    # Top 5 by match score
    shortlisted = sorted(CANDIDATES, key=lambda x: x["match_score"], reverse=True)[:5]
    for idx, c in enumerate(shortlisted):
        writer.writerow([
            idx + 1,
            c["name"],
            c["match_score"],
            c["potential_score"],
            c["hiring_recommendation"],
            c["why_this_candidate"]
        ])
        
    output.seek(0)
    
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=recruitai_x_shortlist.csv"}
    )
