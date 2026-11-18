
import os
import traceback
from google import genai
from google.genai import errors

# Read Gemini API key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from the .env file")

client = genai.Client(api_key=api_key)


def ask_gemini(question, locality=None, help_requests=None, resource_offers=None):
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

    try:
        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=prompt
        )

        return response.text or "Sorry, I couldn't generate a response."

    except errors.ServerError as error:
        print("Gemini server error:", repr(error), flush=True)
        if "503" in str(error):
            return (
                "The AI service is currently busy. "
                "Please try again in a minute."
            )
        return "The AI service is temporarily unavailable."

    except Exception as error:
        print("GEMINI FULL ERROR:", repr(error), flush=True)
        traceback.print_exc()
        return "Sorry, the AI assistant is temporarily unavailable."
