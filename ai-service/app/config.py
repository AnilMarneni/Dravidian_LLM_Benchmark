import os
from dotenv import load_dotenv

# Load local environment configurations
load_dotenv()

class Settings:
    PORT: int = int(os.getenv("PORT", 8000))
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    NODE_ENV: str = os.getenv("NODE_ENV", "development")

settings = Settings()
