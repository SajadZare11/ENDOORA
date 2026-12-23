from pathlib import Path
import os
import secrets

ROOT = Path(__file__).resolve().parents[1]


def _set_empty_env(lines: list[str], key: str, value: str, *, required: bool = False) -> None:
    prefix = f"{key}="
    matches = [index for index, line in enumerate(lines) if line.startswith(prefix)]
    if not matches:
        if required:
            raise ValueError(f"Expected one empty {key} field in .env.example")
        return
    if len(matches) != 1 or lines[matches[0]].strip() != prefix:
        if required:
            raise ValueError(f"Expected one empty {key} field in .env.example")
        return
    lines[matches[0]] = f"{prefix}{value}\n"


def initialize(root=ROOT):
    """Create development settings once. PostgreSQL credentials belong to the volume."""
    sample = (root / ".env.example").read_text(encoding="utf-8")
    lines = sample.splitlines(keepends=True)
    _set_empty_env(lines, "ENDOORA_DB_PASSWORD", secrets.token_urlsafe(40), required=True)
    _set_empty_env(lines, "LIVEKIT_URL", "ws://127.0.0.1:7880")
    _set_empty_env(lines, "NEXT_PUBLIC_LIVEKIT_URL", "ws://127.0.0.1:7880")
    _set_empty_env(lines, "LIVEKIT_API_KEY", "LKDEV" + secrets.token_hex(12))
    _set_empty_env(lines, "LIVEKIT_API_SECRET", secrets.token_urlsafe(40))
    _set_empty_env(lines, "LIVEKIT_NODE_IP", "127.0.0.1")
    # Exclusive creation also protects an existing, empty file and symlinks.
    with open(root / ".env", "x", encoding="utf-8",
              opener=lambda name, flags: os.open(name, flags, 0o600)) as file:
        file.writelines(lines)


if __name__ == "__main__":
    try:
        initialize()
    except FileExistsError:
        raise SystemExit("Existing .env left untouched. Keep it with its original database.") from None
    print("Created a private .env with a unique development database password.")
