
import os
from dotenv import load_dotenv

from flask import Flask, jsonify, request, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy.exc import IntegrityError

from database import db, init_database
from models import User, HelpRequest, ResourceOffer, Message

load_dotenv()

from ai_service import ask_gemini


app = Flask(__name__)

# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app.config["SECRET_KEY"] = os.getenv(
    "SECRET_KEY",
    "development-secret-change-this"
)


app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "None"
app.config["SESSION_COOKIE_SECURE"] = True


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://localhost:5174",
                "http://localhost:5175",
                "https://need-near-git-main-eng25cs0427-hub.vercel.app/login"
            ]
        }
    },
    supports_credentials=True
)

# --------------------------------------------------
# DATABASE INITIALIZATION
# --------------------------------------------------

init_database(app)


# --------------------------------------------------
# HOME AND HEALTH
# --------------------------------------------------

@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to NeedNear Backend!",
        "status": "success"
    })


@app.route("/api/health")
def health():
    try:
        db.session.execute(db.text("SELECT 1"))

        return jsonify({
            "status": "success",
            "message": "NeedNear backend and MySQL are connected!"
        })

    except Exception:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Database connection failed"
        }), 500


# --------------------------------------------------
# USER REGISTRATION
# --------------------------------------------------

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")
    locality = str(data.get("locality", "")).strip()
    pincode = str(data.get("pincode", "")).strip()

    if not name or not email or not password:
        return jsonify({
            "message": "Name, email and password are required."
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must contain at least 8 characters."
        }), 400

    if len(name) > 100 or len(email) > 150:
        return jsonify({
            "message": "Name or email is too long."
        }), 400

    user = User(
        name=name,
        email=email,
        password=generate_password_hash(password),
        locality=locality or None,
        pincode=pincode or None
    )

    try:
        db.session.add(user)
        db.session.commit()

        session.clear()
        session["user_id"] = user.id

        return jsonify({
            "message": "Registration successful!",
            "user": user.to_dict()
        }), 201

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "message": "This email is already registered."
        }), 409


# --------------------------------------------------
# USER LOGIN
# --------------------------------------------------

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required."
        }), 400

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(
        user.password, password
    ):
        return jsonify({
            "message": "Invalid email or password."
        }), 401

    session.clear()
    session["user_id"] = user.id

    return jsonify({
        "message": "Login successful!",
        "user": user.to_dict()
    })


# --------------------------------------------------
# CURRENT USER
# --------------------------------------------------

@app.route("/api/me", methods=["GET"])
def current_user():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Please log in."
        }), 401

    user = db.session.get(User, user_id)

    if not user:
        session.clear()

        return jsonify({
            "message": "User not found."
        }), 401

    return jsonify({
        "user": user.to_dict()
    })


# --------------------------------------------------
# USER LOGOUT
# --------------------------------------------------

@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "message": "Logged out successfully."
    })


# --------------------------------------------------
# UPDATE USER PROFILE
# --------------------------------------------------

@app.route("/api/profile", methods=["PUT"])
def update_profile():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    locality = str(data.get("locality", "")).strip()
    pincode = str(data.get("pincode", "")).strip()

    if not name:
        return jsonify({
            "message": "Name is required."
        }), 400

    if len(name) > 100:
        return jsonify({
            "message": "Name is too long."
        }), 400

    if len(locality) > 100 or len(pincode) > 10:
        return jsonify({
            "message": "Locality or PIN Code is too long."
        }), 400

    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "message": "User not found."
        }), 404

    user.name = name
    user.locality = locality or None
    user.pincode = pincode or None

    db.session.commit()

    return jsonify({
        "message": "Profile updated successfully!",
        "user": user.to_dict()
    }), 200


# --------------------------------------------------
# CREATE HELP REQUEST
# --------------------------------------------------

@app.route("/api/help-requests", methods=["POST"])
def create_help_request():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    description = str(data.get("description", "")).strip()

    if not title or not category or not description:
        return jsonify({
            "message": "Please fill in all required fields."
        }), 400

    if len(title) > 150 or len(category) > 100:
        return jsonify({
            "message": "Title or category is too long."
        }), 400

    user = db.session.get(User, user_id)

    if not user:
        session.clear()

        return jsonify({
            "message": "Please log in again."
        }), 401

    new_request = HelpRequest(
        user_id=user_id,
        title=title,
        category=category,
        description=description,
        locality=user.locality,
        pincode=user.pincode
    )

    db.session.add(new_request)
    db.session.commit()

    return jsonify({
        "message": "Help request posted successfully!",
        "request": new_request.to_dict()
    }), 201


