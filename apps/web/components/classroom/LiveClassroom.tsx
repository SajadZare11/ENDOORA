"use client";

import { LiveKitClassroomShell } from "./LiveKitClassroomShell";

export function LiveClassroom({ sessionId, title }: { sessionId: string; title?: string }) {
  return <LiveKitClassroomShell key={sessionId} sessionId={sessionId} classTitle={title} />;
}
