#!/bin/sh
# Idempotent PostgreSQL 17 primary initialization for streaming replication.
set -eu

REPL_USER="${ENDOORA_DB_REPL_USER:-replicator}"
REPL_PASSWORD="${ENDOORA_DB_REPL_PASSWORD:-${POSTGRES_PASSWORD}}"

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
DO \$\$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${REPL_USER}') THEN
        EXECUTE format('CREATE ROLE %I WITH REPLICATION LOGIN PASSWORD %L', '${REPL_USER}', '${REPL_PASSWORD}');
    END IF;
END
\$\$;
EOSQL

if ! grep -q "host replication ${REPL_USER}" "${PGDATA}/pg_hba.conf"; then
    echo "host replication ${REPL_USER} 10.0.0.0/8 scram-sha-256" >> "${PGDATA}/pg_hba.conf"
    echo "host replication ${REPL_USER} 172.16.0.0/12 scram-sha-256" >> "${PGDATA}/pg_hba.conf"
    echo "host replication ${REPL_USER} 192.168.0.0/16 scram-sha-256" >> "${PGDATA}/pg_hba.conf"
fi
