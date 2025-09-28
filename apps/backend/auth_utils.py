import jwt, os
from fastapi import HTTPException, Request
from dotenv import load_dotenv

# Load environment variables
load_dotenv(".env.local")

# Environment configuration
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
DEBUG = ENVIRONMENT == "development"

# JWT Secret from environment
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")
SUPABASE_URL = os.getenv("SUPABASE_URL")

if not SUPABASE_JWT_SECRET:
    raise ValueError("Missing required environment variable: SUPABASE_JWT_SECRET")

if not SUPABASE_URL:
    raise ValueError("Missing required environment variable: SUPABASE_URL")

def get_current_user(request: Request):
    token = request.cookies.get("session")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        # JWT validation with proper Supabase configuration
        issuer_url = f"{SUPABASE_URL}/auth/v1"
        payload = jwt.decode(
            token, 
            SUPABASE_JWT_SECRET, 
            algorithms=["HS256"],
            audience="authenticated",  # Supabase default audience
            issuer=issuer_url
        )
        return payload  # contains email, sub, role, exp, etc.
    except jwt.ExpiredSignatureError:
        detail = "Session expired" if DEBUG else "Authentication required"
        raise HTTPException(status_code=401, detail=detail)
    except jwt.InvalidAudienceError:
        detail = "Invalid token audience" if DEBUG else "Authentication failed"
        raise HTTPException(status_code=401, detail=detail)
    except jwt.InvalidIssuerError:
        detail = "Invalid token issuer" if DEBUG else "Authentication failed"
        raise HTTPException(status_code=401, detail=detail)
    except Exception as e:
        if DEBUG:
            print(f"🔥 JWT decode error: {e}")  # Debug logging
            detail = f"JWT validation failed: {str(e)}"
        else:
            detail = "Invalid or expired session"
        raise HTTPException(status_code=401, detail=detail)