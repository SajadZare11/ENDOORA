import { endooraApi } from "./endoora-api";

export type ClassroomProviderType = "livekit" | "bigbluebutton";

export interface ClassroomProvidersStatus {
  livekit_configured: boolean;
  bbb_configured: boolean;
}

export interface BigBlueButtonJoinResponse {
  provider: "bigbluebutton";
  join_url: string;
  meeting_id: string;
  room_title: string;
  is_teacher: boolean;
  record_enabled: boolean;
  display_name: string;
}

export interface BigBlueButtonRecordingFormat {
  type: string;
  url: string;
  length_minutes: number;
}

export interface BigBlueButtonRecordingItem {
  record_id: string;
  meeting_id: string;
  name: string;
  state: string;
  published: boolean;
  participants: number;
  start_time: string | null;
  end_time: string | null;
  duration_seconds: number;
  playback_formats: BigBlueButtonRecordingFormat[];
  primary_playback_url: string;
}

export interface BigBlueButtonRecordingsResponse {
  configured: boolean;
  recordings: BigBlueButtonRecordingItem[];
  detail?: string;
}

export async function fetchClassroomProvidersStatus(): Promise<ClassroomProvidersStatus> {
  return endooraApi<ClassroomProvidersStatus>("/live-classes/providers/");
}

export async function joinBigBlueButtonRoom(
  sessionId: string,
  options?: { record?: boolean }
): Promise<BigBlueButtonJoinResponse> {
  return endooraApi<BigBlueButtonJoinResponse>("/live-classes/bbb/join/", {
    method: "POST",
    json: {
      session_id: sessionId,
      ...(typeof options?.record === "boolean" ? { record: options.record } : {}),
    },
  });
}

export async function endBigBlueButtonRoom(sessionId: string): Promise<{
  success: boolean;
  meeting_id: string;
  ended_remote: boolean;
}> {
  return endooraApi("/live-classes/bbb/end/", {
    method: "POST",
    json: { session_id: sessionId },
  });
}

export async function fetchBigBlueButtonRecordings(
  sessionId: string
): Promise<BigBlueButtonRecordingsResponse> {
  return endooraApi<BigBlueButtonRecordingsResponse>(
    `/live-classes/${encodeURIComponent(sessionId)}/bbb/recordings/`
  );
}
