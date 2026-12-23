import * as ort from "/wasm/ort/ort.min.mjs";
import { createEncoder, createNli, inferRelations, selectPairs } from "./writing-encoder.mjs";

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = "/wasm/ort/";
// Only versioned public weights use the HTTP cache. Drafts never enter fetch().
async function openModel(name) {
  const response = await fetch("/models/writing/" + name + "-v1.onnx", { cache: "force-cache" });
  if (!response.ok) throw new Error("Missing writing model");
  return ort.InferenceSession.create(new Uint8Array(await response.arrayBuffer()), { executionProviders: ["wasm"] });
}
async function load() {
  const [session, vocabulary] = await Promise.all([
    openModel("minilm"),
    fetch("/models/writing/vocab.txt").then(response => {
      if (!response.ok) throw new Error("Missing writing vocabulary");
      return response.text();
    }),
  ]);
  return { encode: createEncoder(ort, session, vocabulary), vocabulary };
}

let ready;
let classifier;
self.onmessage = async ({ data }) => {
  let vectors;
  try {
    ready ??= load();
    const { encode, vocabulary } = await ready;
    vectors = await encode(data);
    const lines = data.slice(3);
    const pairs = selectPairs(lines, vectors.slice(3));
    if (!pairs.length) {
      self.postMessage({ vectors });
      return;
    }
    // Keep the first pass usable on slow connections and low-memory devices.
    self.postMessage({ vectors, pending: true });
    classifier ??= openModel("mnli")
      .then(session => createNli(ort, session, vocabulary));
    const relations = await inferRelations(lines, pairs, await classifier);
    self.postMessage({ vectors, relations });
  } catch {
    // Keep the encoder warm if only the optional second pass failed.
    classifier = undefined;
    self.postMessage(vectors ? { vectors, partial: true } : null);
  }
};
