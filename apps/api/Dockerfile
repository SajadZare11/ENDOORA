FROM python:3.12-slim-trixie

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_DEFAULT_TIMEOUT=120 \
    ENDOORA_STATIC_ROOT=/app/staticfiles \
    ENDOORA_MEDIA_ROOT=/app/media

WORKDIR /app/apps/api
RUN set -eu; \
    sed -i 's|http://deb.debian.org/|https://deb.debian.org/|g' /etc/apt/sources.list.d/debian.sources; \
    apt-get -o Acquire::Retries=2 update; \
    apt-get -o Acquire::Retries=2 install -y --no-install-recommends curl postgresql-client-17 restic; \
    rm -rf /var/lib/apt/lists/*

COPY apps/api/requirements.txt ./requirements.txt
COPY apps/api/search/requirements-local.txt ./search/requirements-local.txt
ARG ENDOORA_LOCAL_SEARCH=0
RUN --mount=type=cache,target=/root/.cache/pip \
    --mount=type=secret,id=build_ca,target=/run/secrets/build_ca \
    set -eu; \
    if [ -s /run/secrets/build_ca ]; then export PIP_CERT=/run/secrets/build_ca; fi; \
    pip install -r requirements.txt gunicorn==27.0.1 'uvicorn[standard]'; \
    if [ "$ENDOORA_LOCAL_SEARCH" = "1" ]; then pip install -r search/requirements-local.txt; fi

ARG ENDOORA_IELTS_LOCAL=0
COPY apps/api/requirements-ielts-local.txt ./
RUN --mount=type=cache,target=/root/.cache/pip \
    --mount=type=secret,id=build_ca,target=/run/secrets/build_ca \
    set -eu; \
    if [ "$ENDOORA_IELTS_LOCAL" = "1" ]; then \
      if [ -s /run/secrets/build_ca ]; then export PIP_CERT=/run/secrets/build_ca; fi; \
      pip install --index-url https://download.pytorch.org/whl/cpu 'torch>=2.6,<3'; \
      pip install -r requirements.txt -r requirements-ielts-local.txt; \
    fi
COPY apps/speech/phoneme_aligner.py /app/apps/speech/phoneme_aligner.py
COPY data/ /app/data/
COPY apps/api/ ./
RUN set -eu; \
    DJANGO_SETTINGS_MODULE=endoora_api.settings.test python manage.py collectstatic --noinput; \
    chmod -R a+rX /app/apps/api /app/data /app/staticfiles; \
    addgroup --system --gid 1001 django; \
    adduser --system --uid 1001 --ingroup django django; \
    mv /app/staticfiles /app/static-bundle; \
    install -d -o django -g django /app/staticfiles; \
    install -d -o django -g django /app/media /app/vault/backups

USER django
EXPOSE 8000
ENV DJANGO_SETTINGS_MODULE=endoora_api.settings.production \
    WEB_CONCURRENCY=4 \
    GUNICORN_THREADS=4 \
    GUNICORN_MAX_REQUESTS=1000 \
    GUNICORN_MAX_REQUESTS_JITTER=100
CMD ["sh", "-ec", "cp -R /app/static-bundle/. \"$ENDOORA_STATIC_ROOT/\" && exec gunicorn --preload --no-control-socket --worker-class gthread --threads \"${GUNICORN_THREADS:-4}\" --max-requests \"${GUNICORN_MAX_REQUESTS:-1000}\" --max-requests-jitter \"${GUNICORN_MAX_REQUESTS_JITTER:-100}\" --keep-alive 5 --timeout 60 endoora_api.wsgi:application --bind 0.0.0.0:8000"]
