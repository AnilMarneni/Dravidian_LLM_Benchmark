from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import re
from app.services.llm_client import llm_client

router = APIRouter(prefix="/evaluate", tags=["Model Evaluation"])

class EvaluationRequest(BaseModel):
    modelName: str
    language: str
    questionText: str
    options: List[str]
    correctAnswer: str

class TestInferenceRequest(BaseModel):
    modelName: str
    prompt: str

@router.post("/single")
async def evaluate_single_question(req: EvaluationRequest):
    """
    Evaluates a single question against an LLM, parses the response, and scores correctness.
    """
    # 1. Format the Zero-Shot prompt based on language instructions
    lang = req.language.lower()
    
    # Custom localized system prompt instructions
    if "telugu" in lang:
        system_instruction = "మీరు ఒక సమర్థుడైన AI సహాయకుడు. ప్రశ్నలకు ఖచ్చితంగా సమాధానం ఇవ్వండి. మీ చివరి సమాధానాన్ని 'ANSWER: [ఆప్షన్]' (ఉదాహరణకు ANSWER: [A]) రూపంలో మాత్రమే ఇవ్వండి."
        user_prompt = f"""కింది ప్రశ్నను చదివి సరైన సమాధానాన్ని ఎంచుకోండి:
ప్రశ్న: {req.questionText}
ఆప్షన్లు:
A) {req.options[0] if len(req.options) > 0 else ""}
B) {req.options[1] if len(req.options) > 1 else ""}
C) {req.options[2] if len(req.options) > 2 else ""}
D) {req.options[3] if len(req.options) > 3 else ""}

సరైన సమాధానం ఏమిటి?"""
    elif "tamil" in lang:
        system_instruction = "நீங்கள் ஒரு திறமையான AI உதவியாளர். கேள்விகளுக்கு துல்லியமாக பதிலளிக்கவும். உங்கள் இறுதி பதிலை 'ANSWER: [விருப்பம்]' (உதாரணமாக ANSWER: [A]) வடிவத்தில் மட்டுமே வழங்க வேண்டும்."
        user_prompt = f"""பின்வரும் கேள்வியைப் படித்து சரியான விருப்பத்தைத் தேர்ந்தெடுக்கவும்:
கேள்வி: {req.questionText}
விருப்பங்கள்:
A) {req.options[0] if len(req.options) > 0 else ""}
B) {req.options[1] if len(req.options) > 1 else ""}
C) {req.options[2] if len(req.options) > 2 else ""}
D) {req.options[3] if len(req.options) > 3 else ""}

சரியான பதில் எது?"""
    else:
        # Default English or other scripts
        system_instruction = "You are a helpful academic grading evaluation assistant. Read the question carefully and select the correct option. Respond ONLY in the format 'ANSWER: [Option]' (e.g. ANSWER: [A])."
        user_prompt = f"""Read the following question and select the correct option:
Question: {req.questionText}
Options:
A) {req.options[0] if len(req.options) > 0 else ""}
B) {req.options[1] if len(req.options) > 1 else ""}
C) {req.options[2] if len(req.options) > 2 else ""}
D) {req.options[3] if len(req.options) > 3 else ""}

Which is the correct answer?"""

    # Concatenate instructions
    full_prompt = f"{system_instruction}\n\n{user_prompt}"

    # 2. Call LLM Client
    response = await llm_client.call_llm(req.modelName, full_prompt)
    
    if not response["success"]:
        raise HTTPException(status_code=500, detail=response.get("error", "LLM call failed."))

    raw_response = response["response"]

    # 3. Parse Correct Choice using RegEx
    # Matches A, B, C, or D inside brackets (e.g. ANSWER: [A] or ANSWER: A)
    match = re.search(r'ANSWER:\s*\[?([A-D])\]?', raw_response, re.IGNORECASE)
    parsed_answer = match.group(1).upper() if match else ""

    # Fuzzy backup: check if response simply starts or ends with choice character
    if not parsed_answer:
        # Check for standalone letters A, B, C, D in text
        standalone_match = re.search(r'\b([A-D])\b', raw_response)
        if standalone_match:
            parsed_answer = standalone_match.group(1).upper()

    # 4. Compare correctness
    is_correct = (parsed_answer == req.correctAnswer.upper())

    return {
        "success": True,
        "modelName": req.modelName,
        "rawResponse": raw_response,
        "parsedAnswer": parsed_answer,
        "isCorrect": is_correct,
        "latencyMs": response["latency_ms"],
        "tokensUsed": response.get("total_tokens", 0)
    }

@router.post("/test-connection")
async def test_connection(req: TestInferenceRequest):
    """
    Quick test endpoint to verify LLM keys connect successfully.
    """
    response = await llm_client.call_llm(req.modelName, req.prompt)
    return response
