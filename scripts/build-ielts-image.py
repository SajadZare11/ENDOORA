"""Package only offline CPU dependencies, model files and current app code."""
import argparse
from pathlib import Path
import shutil
import subprocess
import tarfile


ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("context", type=Path, help="Local staging directory containing api.tar and models.tar")
parser.add_argument("--base", required=True, help="Endoora API runtime with matching Python ABI")
parser.add_argument("--tag", default="endoora-ielts-local:cpu")
parser.add_argument("--reuse-weights", action="store_true")
parser.add_argument("--prepare", action="store_true", help="Download Linux CPU wheels in a disposable container")
args = parser.parse_args()
stage = args.context.resolve()
if stage == ROOT or (stage / ".git").exists():
    parser.error("Use a dedicated staging directory outside the source tree")
stage.mkdir(parents=True, exist_ok=True)
if args.prepare:
    for spec in ("requirements.txt", "requirements-ielts-local.txt"):
        shutil.copyfile(ROOT / "apps/api" / spec, stage / spec)
    subprocess.run([
        "docker", "run", "--rm", "--user", "0:0", "--mount", f"type=bind,source={stage},target=/work",
        "-w", "/work", "-e", "UV_HTTP_TIMEOUT=600", "-e", "UV_CACHE_DIR=/work/uvcache",
        "-e", "UV_LINK_MODE=copy", args.base, "sh", "-ec", """
        python -m pip install --retries 4 --timeout 200 --target /tmp/tools uv==0.14.0
        /tmp/tools/bin/uv pip install --target /tmp/api --only-binary=:all: \
            -r requirements.txt gunicorn==27.0.1 'uvicorn[standard]'
        tar -C /tmp/api -cf /work/api.tar .
        /tmp/tools/bin/uv pip install --target /tmp/models --only-binary=:all: \
            --extra-index-url https://download.pytorch.org/whl/cpu \
            'torch==2.8.0+cpu' numpy==2.3.5 -r requirements-ielts-local.txt
        tar -C /tmp/models -cf /work/models.tar .
        """
    ], check=True)
for file in ("api.tar", "models.tar"):
    if not (stage / file).is_file():
        parser.error(f"Missing dependency archive {file}")

shutil.copyfile(ROOT / "apps/api/Dockerfile.ielts", stage / "Dockerfile")
(stage / ".dockerignore").write_text("*\n!Dockerfile\n!models.tar\n!api.tar\n!project.tar\n!weights.tar\n")

if not args.reuse_weights:
    with tarfile.open(stage / "weights.tar", "w") as archive:
        for folder in ("eval-models", "whisper", "wav2vec2-phoneme"):
            directory = ROOT / ".cache" / folder
            if not directory.is_dir():
                parser.error(f"Missing {directory}")
            for path in sorted(directory.rglob("*")):
                if path.is_file() and (path.name == "main" or path.suffix in {
                        ".json", ".txt", ".bin", ".onnx", ".safetensors"}):
                    archive.add(path.resolve(), str(path.relative_to(ROOT / ".cache")), recursive=False)

with tarfile.open(stage / "project.tar", "w") as archive:
    api = ROOT / "apps/api"
    for folder in sorted(api.iterdir()):
        if folder.is_file() and folder.suffix == ".py":
            archive.add(folder, str(folder.relative_to(ROOT)))
        elif folder.is_dir() and ((folder / "__init__.py").exists() or folder.name in {"community", "pronunciation"}):
            for path in sorted(folder.rglob("*")):
                if path.is_file() and "__pycache__" not in path.parts and path.suffix in {
                        ".py", ".json", ".csv", ".txt", ".html", ".js", ".css", ".svg", ".po", ".mo"}:
                    archive.add(path, str(path.relative_to(ROOT)))
    archive.add(ROOT / "apps/speech/phoneme_aligner.py", "apps/speech/phoneme_aligner.py")
    archive.add(ROOT / "data", "data")

subprocess.run(["docker", "build", "--network=none", "--progress=plain", "--build-arg",
                "API_BASE=" + args.base, "--tag", args.tag, str(stage)], check=True)
