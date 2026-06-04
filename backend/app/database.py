import certifi
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import get_settings

_client: AsyncIOMotorClient | None = None
_db = None


def _motor_client_kwargs(mongo_url: str) -> dict:
    """Atlas / mongodb+srv need TLS; container images often lack a full OS CA bundle."""
    url = mongo_url.lower()
    if url.startswith("mongodb+srv://") or "tls=true" in url or "ssl=true" in url:
        return {"tlsCAFile": certifi.where()}
    return {}


async def connect_db():
    """Connect to MongoDB on app startup."""
    global _client, _db
    settings = get_settings()
    _client = AsyncIOMotorClient(
        settings.mongo_url,
        **_motor_client_kwargs(settings.mongo_url),
    )
    _db = _client[settings.mongo_db_name]

    # Create indexes
    await _db.users.create_index("email", unique=True)
    await _db.conversations.create_index("user_id")
    await _db.conversations.create_index("updated_at")


async def disconnect_db():
    """Disconnect from MongoDB on app shutdown."""
    global _client, _db
    if _client:
        _client.close()
        _client = None
        _db = None


def get_db():
    """Get the database instance."""
    if _db is None:
        raise RuntimeError("Database not connected. Call connect_db() first.")
    return _db
