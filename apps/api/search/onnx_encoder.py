"""
Local mean-pooled, L2-normalized embeddings for multilingual ONNX retrieval models
(supports `Xenova/multilingual-e5-small` with query/passage prefixes and legacy MiniLM).
100% offline, Net Melli compliant, thread-safe with bounded document vector cache.
"""

from __future__ import annotations

import collections
import json
import threading
from pathlib import Path
from typing import Sequence

import numpy as np


class MiniLMEncoder:
    def __init__(self, directory: str | Path, max_cache_entries: int = 2048):
        import onnxruntime as ort
        from tokenizers import Tokenizer

        root = Path(directory).resolve(strict=True)
        self.root = root
        self.tokenizer = Tokenizer.from_file(str(root / "tokenizer.json"))
        self.tokenizer.enable_truncation(max_length=128)

        pad_token = "<pad>"
        pad_id = self.tokenizer.token_to_id(pad_token)
        if pad_id is None:
            pad_token = "[PAD]"
            pad_id = self.tokenizer.token_to_id(pad_token)
        if pad_id is None:
            pad_id = 0
        self.tokenizer.enable_padding(pad_id=int(pad_id), pad_token=pad_token)

        self.query_prefix = ""
        self.passage_prefix = ""
        self.model_repo = root.name
        meta_path = root / "search_meta.json"
        if meta_path.exists():
            try:
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
                self.query_prefix = str(meta.get("query_prefix") or "")
                self.passage_prefix = str(meta.get("passage_prefix") or "")
                self.model_repo = str(meta.get("repo") or root.name)
            except Exception:
                pass

        onnx_path = root / "onnx" / "model_quantized.onnx"
        if not onnx_path.exists():
            onnx_path = root / "onnx" / "model.onnx"
        if not onnx_path.exists():
            onnx_path = root / "model_quantized.onnx"

        options = ort.SessionOptions()
        options.intra_op_num_threads = 2
        options.inter_op_num_threads = 1
        options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        self.session = ort.InferenceSession(
            str(onnx_path),
            options,
            providers=["CPUExecutionProvider"],
        )
        self._input_names = {arg.name for arg in self.session.get_inputs()}
        self._lock = threading.Lock()
        self._doc_cache: collections.OrderedDict[str, np.ndarray] = collections.OrderedDict()
        self._max_cache_entries = max_cache_entries

    def encode(self, texts: Sequence[str]) -> np.ndarray:
        if not texts:
            return np.zeros((0, 384), dtype=np.float32)

        batches: list[np.ndarray] = []
        with self._lock:
            for offset in range(0, len(texts), 16):
                chunk = list(texts[offset : offset + 16])
                encoded = self.tokenizer.encode_batch(chunk)
                all_inputs = {
                    "input_ids": np.asarray([x.ids for x in encoded], dtype=np.int64),
                    "attention_mask": np.asarray([x.attention_mask for x in encoded], dtype=np.int64),
                    "token_type_ids": np.asarray([x.type_ids for x in encoded], dtype=np.int64),
                }
                selected = {k: v for k, v in all_inputs.items() if k in self._input_names}
                hidden = self.session.run(["last_hidden_state"], selected)[0]
                mask = all_inputs["attention_mask"][:, :, None].astype(np.float32)
                pooled = (hidden * mask).sum(1) / np.maximum(mask.sum(1), 1.0)
                norms = np.maximum(np.linalg.norm(pooled, axis=1, keepdims=True), 1e-12)
                batches.append((pooled / norms).astype(np.float32))
        return np.concatenate(batches, axis=0)

    def encode_query(self, query: str) -> np.ndarray:
        prefixed = f"{self.query_prefix}{query[:240]}" if self.query_prefix else query[:240]
        return self.encode([prefixed])[0]

    def encode_passages_cached(self, keyed_texts: Sequence[tuple[str, str]]) -> np.ndarray:
        """
        Encode document passages using an LRU vector cache keyed by `(doc_id:updated_at)`.
        Unseen documents are batch-encoded in one ONNX pass and stored for <2ms reuse.
        """
        if not keyed_texts:
            return np.zeros((0, 384), dtype=np.float32)

        results: list[np.ndarray | None] = [None] * len(keyed_texts)
        missing_indices: list[int] = []
        missing_keys: list[str] = []
        missing_texts: list[str] = []

        with self._lock:
            for idx, (cache_key, text) in enumerate(keyed_texts):
                vec = self._doc_cache.get(cache_key)
                if vec is not None:
                    self._doc_cache.move_to_end(cache_key)
                    results[idx] = vec
                else:
                    missing_indices.append(idx)
                    missing_keys.append(cache_key)
                    prefixed = f"{self.passage_prefix}{text[:600]}" if self.passage_prefix else text[:600]
                    missing_texts.append(prefixed)

        if missing_texts:
            new_vecs = self.encode(missing_texts)
            with self._lock:
                for idx, cache_key, vec in zip(missing_indices, missing_keys, new_vecs):
                    results[idx] = vec
                    self._doc_cache[cache_key] = vec
                    self._doc_cache.move_to_end(cache_key)
                    while len(self._doc_cache) > self._max_cache_entries:
                        self._doc_cache.popitem(last=False)

        return np.stack([v for v in results if v is not None], axis=0)
