import os
import re
from pathlib import Path
from typing import Tuple
from utils.logger import app_logger

try:
    import fitz  # PyMuPDF
    PYMUPDF_AVAILABLE = True
except ImportError:
    PYMUPDF_AVAILABLE = False

try:
    from docx import Document
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False


def extract_text_from_pdf(file_path: str) -> str:
    if not PYMUPDF_AVAILABLE:
        raise RuntimeError("PyMuPDF not installed")
    doc = fitz.open(file_path)
    text = ""
    for page in doc:
        text += page.get_text()
    doc.close()
    return text.strip()


def extract_text_from_docx(file_path: str) -> str:
    if not DOCX_AVAILABLE:
        raise RuntimeError("python-docx not installed")
    doc = Document(file_path)
    return "\n".join([para.text for para in doc.paragraphs if para.text.strip()])


def extract_text(file_path: str, file_type: str) -> str:
    if file_type == "pdf":
        return extract_text_from_pdf(file_path)
    elif file_type == "docx":
        return extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")


def parse_resume_sections(text: str) -> dict:
    """
    Heuristic parser to extract sections from raw resume text.
    Returns: skills, experience, projects, education, summary
    """
    sections = {
        "skills": [],
        "experience": [],
        "projects": [],
        "education": [],
        "summary": "",
    }

    lines = text.split("\n")
    current_section = None
    buffer = []

    section_keywords = {
        "skills": ["skill", "technologies", "tools", "tech stack", "competencies"],
        "experience": ["experience", "employment", "work history", "career"],
        "projects": ["project", "portfolio", "personal work"],
        "education": ["education", "academic", "degree", "university", "college"],
        "summary": ["summary", "objective", "profile", "about"],
    }

    def flush_buffer(section, buf):
        content = [l.strip() for l in buf if l.strip()]
        if section == "skills":
            # Split by comma, semicolon, bullet
            raw = " ".join(content)
            items = re.split(r"[,;•|·\n]", raw)
            sections["skills"] = [i.strip() for i in items if i.strip()]
        elif section == "experience":
            sections["experience"].append({"raw": "\n".join(content)})
        elif section == "projects":
            sections["projects"].append({"raw": "\n".join(content)})
        elif section == "education":
            sections["education"].append({"raw": "\n".join(content)})
        elif section == "summary":
            sections["summary"] = " ".join(content)

    for line in lines:
        lower = line.lower().strip()
        matched = None
        for sec, keywords in section_keywords.items():
            if any(kw in lower for kw in keywords) and len(lower) < 60:
                matched = sec
                break

        if matched:
            if current_section and buffer:
                flush_buffer(current_section, buffer)
            current_section = matched
            buffer = []
        else:
            if current_section:
                buffer.append(line)

    if current_section and buffer:
        flush_buffer(current_section, buffer)

    return sections


def get_file_type(filename: str) -> str:
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        return "pdf"
    elif ext in (".docx", ".doc"):
        return "docx"
    else:
        raise ValueError(f"Unsupported file extension: {ext}")
