import json
import re
from utils.ollama_client import ollama_client
from utils.logger import app_logger


class RecruiterMessageAgent:
    """
    Generates personalized recruiter outreach messages.
    """

    SYSTEM_PROMPT = """You are a professional career coach helping candidates reach out to recruiters.
Generate personalized, professional, and concise messages.
Return ONLY valid JSON. No markdown. No explanation.
"""

    def generate(
        self,
        recruiter_name: str,
        company: str,
        job_description: str,
        resume_text: str,
    ) -> dict:
        prompt = f"""Generate recruiter outreach messages for:

Recruiter: {recruiter_name}
Company: {company}

JOB DESCRIPTION:
{job_description[:1500]}

CANDIDATE RESUME SUMMARY:
{resume_text[:1500]}

Return a JSON object with exactly these keys:
- linkedin_message: string (300 chars max, professional LinkedIn connection message)
- initial_email: string (complete email with subject line, 150-200 words, professional)
- followup_email: string (complete follow-up email, 100-150 words, sent 1 week after no response)

Make messages specific to the candidate's actual background and the role. Be genuine and not generic.
Return ONLY JSON."""

        try:
            raw = ollama_client.generate(prompt=prompt, system=self.SYSTEM_PROMPT)
            raw = re.sub(r"```json|```", "", raw).strip()
            result = json.loads(raw)
            return {
                "linkedin_message": result.get("linkedin_message", ""),
                "initial_email": result.get("initial_email", ""),
                "followup_email": result.get("followup_email", ""),
            }
        except json.JSONDecodeError as e:
            app_logger.error(f"RecruiterMessageAgent JSON parse error: {e}")
            return {
                "linkedin_message": f"Hi {recruiter_name}, I came across the role at {company} and would love to connect. My background aligns well with what you're looking for.",
                "initial_email": f"Subject: Application for role at {company}\n\nHi {recruiter_name},\n\nI noticed the opening at {company} and I'm very interested. My background includes relevant experience that I believe would be a great fit.\n\nI'd love to discuss further.\n\nBest regards",
                "followup_email": f"Hi {recruiter_name},\n\nI wanted to follow up on my previous message regarding the role at {company}. I remain very interested and would love to connect.\n\nBest regards",
            }
        except Exception as e:
            app_logger.error(f"RecruiterMessageAgent error: {e}")
            raise
