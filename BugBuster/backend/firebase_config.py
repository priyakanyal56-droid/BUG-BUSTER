"""
Firebase Admin SDK configuration and Firestore database helper module for BugBuster.
Provides seamless Firestore initialization, fallback handling for Render/Docker deployments,
and CRUD operations for analysis records.
"""

import os
import json
import logging
import sys
from datetime import datetime, timezone

# Configure logger specifically for stderr so stdout remains clean JSON
logger = logging.getLogger("bugbuster.firebase")
if not logger.handlers:
    _handler = logging.StreamHandler(sys.stderr)
    _handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
    logger.addHandler(_handler)
    logger.setLevel(logging.INFO)
    logger.propagate = False

db = None
firebase_app = None
_is_connected = False
_local_fallback_history = []

def init_firebase():
    """
    Initializes Firebase Admin SDK and Firestore database client.
    Supports:
      1. Explicit FIREBASE_SERVICE_ACCOUNT_JSON environment variable (JSON string)
      2. serviceAccountKey.json file path in backend directory
      3. Default application credentials (Google Cloud Run / GCP)
      4. Safe local memory fallback for local development without active credentials
    """
    global db, firebase_app, _is_connected
    
    if _is_connected and db is not None:
        return db

    try:
        import firebase_admin
        from firebase_admin import credentials, firestore

        cred = None

        # 1. Check for JSON content in environment variable (Ideal for Render / Cloud hosts)
        env_json = os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON")
        if env_json:
            try:
                cert_dict = json.loads(env_json)
                cred = credentials.Certificate(cert_dict)
                logger.info("Loaded Firebase credentials from FIREBASE_SERVICE_ACCOUNT_JSON environment variable.")
            except Exception as e:
                logger.warning(f"Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON: {e}")

        # 2. Check for local serviceAccountKey.json file
        if not cred:
            current_dir = os.path.dirname(os.path.abspath(__file__))
            key_path = os.path.join(current_dir, "serviceAccountKey.json")
            
            if os.path.exists(key_path):
                try:
                    with open(key_path, "r", encoding="utf-8") as f:
                        key_data = json.load(f)
                    
                    # Ensure it is not an unconfigured placeholder before loading
                    private_key = key_data.get("private_key", "")
                    if "SAMPLE_PRIVATE_KEY" not in private_key and len(private_key) > 50:
                        cred = credentials.Certificate(key_path)
                        logger.info(f"Loaded Firebase credentials from file: {key_path}")
                    else:
                        logger.info("serviceAccountKey.json contains placeholder credentials. Initializing fallback mode.")
                except Exception as e:
                    logger.warning(f"Error inspecting serviceAccountKey.json: {e}")

        # Determine database ID
        database_id = os.environ.get("FIRESTORE_DATABASE_ID")
        if not database_id:
            try:
                for candidate in [
                    os.path.join(os.path.dirname(os.path.dirname(current_dir)), "firebase-applet-config.json"),
                    os.path.join(current_dir, "..", "..", "firebase-applet-config.json"),
                    "firebase-applet-config.json"
                ]:
                    if os.path.exists(candidate):
                        with open(candidate, "r", encoding="utf-8") as f:
                            database_id = json.load(f).get("firestoreDatabaseId")
                            if database_id:
                                break
            except Exception:
                pass

        def get_firestore_client():
            if database_id and database_id != "(default)":
                try:
                    return firestore.client(database=database_id)
                except Exception:
                    return firestore.client()
            return firestore.client()

        # 3. Attempt initialization
        if cred:
            if not firebase_admin._apps:
                firebase_app = firebase_admin.initialize_app(cred)
            else:
                firebase_app = firebase_admin.get_app()
            db = get_firestore_client()
            _is_connected = True
            logger.info("Firestore client initialized successfully.")
        else:
            # Check if default credentials work (e.g. running inside GCP)
            try:
                if not firebase_admin._apps:
                    firebase_app = firebase_admin.initialize_app()
                else:
                    firebase_app = firebase_admin.get_app()
                db = get_firestore_client()
                _is_connected = True
                logger.info("Firestore client initialized with default application credentials.")
            except Exception:
                logger.info("Firebase credentials not configured. Running in safe local fallback storage mode.")
                _is_connected = False
                db = None

    except ImportError:
        logger.warning("firebase-admin package not found. Running in local fallback mode.")
        _is_connected = False
        db = None
    except Exception as e:
        logger.warning(f"Firebase initialization warning: {e}. Falling back to safe storage.")
        _is_connected = False
        db = None

    return db


