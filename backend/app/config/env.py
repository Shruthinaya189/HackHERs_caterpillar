import os
from dotenv import load_dotenv, find_dotenv

# Load .env file reliably across subdirectories
env_path = find_dotenv(usecwd=True)
if env_path:
    load_dotenv(env_path)
else:
    load_dotenv()

import urllib.parse

def escape_mongodb_uri(uri: str) -> str:
    if not (uri.startswith("mongodb://") or uri.startswith("mongodb+srv://")):
        return uri
    prefix = "mongodb+srv://" if uri.startswith("mongodb+srv://") else "mongodb://"
    rest = uri[len(prefix):]
    if "@" not in rest:
        return uri
    # Split from right to handle '@' inside passwords
    userinfo, host_part = rest.rsplit("@", 1)
    if ":" not in userinfo:
        return uri
    user, password = userinfo.split(":", 1)
    
    # Strip placeholder brackets if present
    if user.startswith("<") and user.endswith(">"):
        user = user[1:-1]
    if password.startswith("<") and password.endswith(">"):
        password = password[1:-1]
        
    escaped_user = urllib.parse.quote_plus(user)
    escaped_password = urllib.parse.quote_plus(password)
    return f"{prefix}{escaped_user}:{escaped_password}@{host_part}"

class Settings:
    MONGODB_URI: str = escape_mongodb_uri(os.getenv("MONGODB_URI", "mongodb://localhost:27017/smart_rental_tracking"))
    DATABASE_NAME: str = os.getenv("DATABASE_NAME", "smart_rental_tracking")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "supersecretjwtsecretkeyforcatrentalplatform123456")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
    
    SMTP_HOST: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: str = os.getenv("SMTP_USER", "")
    SMTP_PASS: str = os.getenv("SMTP_PASS", "")
    SMTP_FROM: str = os.getenv("SMTP_FROM", "no-reply@catrental.com")
    
    AI_SERVICES_URL: str = os.getenv("AI_SERVICES_URL", "http://localhost:8000")
    PORT: int = int(os.getenv("PORT", "8000"))

settings = Settings()
