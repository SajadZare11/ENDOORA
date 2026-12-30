import test from "node:test";
import assert from "node:assert/strict";
import { WhisperSpeechRecognition } from "../apps/web/lib/speech-recognition.ts";

test("a second stop while Whisper is transcribing cannot discard the recorded answer", async t => {
  const events = [];
  const stream = { getTracks: () => [{ stop: () => events.push("released") }] };
  const globals = {
    window: {},
    navigator: { mediaDevices: { getUserMedia: async () => stream } },
    MediaRecorder: class {
      state = "inactive";
      start() { this.state = "recording"; }
      stop() {
        this.state = "inactive";
        this.ondataavailable({ data: new Blob([new Uint8Array(512)]) });
        queueMicrotask(() => this.onstop());
      }
    },
    fetch: () => response.promise,
  };
  const response = Promise.withResolvers();
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  const recognition = new WhisperSpeechRecognition();
  recognition.onaudioend = () => events.push("processing");
  recognition.onresult = e => events.push(e.results[0][0].transcript);
  recognition.onend = () => events.push("end");
  recognition.start();
  await Promise.resolve();
  recognition.stop();
  recognition.stop();
  await Promise.resolve();
  recognition.stop();
  assert.deepEqual(events, ["released", "processing"]);
  response.resolve(Response.json({ text: "What is the girl's name?" }));
  const transcript = await recognition.waitForResult();
  assert.equal(transcript, "What is the girl's name?");
  assert.deepEqual(events, ["released", "processing", transcript, "end"]);
});