def is_firebase_connected() -> bool:
    """Returns True if live Firestore client is connected."""
    return _is_connected and db is not None


def save_analysis(data: dict) -> str:
    """
    Saves an analysis record to the 'analyses' Firestore collection.
    If Firestore is offline or unconfigured, securely stores in local memory storage.
    
    Expected fields in data:
      - code (str)
      - language (str)
      - time_complexity (str)
      - space_complexity (str)
      - efficiency_score (int/float)
      - chart_data (list of dicts)
      - suggestions (list of str)
      - timestamp (optional, auto-generated)
    
    Returns:
      document_id (str)
    """
    global _local_fallback_history
    init_firebase()

    now_iso = datetime.now(timezone.utc).isoformat()
    record = {
        "code": data.get("code", ""),
        "language": data.get("language", "python"),
        "time_complexity": data.get("time_complexity", "O(N)"),
        "space_complexity": data.get("space_complexity", "O(1)"),
        "efficiency_score": data.get("efficiency_score", 75),
        "chart_data": data.get("chart_data", []),
        "suggestions": data.get("suggestions", []),
    }

    if is_firebase_connected():
        try:
            from firebase_admin import firestore
            record["timestamp"] = firestore.SERVER_TIMESTAMP
            doc_ref = db.collection("analyses").document()
            doc_ref.set(record)
            logger.info(f"Analysis saved to Firestore with ID: {doc_ref.id}")
            return doc_ref.id
        except Exception as e:
            logger.error(f"Error saving to Firestore: {e}. Writing to fallback storage.")

    # Fallback storage handler
    doc_id = f"local_ana_{int(datetime.now().timestamp() * 1000)}"
    record["id"] = doc_id
    record["timestamp"] = now_iso
    _local_fallback_history.insert(0, record)
    if len(_local_fallback_history) > 100:
        _local_fallback_history.pop()
    
    return doc_id


def get_recent_analyses(limit: int = 10) -> list:
    """
    Retrieves the most recent analysis documents from Firestore 'analyses' collection,
    ordered by timestamp descending.
    
    Returns:
      List of analysis dictionaries containing document IDs and formatted fields.
    """
    global _local_fallback_history
    init_firebase()

    if is_firebase_connected():
        try:
            from firebase_admin import firestore
            analyses_ref = db.collection("analyses")
            query = analyses_ref.order_by("timestamp", direction=firestore.Query.DESCENDING).limit(limit)
            docs = query.stream()

            results = []
            for doc in docs:
                item = doc.to_dict()
                item["id"] = doc.id
                # Convert Firestore DatetimeWithNanoseconds to ISO string
                ts = item.get("timestamp")
                if hasattr(ts, "isoformat"):
                    item["timestamp"] = ts.isoformat()
                elif ts is not None:
                    item["timestamp"] = str(ts)
                else:
                    item["timestamp"] = datetime.now(timezone.utc).isoformat()
                results.append(item)
            return results
        except Exception as e:
            logger.error(f"Error fetching from Firestore: {e}. Returning fallback history.")

    # Return local in-memory fallback records
    return _local_fallback_history[:limit]


# Auto-attempt initialization on module load
try:
    init_firebase()
except Exception:
    pass
