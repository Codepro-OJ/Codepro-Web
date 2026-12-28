"""Secure environment and secret manager."""
import os

class SecretLoader:
    @staticmethod
    def get_secret(key: str, default: str = None) -> str:
        val = os.environ.get(key)
        if val is not None:
            return val
        # Check docker secret file /run/secrets/{key}
        secret_path = f"/run/secrets/{key.lower()}"
        if os.path.exists(secret_path):
            with open(secret_path, 'r') as f:
                return f.read().strip()
        return default
