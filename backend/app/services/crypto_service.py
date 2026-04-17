"""
Simple symmetric encryption for storing sensitive user data (e.g. Figma tokens).
Uses Fernet with a key derived from the JWT secret.
"""

import base64
import hashlib
from cryptography.fernet import Fernet
from app.config import get_settings


def _get_fernet() -> Fernet:
    """Derive a Fernet key from the JWT secret."""
    settings = get_settings()
    # SHA-256 hash to get 32 bytes, then base64-encode for Fernet
    key_bytes = hashlib.sha256(settings.jwt_secret.encode()).digest()
    key = base64.urlsafe_b64encode(key_bytes)
    return Fernet(key)


def encrypt_value(plaintext: str) -> str:
    """Encrypt a string and return a base64-encoded ciphertext."""
    f = _get_fernet()
    return f.encrypt(plaintext.encode()).decode()


def decrypt_value(ciphertext: str) -> str:
    """Decrypt a base64-encoded ciphertext back to plaintext."""
    f = _get_fernet()
    return f.decrypt(ciphertext.encode()).decode()
