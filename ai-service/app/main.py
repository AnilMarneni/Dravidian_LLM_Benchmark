from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import ocr, evaluate
from app.config import settings

app = FastAPI(
    title="IndicParam AI & NLP Microservice",
    description="Python FastAPI service handling PDF OCR text parsing and LLM benchmark evaluations.",
    version="1.0.0"
)

# Configure CORS for gateway communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Expand for local portfolio flexibility
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register endpoints routers
app.include_router(ocr.router, prefix="/api")
app.include_router(evaluate.router, prefix="/api")

@app.get("/api/health")
def health_check():
    """
    Service health check baseline.
    """
    return {
        "status": "healthy",
        "service": "IndicParam AI Microservice",
        "environment": settings.NODE_ENV
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)
