import re

SKILL_DATABASE = {
    "Programming Languages": {
        "Python": ["python", "py", "python3", "python2"],
        "JavaScript": ["javascript", "js", "ecmascript", "es6"],
        "TypeScript": ["typescript", "ts"],
        "Go": ["go", "golang"],
        "Rust": ["rust", "rustlang"],
        "Java": ["java"],
        "C++": ["c\\+\\+", "cpp"],
        "C#": ["c#", "csharp"],
        "Ruby": ["ruby", "rails"],
        "PHP": ["php"],
        "Swift": ["swift"],
        "Kotlin": ["kotlin"],
        "Scala": ["scala"],
        "SQL": ["sql"],
        "HTML/CSS": ["html", "css", "html5", "css3", "sass", "scss", "tailwind"]
    },
    "Frameworks": {
        "React": ["react", "reactjs", "react\\.js"],
        "Angular": ["angular", "angularjs", "angular\\.js"],
        "Vue": ["vue", "vuejs", "vue\\.js"],
        "FastAPI": ["fastapi"],
        "Django": ["django"],
        "Flask": ["flask"],
        "Express": ["express", "expressjs", "express\\.js"],
        "Next.js": ["nextjs", "next\\.js", "next"],
        "Spring Boot": ["spring boot", "springboot", "spring"],
        "NestJS": ["nestjs"],
        "Laravel": ["laravel"],
        "ASP.NET": ["asp\\.net", "dotnet", "\\.net"]
    },
    "Databases": {
        "PostgreSQL": ["postgresql", "postgres"],
        "MongoDB": ["mongodb", "mongo"],
        "MySQL": ["mysql"],
        "Redis": ["redis"],
        "DynamoDB": ["dynamodb"],
        "SQLite": ["sqlite"],
        "Cassandra": ["cassandra"],
        "Elasticsearch": ["elasticsearch", "elastic"]
    },
    "Cloud Platforms": {
        "AWS": ["aws", "amazon web services", "s3", "ec2", "rds", "lambda", "fargate", "dynamodb"],
        "GCP": ["gcp", "google cloud", "google cloud platform", "bigquery", "firebase"],
        "Azure": ["azure", "microsoft azure"]
    },
    "DevOps Tools": {
        "Docker": ["docker"],
        "Kubernetes": ["kubernetes", "k8s"],
        "Jenkins": ["jenkins"],
        "Terraform": ["terraform"],
        "GitHub Actions": ["github actions", "github-actions", "ci/cd", "cicd"],
        "Ansible": ["ansible"],
        "Linux": ["linux", "ubuntu", "debian", "redhat", "centos"]
    },
    "AI/ML Technologies": {
        "PyTorch": ["pytorch", "torch"],
        "TensorFlow": ["tensorflow", "tf"],
        "Scikit-Learn": ["scikit-learn", "sklearn"],
        "Large Language Models (LLMs)": ["llm", "llms", "large language models", "gpt", "gemini", "openai", "claude", "llama"],
        "Sentence Transformers": ["sentence-transformers", "sentence transformers", "embeddings"],
        "Computer Vision": ["computer vision", "opencv", "yolo"],
        "NLP": ["nlp", "natural language processing", "spacy", "nltk", "transformers"]
    }
}

def extract_skills_from_text(text: str):
    """
    Scans the input text against the skill database, supporting synonyms.
    Returns:
        detected_skills: List of dicts, e.g. [{"skill": "Python", "category": "Programming Languages"}, ...]
        categorized: Dict mapping category to list of skills
        skills_set: Set of clean skill names found
    """
    detected_skills = []
    categorized = {}
    skills_set = set()
    
    text_lower = text.lower()
    
    for category, skills in SKILL_DATABASE.items():
        categorized[category] = []
        for skill_name, synonyms in skills.items():
            # Check if any synonym is matched
            for syn in synonyms:
                # Use regex word boundaries for safety, except when synonym has special chars like C++
                if any(char in syn for char in ['+', '#', '.']):
                    # Use standard search but ensure it is not part of a larger word
                    pattern = r'(?:^|[\s,;.:()\-\[\]/])' + syn + r'(?:$|[\s,;.:()\-\[\]/])'
                else:
                    pattern = r'\b' + syn + r'\b'
                
                if re.search(pattern, text_lower):
                    detected_skills.append({
                        "skill": skill_name,
                        "category": category
                    })
                    categorized[category].append(skill_name)
                    skills_set.add(skill_name)
                    break # Match found, move to next skill
                    
    # Clean up empty categories from categorized
    categorized = {k: v for k, v in categorized.items() if v}
    return detected_skills, categorized, skills_set
