from fastapi import APIRouter, UploadFile, File, Form, HTTPException
import shutil
import os
from app.services.ocr_parser import ocr_parser

router = APIRouter(prefix="/ocr", tags=["OCR Ingestion"])

# Ensure temp directory exists within workspace
TEMP_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "temp")
os.makedirs(TEMP_DIR, exist_ok=True)

@router.post("/parse-pdf")
async def parse_pdf(
    file: UploadFile = File(...),
    language: str = Form(...)
):
    """
    Uploads an exam PDF, extracts text, and parses structured native-language MCQs.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    temp_file_path = os.path.join(TEMP_DIR, file.filename)
    
    try:
        # Save uploaded PDF to temp folder
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract text content
        extracted_text = ocr_parser.extract_text_from_pdf(temp_file_path)
        
        if not extracted_text.strip():
            raise HTTPException(
                status_code=422, 
                detail="Could not extract readable text from PDF. Ensure the file has selectable text layers or run image-based OCR."
            )

        # Parse questions using Gemini / mock engine
        questions = await ocr_parser.parse_questions_from_text(extracted_text, language)

        return {
            "success": True,
            "filename": file.filename,
            "language": language,
            "questions_count": len(questions),
            "questions": questions
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR execution failed: {str(e)}")
        
    finally:
        # Clean up temp file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
