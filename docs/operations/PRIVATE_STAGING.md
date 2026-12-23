# Endoora private staging

This kit runs a separate, closed copy of the tested website. No hosting account, public domain or cloud subscription is needed for local use. The kit contains private application images. Keep the entire folder out of public file sharing and Git.

## On this PC

Use **Open staging.cmd** with Docker Desktop running. The launcher checks the saved site and opens a separate Chrome or Edge profile at https://127.0.0.1:9443. **Stop staging.cmd** stops just this site and preserves its data. Your normal preview stays on 8443. Separate profiles matter because browser cookies can be shared between ports. Do not accept a browser certificate warning.

If the local kit has already been initialized, use `up` or `open`. Never replace the staging state file to fix a startup error. The staging database, uploads and encrypted backups use separate Docker volumes. On Windows the server settings and private key are in the EndooraStaging folder under LOCALAPPDATA. Keep that folder private. It is outside this kit.

## Commands from the kit folder

Use Python 3.10 or later, Docker Engine 28 or later with a local Linux x86-64 engine, a recent Compose plugin supporting service health checks and OpenSSL on the host. Python uses the standard library only. Do not use a remote Docker context. A dedicated machine with at least two cores, 4 GB of memory and 40 GB of disk is a starting estimate for small private tests. Measure the workload before choosing launch capacity.

```text
python scripts/private_staging.py verify
python scripts/private_staging.py init
python scripts/private_staging.py check
python scripts/private_staging.py checkpoint
python scripts/private_staging.py stop
python scripts/private_staging.py up
```

Run **init only once on an empty staging installation**. It loads the archive and generates new credentials on that machine. Use check after startup. It verifies the network, published ports, image IDs, worker, migrations, six HTTPS responses and scheduled database backup. Checkpoint creates a new encrypted database backup and restores it to a temporary offline PostgreSQL instance to compare table names and migration history. It does not include uploaded files or browser notes. Stop preserves volumes. Keep a separate recovery copy before deleting a machine. Never run a volume purge.

## Later, when a server is approved

1. Use a dedicated Linux machine with the prerequisites above. Restrict inbound access to SSH from the operator’s trusted address. Keep the website port, database, Redis and Docker API closed to the Internet. Verify the SSH host fingerprint through the provider console before saving a connection alias.
2. Transfer only the staging kit over the verified connection. Do not copy your checkout, local environment files, PC settings, certificate keys or Docker volumes. Compare the transferred archive’s SHA-256 with the copy recorded on the PC before running any code. The internal checksums detect corruption. They do not authenticate a package from an unknown sender.
3. From the kit folder on the server, use `python3` for the commands above. Verify, initialize, check and run a checkpoint. Run all commands as the same dedicated account. Keep the server-side state folder under ~/.local/share/EndooraStaging protected. Set no public DNS records for this exercise.
4. On the PC, stop local staging first to free port 9443. With the verified SSH alias saved and key-based access configured for the same Linux account, run this command from the kit folder on the PC. Replace the example alias with the actual saved alias.

```text
python scripts/connect_private_staging.py endoora-stage
```

The client requires an already trusted SSH host, reads only the server’s public staging certificate and forwards 127.0.0.1:9443 to the same address on the server. It checks HTTPS and closed registration before opening an isolated browser profile. Close that window before pressing Enter to end the tunnel. The remote connection requires a real server and has not been tested over the Internet. A hosted server can continue billing after the tunnel closes.

## Launch decision

Keep registration, community posts and paid features closed. The kit includes no approved production policies, payment credentials or mail delivery. Test with synthetic data. Before launch, verify access from outside the host, browser and phone behavior, expected load and response limits, real operator alerts, recovery on independent storage and the signed release decision. Do not start a live 72-hour review clock based on a local rehearsal.
