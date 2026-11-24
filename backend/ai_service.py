
import os
import time
import random
import traceback
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import errors


# Load environment variables
load_dotenv(Path(__file__).with_name(".env"))

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from the .env file")


# Initialize Gemini
client = genai.Client(api_key=api_key)


# Primary and fallback models
PRIMARY_MODEL = "gemini-3.8-flash"
FALLBACK_MODEL = "gemini-3.5-flash-lite"


def generate_with_retry(model, prompt):

    max_attempts = 3

    for attempt in range(max_attempts):

        try:
            print(
                f"Trying Gemini model: {model} "
                f"(Attempt {attempt + 1}/{max_attempts})",
                flush=True
            )

            response = client.models.generate_content(
                model=model,
                contents=prompt
            )

            if response.text:
                print("Gemini response generated successfully.", flush=True)
                return response.text

            return "Sorry, I couldn't generate a response."

        except errors.ServerError as error:

            print("Gemini server error:", repr(error), flush=True)

            if "503" in str(error) or "UNAVAILABLE" in str(error):

                if attempt < max_attempts - 1:

                    delay = (2 ** attempt) + random.uniform(0, 1)

                    print(
                        f"Gemini busy. Retrying in {delay:.1f} seconds...",
                        flush=True
                    )

                    time.sleep(delay)
                    continue

            raise

    raise RuntimeError(f"Gemini model {model} failed after retries.")


def ask_gemini(
    question,
    locality=None,
    help_requests=None,
    resource_offers=None
):

    help_requests = help_requests or []
    resource_offers = resource_offers or []

    community_context = f"""
User's locality: {locality or "Not provided"}

AVAILABLE HELP REQUESTS:
{help_requests}

AVAILABLE RESOURCE OFFERS:
{resource_offers}
"""

    prompt = f"""
You are NeedNear AI, a friendly community assistant.

Use this actual information retrieved from the NeedNear database:

{community_context}

Rules:
1. Recommend only resources listed in available offers.
2. Never invent requests or offers.
3. Prefer resources from the user's locality.
4. If no matching resource exists, say so honestly.
5. Be friendly and concise.
6. Do not reveal private user information.

User's question:
{question}
"""

    # Try primary model first
    try:

        return generate_with_retry(
            PRIMARY_MODEL,
            prompt
        )

    except Exception as error:

        print(
            "Primary Gemini model failed:",
            repr(error),
            flush=True
        )

    # Try fallback model
    try:

        print("Switching to fallback Gemini model...", flush=True)

        return generate_with_retry(
            FALLBACK_MODEL,
            prompt
        )

    except Exception as error:

        print(
            "Fallback Gemini model failed:",
            repr(error),
            flush=True
        )

        traceback.print_exc()

        return (
            "Sorry, NeedNear AI is temporarily unavailable. "
            "Please try again in a few minutes."
        )
