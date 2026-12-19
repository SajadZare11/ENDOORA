# PostgreSQL backup and recovery

The production maintenance worker takes a full PostgreSQL custom-format dump on its first maintenance cycle and then every 24 hours while running. After an error it tries again on the next hourly cycle. The worker stores the dump as `/database.dump` in an encrypted restic repository. A successful scheduled run reads the entire file back from that repository and records its SHA-256 digest, byte count and repository snapshot ID in `DatabaseBackupSnapshot`. A separate restore drill establishes whether another PostgreSQL server can use the archive.

The [worker health and launch review](FIRST_72_HOURS.md) describes the cycle receipt and checks after the switch.

## Configure staging and production

1. Provision a separate off-host repository for each environment. Use the storage provider's retention and deletion protection appropriate to the recovery window. Confirm the recovery operator can still access the repository if the application host is lost.
2. Initialize the new repository once from a trusted administration host using `restic init`. Supply `RESTIC_REPOSITORY` and an independently stored encryption password via `RESTIC_PASSWORD_FILE` or the secret manager. For S3-compatible storage, an endpoint takes the form `s3:https://storage.example/bucket/endoora-staging`. Grant the worker only the credentials required for its repository prefix.
3. Inject the repository and credentials into the Compose worker. If using a password file, mount it read-only at the path specified **inside** that container. S3 credentials can use the worker's identity or the AWS variables in the Compose template. Keep recovery access and the encryption password available independently of this deployment.
4. After staging migrations, run the following command and save its repository ID and SHA-256 in the release evidence. Supply the same Compose project and environment file used for staging. The one-shot command runs the other scheduled maintenance jobs too.

```sh
docker compose -f infra/docker-compose.prod.yml run --rm -T worker python manage.py run_maintenance_worker --once
```

A missing repository, failed dump or failed read-back makes the one-shot run exit unsuccessfully. Inspect the worker logs and the failed snapshot record. When only a database backup is needed, run `python manage.py run_database_backup --type=full --verify` in the configured worker. The full database includes application tables, migrations and sequences. User media, database roles, deployment secrets and point-in-time recovery need their own recovery arrangements.

Before a planned restore, preserve the [independent access register](CUTOVER_CHECKS.md) for the verified archive and check for later changes. The restored database alone cannot reconstruct intervening closures and seat withdrawals.

## Restore a particular snapshot

Run these commands from an independent recovery host with Bash, restic, PostgreSQL 17 client tools, repository read access and the recovery password. Set `PGHOST`, `PGPORT` and `PGUSER` to an isolated recovery server. Set `SNAPSHOT_ID` to the restic ID printed after `restic:` and `EXPECTED_SHA256` to the digest from the successful worker run. If the application database is unavailable, `restic snapshots --tag endoora-database` lists the repository IDs. Keep digest receipts with the release evidence for that case.

```bash
set -euo pipefail
: "${PGHOST:?set the isolated recovery host}" "${PGUSER:?set the recovery user}"
: "${SNAPSHOT_ID:?set the repository snapshot ID}" "${EXPECTED_SHA256:?set the recorded checksum}"
actual=$(restic --no-cache dump "$SNAPSHOT_ID" /database.dump | sha256sum)
[[ "${actual%% *}" == "$EXPECTED_SHA256" ]]
drill_db="endoora_restore_$(date -u +%Y%m%d%H%M%S)"
createdb --template=template0 "$drill_db"
restic --no-cache dump "$SNAPSHOT_ID" /database.dump | \
  pg_restore --exit-on-error --no-owner --no-acl --dbname="$drill_db"
psql -X --set=ON_ERROR_STOP=1 --dbname="$drill_db" \
  -c 'SELECT count(*) FROM django_migrations' \
  -c 'SELECT count(*) FROM accounts_user'
```

Record the source recovery point, repository ID, elapsed restore time, restored migration count, and a known business record checked against staging. Treat the staging drill as passed only when the comparison succeeds from the off-host copy. Dispose of the isolated target under the environment's data-handling rules. A daily full snapshot alone leaves up to a day of changes between successful backups. Measure the actual recovery window before adopting a tighter objective.

The release-stack CI rehearsal uses disposable local repository storage and restores a marker row into a freshly created database. For the existing operator-assisted local dump drill, see [the PostgreSQL verification script](../../scripts/verify-postgres-backup.sh). The repository format and child-process failure behavior are described in [the restic backup documentation](https://restic.readthedocs.io/en/v0.18.0/040_backup.html).
