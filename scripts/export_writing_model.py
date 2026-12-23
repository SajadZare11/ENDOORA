"""Export the cached Apache-2.0 all-MiniLM-L6-v2 for offline writing review."""
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

import torch
from onnxruntime.quantization import QuantType, quantize_dynamic
from transformers import AutoModel

REVISION = "1110a243fdf4706b3f48f1d95db1a4f5529b4d41"
SOURCE = Path.home() / ".cache/huggingface/hub/models--sentence-transformers--all-MiniLM-L6-v2/snapshots" / REVISION
DEST = Path(__file__).resolve().parents[1] / "apps/web/public/models/writing"


class SentenceEncoder(torch.nn.Module):
    def __init__(self):
        super().__init__()
        self.encoder = AutoModel.from_pretrained(SOURCE, local_files_only=True, attn_implementation="eager")

    def forward(self, input_ids, attention_mask):
        hidden = self.encoder(input_ids=input_ids, attention_mask=attention_mask)[0]
        pooled = (hidden * attention_mask.unsqueeze(-1)).sum(1) / attention_mask.sum(1, keepdim=True)
        return torch.nn.functional.normalize(pooled, dim=1)


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp:
        model = str(Path(tmp) / "encoder.onnx")
        inputs = ["input_ids", "attention_mask"]
        with torch.no_grad():
            torch.onnx.export(
                SentenceEncoder().eval(), (torch.ones(2, 12, dtype=torch.long),) * 2,
                model, input_names=inputs, output_names=["embedding"], dynamo=False, opset_version=17,
                dynamic_axes={**{name: {0: "batch", 1: "tokens"} for name in inputs}, "embedding": {0: "batch"}},
            )
        quantize_dynamic(model, str(DEST / "minilm-v1.onnx"), weight_type=QuantType.QInt8, per_channel=True)
    shutil.copyfile(SOURCE / "vocab.txt", DEST / "vocab.txt")
