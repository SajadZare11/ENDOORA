"""Convert the pinned MobileBERT MNLI classifier to int8 ONNX. No online inference."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

import torch
from onnxruntime.quantization import QuantType, quantize_dynamic
from transformers import MobileBertConfig, MobileBertForSequenceClassification

ROOT = Path(__file__).resolve().parents[1]
# https://huggingface.co/Alireza1044/mobilebert_mnli/tree/17d50a149c9e472c9ae6e79005ef0ea0f81c8f7e
SOURCE = ROOT / ".cache/writing-mnli"
DEST = ROOT / "apps/web/public/models/writing"


class Inference(torch.nn.Module):
    def __init__(self):
        super().__init__()
        config = MobileBertConfig.from_json_file(SOURCE / "config.json")
        assert list(config.id2label.values()) == ["entailment", "neutral", "contradiction"]
        self.classifier = MobileBertForSequenceClassification(config)
        weights = torch.load(WEIGHTS, map_location="cpu", weights_only=True)
        weights.pop("mobilebert.embeddings.position_ids", None)
        self.classifier.load_state_dict(weights)

    def forward(self, ids, mask, segments):
        return self.classifier(input_ids=ids, attention_mask=mask, token_type_ids=segments).logits.softmax(-1)


if __name__ == "__main__":
    WEIGHTS = SOURCE / "verified.bin"
    if not WEIGHTS.exists():
        WEIGHTS = SOURCE / "pytorch_model.bin"
    for name, digest in {
        "config.json": "ee3b93d96bb33011d66611556747fa66f3dcdd2f2e4762e04a4b39c5a7b34f08",
        WEIGHTS.name: "a6d77f9bd02cb339183cbecd0605b3c27a5dbc136237c60a84900bff7c132204",
    }.items():
        if sha256((SOURCE / name).read_bytes()).hexdigest() != digest:
            raise ValueError(f"Unexpected {name} checksum")
    assert (SOURCE / "vocab.txt").read_bytes() == (DEST / "vocab.txt").read_bytes()
    with TemporaryDirectory() as tmp, torch.no_grad():
        model = str(Path(tmp) / "mnli.onnx")
        inputs = ["input_ids", "attention_mask", "token_type_ids"]
        torch.onnx.export(
            Inference().eval(), (torch.ones(2, 20, dtype=torch.long),) * 3, model,
            input_names=inputs, output_names=["probabilities"], dynamo=False, opset_version=17,
            dynamic_axes={**{k: {0: "batch", 1: "tokens"} for k in inputs}, "probabilities": {0: "batch"}},
        )
        quantize_dynamic(model, str(DEST / "mnli-v1.onnx"), weight_type=QuantType.QInt8, per_channel=True)
