import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

# ✅ New client init for groq>=0.31.0
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Use a supported model instead of the deprecated one
MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")  # <-- update this

def generate_chat_response(message: str) -> str:
    prompt = f"You are a helpful tutor. Answer clearly:\n\n{message}"

    response = groq_client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.choices[0].message.content.strip()

def generate_quiz(topic: str, num_questions: int = 5):
    prompt = f"""
    Generate {num_questions} multiple-choice questions about {topic}.
    Return JSON like:
    [
      {{"question":"string","options":["A","B","C","D"],"answer":"A"}}
    ]
    """

    response = groq_client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )

    raw_text = response.choices[0].message.content.strip()
    try:
        return json.loads(raw_text)
    except:
        return [{"question": raw_text, "options": [], "answer": ""}]

def generate_summary(text: str):
    prompt = f"""
    Summarize this text into 3–5 bullet points.
    Return JSON array: ["point1","point2","point3"]

    Text:
    {text}
    """

    response = groq_client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )

    raw_text = response.choices[0].message.content.strip()
    try:
        return json.loads(raw_text)
    except:
        return [raw_text]