# --------------------------------------------------
# GET HELP REQUESTS
# --------------------------------------------------

@app.route("/api/help-requests", methods=["GET"])
def get_help_requests():

    requests_list = HelpRequest.query.order_by(
        HelpRequest.created_at.desc()
    ).all()

    result = []

    for help_request in requests_list:

        user = db.session.get(User, help_request.user_id)

        result.append({
            "id": help_request.id,
            "user_id": help_request.user_id,
            "title": help_request.title,
            "category": help_request.category,
            "description": help_request.description,
            "locality": help_request.locality,
            "pincode": help_request.pincode,
            "status": help_request.status,
            "user_name": user.name if user else "Unknown User",
            "created_at": (
                help_request.created_at.isoformat()
                if help_request.created_at else None
            )
        })

    return jsonify({
        "requests": result
    }), 200


# --------------------------------------------------
# CREATE RESOURCE OFFER
# --------------------------------------------------

@app.route("/api/resource-offers", methods=["POST"])
def create_resource_offer():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    description = str(data.get("description", "")).strip()

    if not title or not category or not description:
        return jsonify({
            "message": "Please fill in all required fields."
        }), 400

    if len(title) > 150 or len(category) > 100:
        return jsonify({
            "message": "Title or category is too long."
        }), 400

    user = db.session.get(User, user_id)

    if not user:
        session.clear()

        return jsonify({
            "message": "Please log in again."
        }), 401

    new_offer = ResourceOffer(
        user_id=user_id,
        title=title,
        category=category,
        description=description,
        locality=user.locality,
        pincode=user.pincode
    )

    db.session.add(new_offer)
    db.session.commit()

    return jsonify({
        "message": "Resource offer posted successfully!",
        "offer": new_offer.to_dict()
    }), 201


# --------------------------------------------------
# GET RESOURCE OFFERS
# --------------------------------------------------

@app.route("/api/resource-offers", methods=["GET"])
def get_resource_offers():

    offers_list = ResourceOffer.query.order_by(
        ResourceOffer.created_at.desc()
    ).all()

    result = []

    for offer in offers_list:

        user = db.session.get(User, offer.user_id)

        result.append({
            "id": offer.id,
            "user_id": offer.user_id,
            "title": offer.title,
            "category": offer.category,
            "description": offer.description,
            "locality": offer.locality,
            "pincode": offer.pincode,
            "status": offer.status,
            "user_name": user.name if user else "Unknown User",
            "created_at": (
                offer.created_at.isoformat()
                if offer.created_at else None
            )
        })

    return jsonify({
        "offers": result
    }), 200


# --------------------------------------------------
# SEND PRIVATE MESSAGE
# --------------------------------------------------

@app.route("/api/messages", methods=["POST"])
def send_message():

    if "user_id" not in session:
        return jsonify({
            "error": "Please login first"
        }), 401

    data = request.get_json(silent=True) or {}

    receiver_id = data.get("receiver_id")
    message_text = str(data.get("message_text", "")).strip()

    if not receiver_id or not message_text:
        return jsonify({
            "error": "Receiver and message are required"
        }), 400

    if len(message_text) > 5000:
        return jsonify({
            "error": "Message is too long"
        }), 400

    try:
        receiver_id = int(receiver_id)
    except (TypeError, ValueError):
        return jsonify({
            "error": "Invalid receiver ID"
        }), 400

    if receiver_id == session["user_id"]:
        return jsonify({
            "error": "You cannot message yourself"
        }), 400

    receiver = db.session.get(User, receiver_id)

    if not receiver:
        return jsonify({
            "error": "User not found"
        }), 404

    new_message = Message(
        sender_id=session["user_id"],
        receiver_id=receiver_id,
        message_text=message_text
    )

    db.session.add(new_message)
    db.session.commit()

    return jsonify({
        "message": "Message sent successfully",
        "data": new_message.to_dict()
    }), 201


# --------------------------------------------------
# GET MESSAGES WITH ANOTHER USER
# --------------------------------------------------

