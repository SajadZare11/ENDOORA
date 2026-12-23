"""Open an explicitly configured private staging host through a verified SSH connection."""
import argparse
import re
import socket
import subprocess
import time

if __package__:
    from . import private_preview as preview
else:
    import private_preview as preview


def connect(alias):
    if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_.-]{0,62}", alias):
        raise ValueError("Supply one saved SSH host alias")
    site = preview.Site(preview.HOME.parent / "EndooraTunnel" / alias, 9443, "Remote staging")
    with socket.socket() as probe:
        try:
            probe.bind(("127.0.0.1", site.port))
        except OSError as exc:
            raise ValueError("Stop local staging before opening the remote site") from exc
    ssh = ["ssh", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes",
           "-o", "ForwardAgent=no", "-o", "ConnectTimeout=15", "-o", "ExitOnForwardFailure=yes"]
    public = subprocess.check_output([*ssh, "-T", alias, "cat",
        ".local/share/EndooraStaging/certs/live/endoora.ir/fullchain.pem"], timeout=30)
    if not re.fullmatch(rb"-----BEGIN CERTIFICATE-----[a-zA-Z0-9+/=\r\n]+-----END CERTIFICATE-----\s*",
                        public):
        raise ValueError("Unexpected certificate response")
    site.cert.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    site.cert.write_bytes(public)
    command = [*ssh, "-N", "-T", "-L", f"127.0.0.1:{site.port}:127.0.0.1:{site.port}", alias]
    with subprocess.Popen(command) as tunnel:
        try:
            for _ in range(60):
                if tunnel.poll() is not None:
                    raise RuntimeError("SSH connection failed")
                try:
                    with socket.create_connection(("127.0.0.1", site.port), timeout=1):
                        break
                except OSError:
                    time.sleep(0.25)
            else:
                raise RuntimeError("The SSH tunnel did not open")
            preview.check_site(site.origin, "closed", str(site.cert))
            preview.open_site(site)
            input("Close the remote browser window first. Press Enter to disconnect. ")
        finally:
            if tunnel.poll() is None:
                tunnel.terminate()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("alias", help="Saved and verified SSH alias for the staging server")
    try:
        connect(parser.parse_args().alias)
    except (OSError, RuntimeError, ValueError, subprocess.SubprocessError) as exc:
        raise SystemExit(f"Cannot open remote staging: {exc}") from None
