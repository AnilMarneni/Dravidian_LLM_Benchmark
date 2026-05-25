import time
import asyncio
import random
import openai
import google.generativeai as genai
from app.config import settings

class LLMClient:
    def __init__(self):
        # Configure OpenAI
        if settings.OPENAI_API_KEY:
            self.openai_client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        else:
            self.openai_client = None

        # Configure Gemini
        if settings.GEMINI_API_KEY:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            self.gemini_model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.gemini_model = None

    async def call_llm(self, model_name: str, prompt: str) -> dict:
        """
        Executes prompt against target model, returning response details, latency, and tokens.
        """
        start_time = time.time()
        response_text = ""
        prompt_tokens = 0
        completion_tokens = 0

        # Standard cleanups
        model_lower = model_name.lower()

        try:
            if "gpt" in model_lower:
                if not self.openai_client:
                    raise ValueError("OpenAI API key missing in configurations.")
                
                # Async completion call
                completion = await self.openai_client.chat.completions.create(
                    model=model_name,
                    messages=[
                        {"role": "system", "content": "You are a helpful academic grading evaluation assistant."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.0,
                    max_tokens=250
                )
                response_text = completion.choices[0].message.content
                prompt_tokens = completion.usage.prompt_tokens
                completion_tokens = completion.usage.completion_tokens

            elif "gemini" in model_lower:
                if not self.gemini_model:
                    raise ValueError("Gemini API key missing in configurations.")
                
                # Synchronous wrapper run in executor or direct async call
                # Note: google-genai supports async calls as well
                response = self.gemini_model.generate_content(
                    prompt,
                    generation_config=genai.types.GenerationConfig(
                        temperature=0.0,
                        max_output_tokens=250
                    )
                )
                response_text = response.text
                
                # Approximate token counts since metadata is occasionally skipped
                prompt_tokens = len(prompt.split()) * 2
                completion_tokens = len(response_text.split()) * 2

            else:
                # Simulated Mock LLM for free local portfolio execution
                # e.g., llama-3-indic, qwen-indic, aya-23
                await asyncio.sleep(random.uniform(0.6, 1.8)) # Simulate model inference latency
                
                # Generate a mock answer formatted correctly
                chosen_opt = random.choice(["A", "B", "C", "D"])
                response_text = (
                    f"విశ్లేషణ (Analysis):\n"
                    f"ప్రశ్నలో అడిగిన వ్యాకరణ సూత్రం ప్రకారం, ఈ పదం సరైనది.\n"
                    f"ANSWER: [{chosen_opt}]"
                )
                prompt_tokens = len(prompt.split()) + 15
                completion_tokens = 45

            latency_ms = int((time.time() - start_time) * 1000)

            return {
                "success": True,
                "response": response_text,
                "latency_ms": latency_ms,
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
                "total_tokens": prompt_tokens + completion_tokens
            }

        except Exception as e:
            latency_ms = int((time.time() - start_time) * 1000)
            return {
                "success": False,
                "error": str(e),
                "latency_ms": latency_ms
            }

llm_client = LLMClient()
