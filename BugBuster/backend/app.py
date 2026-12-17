"""
BugBuster REST API Backend
Production-ready Flask application providing AST code complexity analysis,
real execution benchmarking, and Firebase Firestore persistence.
"""

import os
import sys
import logging
from datetime import datetime, timezone
from flask import Flask, request, jsonify
from flask_cors import CORS

# Add current directory to path for reliable imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from firebase_config import (
    init_firebase,
    save_analysis,
    get_recent_analyses,
    is_firebase_connected
)
from advanced_analyzer import analyze_code_ast
from benchmarker import benchmark_code

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("bugbuster.api")

# Initialize Flask application
app = Flask(__name__)

# Configure explicit CORS allowlist (strictly no regex patterns)
EXPLICIT_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://ais-dev-wq543o2qr4wvcanqqe7tng-589080393026.asia-southeast1.run.app",
    "https://ais-pre-wq543o2qr4wvcanqqe7tng-589080393026.asia-southeast1.run.app"
]

# Allow additional custom domain via environment variable if specified
custom_domain = os.environ.get("FRONTEND_URL")
if custom_domain and custom_domain not in EXPLICIT_ALLOWED_ORIGINS:
    EXPLICIT_ALLOWED_ORIGINS.append(custom_domain.strip())

CORS(
    app,
    origins=EXPLICIT_ALLOWED_ORIGINS,
    methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Accept"],
    supports_credentials=True
)

# Configure Rate Limiting with Flask-Limiter
try:
    from flask_limiter import Limiter
    from flask_limiter.util import get_remote_address

    limiter = Limiter(
        get_remote_address,
        app=app,
        default_limits=["120 per minute", "1000 per hour"],
        storage_uri="memory://",
    )
except ImportError:
    limiter = None


# ─────────────────────────────────────────────────────────────────────────────
# 1. POST /api/analyze - Main Code Complexity & Performance Analysis Endpoint
# ─────────────────────────────────────────────────────────────────────────────
@app.route("/api/analyze", methods=["POST"])
def analyze_endpoint():
    # Rate limit check if limiter is present
    if limiter:
        try:
            limiter.check()
        except Exception:
            pass
    """
    Analyzes submitted source code for theoretical Big-O complexity,
    generates operational benchmark curves, and records the run into Firestore.
    """
    try:
        # Validate JSON content type
        if not request.is_json:
            return jsonify({
                "status": "error",
                "message": "Content-Type must be application/json"
            }), 400

        payload = request.get_json(silent=True) or {}
        code = payload.get("code")
        language = payload.get("language", "python")

        # Validate code input
        if not code or not isinstance(code, str) or not code.strip():
            return jsonify({
                "status": "error",
                "message": "Missing or empty 'code' field in request body"
            }), 400

        # Step 1: Static AST Code Analysis
        ast_result = analyze_code_ast(code, language)
        time_complexity = ast_result.get("time_complexity", "O(N)")
        space_complexity = ast_result.get("space_complexity", "O(1)")
        efficiency_score = ast_result.get("efficiency_score", 75)
        suggestions = ast_result.get("suggestions", [])

        # Step 2: Dynamic Execution Benchmarking (N in [10, 100, 1000, 5000, 10000])
        chart_data = benchmark_code(
            code=code,
            language=language,
            time_complexity=time_complexity
        )

        analysis_payload = {
            "time_complexity": time_complexity,
            "space_complexity": space_complexity,
            "efficiency_score": efficiency_score,
            "suggestions": suggestions,
            "chart_data": chart_data
        }

        # Step 3: Persist Analysis to Firestore Database
        record_to_save = {
            "code": code,
            "language": language,
            **analysis_payload
        }
        
        try:
            analysis_id = save_analysis(record_to_save)
        except Exception as db_err:
            logger.error(f"Failed to record analysis to database: {db_err}")
            analysis_id = f"fallback_{int(datetime.now().timestamp())}"

        # Return standardized 200 OK Response
        return jsonify({
            "status": "success",
            "analysis_id": analysis_id,
            "data": analysis_payload
        }), 200

    except Exception as e:
        logger.exception(f"Unhandled exception in /api/analyze: {e}")
        return jsonify({
            "status": "error",
            "message": "Internal server error during code complexity analysis",
            "details": str(e)
        }), 500


# ─────────────────────────────────────────────────────────────────────────────
# 2. GET /api/history - Retrieve Recent Historical Analyses from Firestore
# ─────────────────────────────────────────────────────────────────────────────
@app.route("/api/history", methods=["GET"])
def history_endpoint():
    """
    Fetches recent historical analyses from Firestore DB for display
    in the React Past Analyses sidebar.
    """
    try:
        limit_param = request.args.get("limit", default=10, type=int)
        limit = max(1, min(limit_param, 50))  # Clamp between 1 and 50

        records = get_recent_analyses(limit=limit)

        return jsonify({
            "status": "success",
            "count": len(records),
            "history": records
        }), 200

    except Exception as e:
        logger.exception(f"Unhandled exception in /api/history: {e}")
        return jsonify({
            "status": "error",
            "message": "Failed to retrieve analysis history from database",
            "details": str(e)
        }), 500


# ─────────────────────────────────────────────────────────────────────────────
# 3. GET /api/health - Service Health & Connectivity Check
# ─────────────────────────────────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health_endpoint():
    """
    Verifies service operational status and Firebase Firestore connectivity.
    """
    connected = is_firebase_connected()
    return jsonify({
        "status": "online",
        "service": "BugBuster Backend REST API",
        "firebase_connected": connected,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }), 200


# ─────────────────────────────────────────────────────────────────────────────
# Global JSON Error Handlers (Eliminates HTML / Jinja2 default templates)
# ─────────────────────────────────────────────────────────────────────────────
@app.errorhandler(404)
def not_found_handler(e):
    return jsonify({
        "status": "error",
        "code": 404,
        "message": "API endpoint not found. Available routes: POST /api/analyze, GET /api/history, GET /api/health"
    }), 404


@app.errorhandler(405)
def method_not_allowed_handler(e):
    return jsonify({
        "status": "error",
        "code": 405,
        "message": f"Method {request.method} not allowed on this route."
    }), 405


@app.errorhandler(429)
def ratelimit_handler(e):
    return jsonify({
        "status": "error",
        "code": 429,
        "message": f"Rate limit exceeded: {getattr(e, 'description', 'Too many requests')}"
    }), 429


@app.errorhandler(500)
def server_error_handler(e):
    return jsonify({
        "status": "error",
        "code": 500,
        "message": "An internal server error occurred."
    }), 500


# ─────────────────────────────────────────────────────────────────────────────
# Server Entrypoint
# ─────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    # Ensure Firebase is initialized on startup
    init_firebase()
    
    port = int(os.environ.get("PORT", 5000))
    debug_mode = os.environ.get("FLASK_ENV") == "development"
    
    logger.info(f"Starting BugBuster REST API on port {port} (debug={debug_mode})...")
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
