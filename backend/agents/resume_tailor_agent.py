import json
import re
from utils.ollama_client import ollama_client
from utils.logger import app_logger


class ResumeTailorAgent:
    """
    Tailors a resume to a specific job description.
    STRICT RULES: Never invent experience, skills, or projects.
    Only reword existing content and optimize ATS keywords.
    """

    SYSTEM_PROMPT = """You are an expert ATS resume writer.
STRICT RULES:
- NEVER invent or fabricate experience, projects, skills, or achievements.
- NEVER add anything not present in the original resume.
- ONLY reword and optimize existing content.
- Use strong action verbs and ATS-friendly language.
- Return ONLY valid JSON. No markdown. No explanation.
"""

    def tailor(self, resume_text: str, job_description: str) -> dict:
        prompt = f"""Tailor this resume for the job description below.

ORIGINAL RESUME:
\"\"\"
{resume_text[:3000]}
\"\"\"

JOB DESCRIPTION:
\"\"\"
{job_description[:2000]}
\"\"\"

Return a JSON object with exactly these keys:
- updated_summary: string (reworded professional summary optimized for this job)
- updated_skills: array of strings (skills from the original resume, reordered/emphasized for this job)
- improved_bullets: array of strings (3-8 improved bullet points from existing experience, reworded for ATS)
- full_tailored_text: string (complete rewritten resume text, NO new content, only rewording)

CRITICAL: Only use content that exists in the original resume. Return ONLY JSON."""

        try:
            raw = ollama_client.generate(prompt=prompt, system=self.SYSTEM_PROMPT)
            raw = re.sub(r"```json|```", "", raw).strip()
            result = json.loads(raw)
            return {
                "updated_summary": result.get("updated_summary", ""),
                "updated_skills": result.get("updated_skills", []),
                "improved_bullets": result.get("improved_bullets", []),
                "full_tailored_text": result.get("full_tailored_text", ""),
            }
        except json.JSONDecodeError as e:
            app_logger.error(f"ResumeTailorAgent JSON parse error: {e}\nRaw: {raw[:500]}")
            # Return partial result
            return {
                "updated_summary": "",
                "updated_skills": [],
                "improved_bullets": [],
                "full_tailored_text": raw,
            }
        except Exception as e:
            app_logger.error(f"ResumeTailorAgent error: {e}")
            raise
