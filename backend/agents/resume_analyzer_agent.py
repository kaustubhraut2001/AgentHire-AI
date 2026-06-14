import json
import re
from utils.ollama_client import ollama_client
from utils.logger import app_logger


class ResumeAnalyzerAgent:
    """
    Analyzes a resume and returns structured feedback.
    Explicitly instructs the LLM NOT to hallucinate.
    """

    SYSTEM_PROMPT = """You are a professional resume analyst. 
Your job is to analyze the provided resume text and return ONLY what is actually present in the text.
STRICT RULES:
- Do NOT invent or hallucinate skills, experience, or information not present in the resume.
- Do NOT assume technologies not explicitly mentioned.
- Base ALL findings strictly on the provided text.
- Return ONLY valid JSON, no extra text, no markdown.
"""

    def analyze(self, resume_text: str) -> dict:
        prompt = f"""Analyze this resume and return a JSON object with exactly these keys:
- strengths: array of strings (actual strengths visible in the resume)
- weaknesses: array of strings (genuine gaps or areas for improvement based ONLY on what is present)
- missing_skills: array of strings (skills commonly required for the roles shown, but absent from the resume)
- recommended_keywords: array of strings (ATS keywords to add based on the candidate's actual background)

Resume text:
\"\"\"
{resume_text[:4000]}
\"\"\"

Return ONLY the JSON object. No explanation. No markdown. No preamble."""

        try:
            raw = ollama_client.generate(prompt=prompt, system=self.SYSTEM_PROMPT)
            # Strip markdown code fences if present
            raw = re.sub(r"```json|```", "", raw).strip()
            result = json.loads(raw)
            return {
                "strengths": result.get("strengths", []),
                "weaknesses": result.get("weaknesses", []),
                "missing_skills": result.get("missing_skills", []),
                "recommended_keywords": result.get("recommended_keywords", []),
            }
        except json.JSONDecodeError as e:
            app_logger.error(f"ResumeAnalyzerAgent JSON parse error: {e}\nRaw: {raw}")
            return {
                "strengths": ["Could not parse analysis. Please try again."],
                "weaknesses": [],
                "missing_skills": [],
                "recommended_keywords": [],
            }
        except Exception as e:
            app_logger.error(f"ResumeAnalyzerAgent error: {e}")
            raise
