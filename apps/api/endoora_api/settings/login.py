"""Password login runs in its own Gunicorn pool, using the same session store."""
from .production import *  # noqa: F403

ROOT_URLCONF = "endoora_api.login_urls"