@app.route("/api/messages/<int:other_user_id>", methods=["GET"])
def get_messages(other_user_id):

    if "user_id" not in session:
        return jsonify({
            "error": "Please login first"
        }), 401

    current_user_id = session["user_id"]

    if current_user_id == other_user_id:
        return jsonify({
            "error": "Invalid conversation"
        }), 400

    if not db.session.get(User, other_user_id):
        return jsonify({
            "error": "User not found"
        }), 404

    messages = Message.query.filter(
        db.or_(
            db.and_(
                Message.sender_id == current_user_id,
                Message.receiver_id == other_user_id
            ),
            db.and_(
                Message.sender_id == other_user_id,
                Message.receiver_id == current_user_id
            )
        )
    ).order_by(Message.created_at.asc()).all()

    for message in messages:
        if message.receiver_id == current_user_id:
            message.is_read = True

    db.session.commit()

    return jsonify({
        "messages": [
            message.to_dict() for message in messages
        ]
    }), 200


# --------------------------------------------------
# GET ALL CONVERSATIONS
# --------------------------------------------------

@app.route("/api/conversations", methods=["GET"])
def get_conversations():

    if "user_id" not in session:
        return jsonify({
            "error": "Please login first"
        }), 401

    current_user_id = session["user_id"]

    messages = Message.query.filter(
        db.or_(
            Message.sender_id == current_user_id,
            Message.receiver_id == current_user_id
        )
    ).order_by(
        Message.created_at.desc(),
        Message.id.desc()
    ).all()

    conversations = {}

    for message in messages:

        if message.sender_id == current_user_id:
            other_user_id = message.receiver_id
        else:
            other_user_id = message.sender_id

        if other_user_id not in conversations:

            other_user = db.session.get(User, other_user_id)

            if other_user:
                conversations[other_user_id] = {
                    "user_id": other_user.id,
                    "user_name": other_user.name,
                    "last_message": message.message_text,
                    "created_at": (
                        message.created_at.isoformat()
                        if message.created_at else None
                    ),
                    "unread_count": 0
                }

        if (
            other_user_id in conversations
            and message.receiver_id == current_user_id
            and not message.is_read
        ):
            conversations[other_user_id]["unread_count"] += 1

    return jsonify({
        "conversations": list(conversations.values())
    }), 200


# --------------------------------------------------
# NEEDNEAR AI CHAT
# --------------------------------------------------

@app.route("/api/ai-chat", methods=["POST"])
def ai_chat():

    if not session.get("user_id"):
        return jsonify({
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}
    question = str(data.get("message", "")).strip()

    if not question:
        return jsonify({
            "message": "Please enter a question."
        }), 400

    if len(question) > 2000:
        return jsonify({
            "message": "Your question is too long. Please use fewer than 2000 characters."
        }), 400

    user = db.session.get(User, session.get("user_id"))

    if not user:
        return jsonify({
            "message": "User account not found. Please log in again."
        }), 404

    locality = (user.locality or "").strip()

    help_requests = []
    resource_offers = []

    if locality:

        help_records = HelpRequest.query.filter(
            db.func.lower(HelpRequest.locality) == locality.lower(),
            db.func.lower(HelpRequest.status) == "open"
        ).order_by(
            HelpRequest.created_at.desc()
        ).limit(20).all()

        offer_records = ResourceOffer.query.filter(
            db.func.lower(ResourceOffer.locality) == locality.lower(),
            db.func.lower(ResourceOffer.status) == "available"
        ).order_by(
            ResourceOffer.created_at.desc()
        ).limit(20).all()

        help_requests = [
            {
                "title": item.title,
                "category": item.category,
                "description": item.description,
                "locality": item.locality,
                "status": item.status
            }
            for item in help_records
        ]

        resource_offers = [
            {
                "title": item.title,
                "category": item.category,
                "description": item.description,
                "locality": item.locality,
                "status": item.status
            }
            for item in offer_records
        ]

        print("USER LOCALITY:", locality)
        print("HELP REQUESTS FOUND:", len(help_requests))
        print("RESOURCE OFFERS FOUND:", len(resource_offers))

    answer = ask_gemini(
        question,
        locality,
        help_requests,
        resource_offers
    )

    return jsonify({
        "answer": answer
    }), 200


# --------------------------------------------------
# CREATE DATABASE TABLES
# --------------------------------------------------

with app.app_context():
    db.create_all()


# --------------------------------------------------
# RUN APPLICATION
# --------------------------------------------------

if __name__ == "__main__":
    app.run(debug=True, port=5000)
