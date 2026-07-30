import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.config.env import settings

logger = logging.getLogger(__name__)

class MongoDB:
    client: AsyncIOMotorClient = None
    db = None

    @classmethod
    async def connect_to_database(cls):
        # Strip password from log to avoid exposure
        safe_uri = settings.MONGODB_URI
        if "@" in safe_uri:
            safe_uri = safe_uri.split("@")[-1]
        logger.info(f"Connecting to MongoDB Cluster: {safe_uri}...")
        
        cls.client = AsyncIOMotorClient(settings.MONGODB_URI)
        try:
            await cls.client.admin.command('ping')
            cls.db = cls.client[settings.DATABASE_NAME]
            logger.info(f"Successfully connected to MongoDB database: {cls.db.name}")
        except Exception as e:
            logger.error("\n" + "="*80)
            logger.error("❌ MONGODB CONNECTION ERROR:")
            logger.error(f"   {e}")
            logger.error("\n   Please verify that:")
            logger.error("   1. The MONGODB_URI in your .env or shell environment contains valid credentials.")
            logger.error("   2. Your IP address is whitelisted in your MongoDB Atlas Network Access console.")
            logger.error("   3. Your username/password contains no unescaped URI special characters.")
            logger.error("="*80 + "\n")
            # We assign db to None but do not raise, letting the server start so developers can review.
            cls.db = None

    @classmethod
    async def close_database_connection(cls):
        if cls.client:
            cls.client.close()
            logger.info("MongoDB connection closed.")

from fastapi import HTTPException, status

# Helper to access database easily
def get_db():
    if MongoDB.db is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is not initialized. Please verify your MONGODB_URI in the backend .env configuration."
        )
    return MongoDB.db
