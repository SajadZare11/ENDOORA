import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

console.log("🧪 Starting LiveKit Dispatcher & Media/S3/DRM Studio End-to-End Integrity Checks...\n");

const REQUIRED_FILES = [
  "apps/api/live_classes/livekit_admin_service.py",
  "apps/api/live_classes/test_livekit_dispatcher.py",
  "apps/api/admin_dashboard/views_livekit_dispatcher.py",
  "apps/api/admin_dashboard/media_drm_service.py",
  "apps/api/admin_dashboard/views_media_drm.py",
  "apps/api/admin_dashboard/test_media_drm.py",
  "apps/api/admin_dashboard/migrations/0004_mediadrmpolicy_mediasyncjob.py",
  "apps/web/lib/media-drm-client.ts",
  "apps/web/lib/media-drm-server.ts",
  "apps/web/components/media/DynamicLearnerWatermark.tsx",
  "apps/web/components/admin/live-classroom-dispatcher.module.css",
  "apps/web/components/admin/LiveClassroomDispatcherConsole.tsx",
  "apps/web/components/admin/media-drm-studio.module.css",
  "apps/web/components/admin/MediaDrmStudioConsole.tsx",
];

for (const rel of REQUIRED_FILES) {
  const full = path.resolve(process.cwd(), rel);
  assert.ok(fs.existsSync(full), `Missing required file: ${rel}`);
  console.log(`✅ File exists: ${rel}`);
}

// 1. Verify MasterAdminConsole & AdminHelpModal wiring
const masterAdmin = fs.readFileSync(
  path.resolve(process.cwd(), "apps/web/components/admin/MasterAdminConsole.tsx"),
  "utf-8"
);
assert.ok(masterAdmin.includes("LiveClassroomDispatcherConsole"), "MasterAdminConsole missing LiveClassroomDispatcherConsole");
assert.ok(masterAdmin.includes("MediaDrmStudioConsole"), "MasterAdminConsole missing MediaDrmStudioConsole");
assert.ok(masterAdmin.includes('"live-dispatcher"'), "MasterAdminConsole missing live-dispatcher tab");
assert.ok(masterAdmin.includes('"media-drm"'), "MasterAdminConsole missing media-drm tab");

const helpModal = fs.readFileSync(
  path.resolve(process.cwd(), "apps/web/components/admin/AdminHelpModal.tsx"),
  "utf-8"
);
assert.ok(helpModal.includes('"live-dispatcher"'), "AdminHelpModal missing live-dispatcher guide");
assert.ok(helpModal.includes('"media-drm"'), "AdminHelpModal missing media-drm guide");
console.log("✅ MasterAdminConsole & AdminHelpModal wiring verified.");

// 2. Verify runtime integration (VideoLessonPlayer, BookReader, /api/videos/stream, Classroom Supervisor)
const videoPlayer = fs.readFileSync(
  path.resolve(process.cwd(), "apps/web/components/video-learning/VideoLessonPlayer.tsx"),
  "utf-8"
);
assert.ok(videoPlayer.includes("DynamicLearnerWatermark"), "VideoLessonPlayer missing DynamicLearnerWatermark");
assert.ok(videoPlayer.includes("nodownload"), "VideoLessonPlayer missing nodownload guard");
assert.ok(videoPlayer.includes("disablePictureInPicture"), "VideoLessonPlayer missing PiP guard");

const bookReader = fs.readFileSync(
  path.resolve(process.cwd(), "apps/web/app/books/[id]/BookReader.tsx"),
  "utf-8"
);
assert.ok(bookReader.includes("DynamicLearnerWatermark"), "BookReader missing DynamicLearnerWatermark");

const streamRoute = fs.readFileSync(
  path.resolve(process.cwd(), "apps/web/app/api/videos/stream/route.ts"),
  "utf-8"
);
assert.ok(streamRoute.includes("enforceVideoStreamDrm"), "/api/videos/stream missing enforceVideoStreamDrm");

const classroomShell = fs.readFileSync(
  path.resolve(process.cwd(), "apps/web/components/classroom/LiveKitClassroomShell.tsx"),
  "utf-8"
);
assert.ok(classroomShell.includes("supervisor-token"), "LiveKitClassroomShell missing supervisor-token flow");
assert.ok(classroomShell.includes("Silent Observer"), "LiveKitClassroomShell missing Silent Observer banner");
console.log("✅ Runtime integrations (VideoLessonPlayer, BookReader, /api/videos/stream, LiveKitClassroomShell) verified.");

// 3. Dynamic unit tests on media-drm-server.ts (HMAC signing + Referer check)
const drmServer = await import("../apps/web/lib/media-drm-server.ts");

const testSecret = "unit-test-drm-secret-999";
const futureExp = Math.floor(Date.now() / 1000) + 600;
const canonical = `speakout|a1|demo.mp4|usr-42|${futureExp}`;
const validSig = crypto.createHmac("sha256", testSecret).update(canonical, "utf8").digest("hex");

const goodRes = drmServer.verifyStreamHmacSignature({
  series: "speakout",
  level: "a1",
  file: "demo.mp4",
  uid: "usr-42",
  exp: futureExp,
  sig: validSig,
  secret: testSecret,
});
assert.strictEqual(goodRes.ok, true, "Valid HMAC stream signature should pass");

const badRes = drmServer.verifyStreamHmacSignature({
  series: "speakout",
  level: "a1",
  file: "other.mp4",
  uid: "usr-42",
  exp: futureExp,
  sig: validSig,
  secret: testSecret,
});
assert.strictEqual(badRes.ok, false, "Tampered file HMAC signature must fail");

const expiredRes = drmServer.verifyStreamHmacSignature({
  series: "speakout",
  level: "a1",
  file: "demo.mp4",
  uid: "usr-42",
  exp: Math.floor(Date.now() / 1000) - 5,
  sig: validSig,
  secret: testSecret,
});
assert.strictEqual(expiredRes.ok, false, "Expired stream signature must fail");

assert.strictEqual(
  drmServer.isRefererAllowed("https://endoora.ir/learn/video/a1/v1", ["endoora.ir", "localhost"]),
  true,
  "Allowed referer should pass"
);
assert.strictEqual(
  drmServer.isRefererAllowed("https://evil-pirate.example/embed", ["endoora.ir", "localhost"]),
  false,
  "Disallowed hotlink referer must be blocked"
);
console.log("✅ HMAC-SHA256 stream verification & anti-hotlink Referer checks verified.\n");
console.log("🎉 ALL LIVEKIT DISPATCHER & MEDIA/DRM STUDIO CHECKS PASSED SUCCESSFULLY!");
