import re
import io
from pypdf import PdfReader

# Keywords to find sections
SECTION_KEYWORDS = {
    "experience": ["experience", "employment", "history", "work", "professional background"],
    "education": ["education", "academic", "degree", "university", "college"],
    "skills": ["skills", "technologies", "expertise", "competencies", "tools"],
    "projects": ["projects", "personal projects", "key projects", "portfolio"],
    "certifications": ["certifications", "licenses", "courses", "awards"]
}

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extracts raw text from a PDF in-memory byte stream."""
    try:
        pdf_file = io.BytesIO(pdf_bytes)
        reader = PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

def clean_text(text: str) -> str:
    """Cleans up excessive whitespace and normalizes text."""
    # Replace multiple spaces/newlines with single ones
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def extract_contact_info(text: str):
    """Extracts email, phone, github, and linkedin links using regex."""
    email_pattern = r'[a-zA-Z0-9_.-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+'
    phone_pattern = r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    github_pattern = r'(?:github\.com/)([a-zA-Z0-9\-_]+)'
    linkedin_pattern = r'(?:linkedin\.com/in/)([a-zA-Z0-9\-_]+)'
    
    email_match = re.search(email_pattern, text)
    phone_match = re.search(phone_pattern, text)
    github_match = re.search(github_pattern, text, re.IGNORECASE)
    linkedin_match = re.search(linkedin_pattern, text, re.IGNORECASE)
    
    email = email_match.group(0) if email_match else ""
    phone = phone_match.group(0) if phone_match else ""
    github = github_match.group(1) if github_match else ""
    linkedin = linkedin_match.group(1) if linkedin_match else ""
    
    # Clean up phone and email
    return {
        "email": email,
        "phone": phone,
        "github": github,
        "linkedin": linkedin
    }

def extract_candidate_name(text: str, email: str = "") -> str:
    """Attempts to extract candidate name from the first few lines of text."""
    # Look at the first 3 lines of the text (split by newlines if we didn't clean it fully)
    # Since raw text has newlines, let's extract name from the first non-empty lines before cleaning
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    if not lines:
        return "Unknown Candidate"
    
    # Clean name from common headers
    for line in lines[:3]:
        # Skip lines that are clearly email, phone, urls, or resume header titles
        if "@" in line or "github" in line.lower() or "linkedin" in line.lower():
            continue
        if re.search(r'\d{3}-\d{3}', line) or "resume" in line.lower() or "cv" in line.lower():
            continue
        # Check if line contains 2-4 words, capitalized (typical name pattern)
        words = line.split()
        if 1 <= len(words) <= 4 and all(w[0].isupper() or w[0].isdigit() or w == '&' for w in words if w):
            return line
            
    # Fallback using email prefix
    if email:
        prefix = email.split('@')[0]
        # Clean prefix numbers/dots
        prefix = re.sub(r'[\d._\-]+', ' ', prefix).strip().title()
        return prefix
        
    return "Candidate Profile"

def segment_sections(text: str) -> dict:
    """
    Attempts to split the raw text into distinct sections based on headers.
    Returns a dict mapping section name to its extracted text block.
    """
    sections = {
        "experience": "",
        "education": "",
        "skills": "",
        "projects": "",
        "certifications": ""
    }
    
    # We will search for headers and split the text dynamically.
    # To do this, find the indices of section headings.
    headings_indices = []
    
    # Create a giant list of candidate headings with their associated section keys
    all_headers = []
    for section, keywords in SECTION_KEYWORDS.items():
        for kw in keywords:
            # Match heading as a separate line or prominent text
            # We look for word boundaries with potential capitalizations
            pattern = r'\b' + re.escape(kw) + r'\b'
            for match in re.finditer(pattern, text, re.IGNORECASE):
                # Ensure it's not a tiny match in middle of a paragraph. 
                # Check surrounding text (is it near a newline or at the start of a block?)
                start = match.start()
                # A simple check: does it look like a section heading?
                # Usually headings are short and often uppercase.
                # For basic matching, we'll just track all matches and sort them.
                all_headers.append((start, match.end(), section))
                
    # Sort headings by their start index
    all_headers.sort(key=lambda x: x[0])
    
    # Filter out overlapping headers or noise (e.g. "work" matching in the middle of a sentence)
    filtered_headers = []
    last_end = -1
    for start, end, section in all_headers:
        if start >= last_end:
            # Validate if it behaves like a section header (e.g., within 20 chars of a newline, or at start)
            # In clean_text we might have lost newlines, so let's check relative to raw text.
            # To be safe, we'll keep it if it's separated.
            filtered_headers.append((start, end, section))
            last_end = end
            
    # Now slice the text between headings
    if not filtered_headers:
        # Fallback: simple keyword containment if segmentation fails
        for section, keywords in SECTION_KEYWORDS.items():
            for kw in keywords:
                if kw.lower() in text.lower():
                    # Take some context around it
                    idx = text.lower().find(kw.lower())
                    sections[section] = text[idx:idx+1500]
                    break
        return sections
        
    for i in range(len(filtered_headers)):
        start, end, section = filtered_headers[i]
        next_start = filtered_headers[i+1][0] if i + 1 < len(filtered_headers) else len(text)
        sections[section] = text[end:next_start].strip()
        
    return sections

def calculate_years_of_experience(experience_text: str) -> float:
    """
    Parses years of experience by scanning experience text for date ranges.
    Examples:
      - "2018 - 2022" -> 4 years
      - "Jan 2021 to Present" -> 5.5 years (assuming current year is 2026)
      - "June 2019 - Dec 2020" -> 1.5 years
    """
    if not experience_text.strip():
        return 0.0
        
    total_years = 0.0
    current_year = 2026 # Context states it is 2026
    current_month = 6
    
    # Months list for matching
    months_map = {
        'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6,
        'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12,
        'january': 1, 'february': 2, 'march': 3, 'april': 4, 'june': 6,
        'july': 7, 'august': 8, 'september': 9, 'october': 10, 'november': 11, 'december': 12
    }
    
    # Find patterns like "Month Year - Month Year" or "Year - Year"
    # Month pattern: (Jan|Feb|...|December)
    month_regex = r'(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
    year_regex = r'\b(19\d{2}|20\d{2})\b'
    present_regex = r'(present|current|now|ongoing)'
    
    # Look for: (Month? Year) to/and/thru/- (Month? Year | Present)
    date_range_pattern = re.compile(
        r'(' + month_regex + r'?\s*' + year_regex + r')\s*(?:-|to|–|until)\s*(' + month_regex + r'?\s*' + year_regex + r'|' + present_regex + r')',
        re.IGNORECASE
    )
    
    ranges = date_range_pattern.findall(experience_text)
    
    def parse_single_date(date_str: str):
        date_str = date_str.strip().lower()
        if re.search(present_regex, date_str):
            return current_year, current_month
            
        year_match = re.search(r'\b(19\d{2}|20\d{2})\b', date_str)
        if not year_match:
            return None
        year = int(year_match.group(1))
        
        # Check for month
        month = 1
        for m_name, m_val in months_map.items():
            if m_name in date_str:
                month = m_val
                break
        return year, month

    for start_str, end_str in ranges:
        start_date = parse_single_date(start_str)
        end_date = parse_single_date(end_str)
        
        if start_date and end_date:
            s_yr, s_mo = start_date
            e_yr, e_mo = end_date
            
            diff_yrs = e_yr - s_yr + (e_mo - s_mo) / 12.0
            if 0 < diff_yrs < 15: # Throw out unrealistic ranges
                total_years += diff_yrs
                
    # Fallback to scanning for explicit digits like "5 years", "3+ years"
    if total_years == 0.0:
        digits_match = re.findall(r'\b(\d+(?:\.\d+)?)\+?\s*years?\b', experience_text, re.IGNORECASE)
        if digits_match:
            try:
                total_years = max([float(x) for x in digits_match])
            except ValueError:
                pass
                
    # If still 0.0, estimate based on word count of experience or number of job segments
    if total_years == 0.0:
        # Check number of times "developer", "engineer", "lead", "designer" is mentioned
        job_titles = len(re.findall(r'\b(engineer|developer|designer|analyst|manager|specialist)\b', experience_text, re.IGNORECASE))
        total_years = max(1.0, float(job_titles * 1.5)) # Est 1.5 yrs per job
        
    return round(total_years, 1)

def check_growth_and_leadership(experience_text: str) -> dict:
    """Detects growth signals and leadership keywords in experience text."""
    exp_lower = experience_text.lower()
    
    leadership_keywords = [
        "lead", "leader", "leadership", "manager", "managing", "management", 
        "mentor", "mentored", "mentoring", "head", "director", "founder", 
        "co-founder", "president", "architect", "principal"
    ]
    
    growth_keywords = [
        "promoted", "promotion", "escalated", "increased responsibilities", 
        "growth", "scalable", "optimize", "redesign", "architected"
    ]
    
    detected_leadership = [kw for kw in leadership_keywords if re.search(r'\b' + re.escape(kw) + r'\b', exp_lower)]
    detected_growth = [kw for kw in growth_keywords if re.search(r'\b' + re.escape(kw) + r'\b', exp_lower)]
    
    # Calculate scores based on detection density
    has_leadership = len(detected_leadership) > 0
    leadership_score = min(100, len(detected_leadership) * 20)
    growth_score = min(100, len(detected_growth) * 15)
    
    return {
        "has_leadership": has_leadership,
        "leadership_keywords": list(set(detected_leadership)),
        "leadership_score": leadership_score,
        "growth_keywords": list(set(detected_growth)),
        "growth_score": growth_score
    }

def detect_education_details(education_text: str) -> dict:
    """Extracts degree level, major, and graduation year indicators."""
    edu_lower = education_text.lower()
    
    degrees = {
        "phd": ["phd", "ph.d", "doctor of philosophy", "doctorate"],
        "master": ["master", "m.s", "ms", "m.tech", "mtech", "mba", "m.b.a"],
        "bachelor": ["bachelor", "b.s", "bs", "b.tech", "btech", "b.e", "be", "degree", "undergraduate"]
    }
    
    highest_degree = "Bachelor"
    degree_score = 50
    
    for deg_type, keywords in degrees.items():
        for kw in keywords:
            if re.search(r'\b' + re.escape(kw) + r'\b', edu_lower):
                if deg_type == "phd":
                    highest_degree = "PhD"
                    degree_score = 100
                elif deg_type == "master":
                    if highest_degree != "PhD":
                        highest_degree = "Master"
                        degree_score = 85
                elif deg_type == "bachelor":
                    if highest_degree not in ["PhD", "Master"]:
                        highest_degree = "Bachelor"
                        degree_score = 70
                break
                
    # Major detection
    majors = ["Computer Science", "Information Technology", "Software Engineering", "Mathematics", "Physics", "Electrical Engineering", "Data Science", "Business"]
    detected_major = "Other"
    for major in majors:
        if major.lower() in edu_lower:
            detected_major = major
            break
            
    return {
        "highest_degree": highest_degree,
        "degree_score": degree_score,
        "major": detected_major
    }

def detect_hackathons_and_opensource(text: str) -> dict:
    """Scans profile text for hackathon and open-source references."""
    text_lower = text.lower()
    
    hackathon_patterns = [
        "hackathon", "hackathons", "majorleaguehacking", "mlh", "hack", "contest winner", "coding contest"
    ]
    
    opensource_patterns = [
        "open source", "open-source", "contributed to", "contributor", "github project", 
        "oss", "maintained", "pull request", "pr merged"
    ]
    
    has_hackathons = any(p in text_lower for p in hackathon_patterns)
    has_opensource = any(p in text_lower for p in opensource_patterns)
    
    return {
        "has_hackathons": has_hackathons,
        "has_opensource": has_opensource
    }

def parse_complete_resume(pdf_bytes: bytes, filename: str = "") -> dict:
    """Main parser entry point that combines all heuristics."""
    raw_text = extract_text_from_pdf(pdf_bytes)
    if not raw_text:
        return {}
        
    cleaned = clean_text(raw_text)
    contact = extract_contact_info(cleaned)
    name = extract_candidate_name(raw_text, contact["email"])
    
    # Segment sections
    sections = segment_sections(raw_text)
    
    # Calculate specific items
    years_exp = calculate_years_of_experience(sections["experience"])
    growth_info = check_growth_and_leadership(sections["experience"])
    edu_info = detect_education_details(sections["education"])
    hackathon_info = detect_hackathons_and_opensource(raw_text)
    
    # Extract certifications
    cert_matches = []
    if sections["certifications"]:
        # Split by comma or bullet or newlines to count certifications
        certs = re.split(r'[,;•\n]', sections["certifications"])
        cert_matches = [c.strip() for c in certs if len(c.strip()) > 5]
        
    return {
        "filename": filename,
        "name": name,
        "contact": contact,
        "raw_text": raw_text,
        "sections": sections,
        "years_experience": years_exp,
        "growth_info": growth_info,
        "education_info": edu_info,
        "hackathon_info": hackathon_info,
        "certifications_count": len(cert_matches),
        "certifications_list": cert_matches[:10]
    }
