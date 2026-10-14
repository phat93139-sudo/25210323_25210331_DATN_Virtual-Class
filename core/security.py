import base64
import hashlib
import hmac
import secrets

ITERATIONS = 600_000


def hash_password(password: str) -> str:
    salt = secrets.token_hex(12)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), ITERATIONS, dklen=32
    )
    return (
        f"pbkdf2_sha256${ITERATIONS}${salt}${base64.b64encode(digest).decode('ascii')}"
    )


def verify_password(password: str, encoded: str) -> bool:
    parts = encoded.split("$")
    if len(parts) != 4 or parts[0] != "pbkdf2_sha256":
        return False
    try:
        rounds = int(parts[1])
        if not 100_000 <= rounds <= 2_000_000:
            return False
        expected = base64.b64decode(parts[3], validate=True)
    except (ValueError, base64.binascii.Error):
        return False
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), parts[2].encode("utf-8"), rounds, dklen=32
    )
    return hmac.compare_digest(digest, expected)
