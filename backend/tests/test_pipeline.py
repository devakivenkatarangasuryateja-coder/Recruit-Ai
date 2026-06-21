import sys
import os
import unittest

# Adjust path to find backend modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

from backend.skill_db import extract_skills_from_text
from backend.parser import calculate_years_of_experience, check_growth_and_leadership
from backend.intelligence import calculate_match_score, calculate_potential_score
from backend.main import app
from fastapi.testclient import TestClient

class TestRecruitAIPipeline(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_skill_extraction(self):
        text = "Experienced with Python, ReactJS, PostgreSQL and AWS deployment."
        _, categorized, skills_set = extract_skills_from_text(text)
        
        self.assertIn("Python", skills_set)
        self.assertIn("React", skills_set)
        self.assertIn("PostgreSQL", skills_set)
        self.assertIn("AWS", skills_set)
        self.assertEqual(categorized["Programming Languages"], ["Python"])
        self.assertEqual(categorized["Frameworks"], ["React"])

    def test_experience_calculations(self):
        exp_text = "Senior Developer: Jan 2020 - Dec 2024. Junior Developer: June 2018 to Dec 2019."
        years = calculate_years_of_experience(exp_text)
        # 2020-2024 is ~5 years, 2018-2019 is ~1.5 years. Total ~6.5
        self.assertGreaterEqual(years, 5.0)

    def test_growth_checks(self):
        exp_text = "I was promoted to Team Lead and managed a team of developers."
        growth = check_growth_and_leadership(exp_text)
        self.assertTrue(growth["has_leadership"])
        self.assertIn("lead", growth["leadership_keywords"])

    def test_api_endpoints(self):
        # Test getting candidates
        res = self.client.get("/api/candidates")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertGreater(len(data), 0)
        self.assertEqual(data[0]["name"], "Sarah Jenkins") # Top candidate preloaded

        # Test dashboard metrics
        res_dash = self.client.get("/api/dashboard")
        self.assertEqual(res_dash.status_code, 200)
        dash_data = res_dash.json()
        self.assertEqual(dash_data["total_candidates"], len(data))
        self.assertGreater(dash_data["average_match"], 50)

        # Test updating job description
        payload = {
            "title": "React Frontend Specialist",
            "text": "Requires extensive knowledge of React, JavaScript, Tailwind CSS and CSS transitions."
        }
        res_jd = self.client.post("/api/job-description", json=payload)
        self.assertEqual(res_jd.status_code, 200)
        
        # Candidate 2 (Alex Rivera) should score higher or be matched against front-end
        res_cand = self.client.get("/api/candidates")
        data_after = res_cand.json()
        # Ensure we still have candidates
        self.assertGreater(len(data_after), 0)

        # Test Copilot Chat
        res_chat = self.client.post("/api/copilot/chat", json={"message": "Show top Python candidates"})
        self.assertEqual(res_chat.status_code, 200)
        self.assertIn("response", res_chat.json())

if __name__ == '__main__':
    unittest.main()
