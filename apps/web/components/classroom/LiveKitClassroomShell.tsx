'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  VideoTrack,
  isTrackReference,
  useDataChannel,
  useLocalParticipant,
  useParticipants,
  useTracks,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Track } from 'livekit-client';
import { endooraApi, EndooraApiError } from '@/lib/endoora-api';
import { InteractiveEducationalWhiteboard } from './InteractiveEducationalWhiteboard';
import { InClassQuizPodium, type ActiveQuizState } from './InClassQuizPodium';
import { StudentQuizOverlay } from './StudentQuizOverlay';
import { ClassroomAttendeesPanel, type ParticipantInfo } from './ClassroomAttendeesPanel';
import { ClassroomChatPanel, type ChatMessage } from './ClassroomChatPanel';
import { SessionRecapModal, type AttendanceRow, type AiRecapData } from './SessionRecapModal';

interface LiveKitClassroomShellProps {
  sessionId: string;
  initialRole?: 'teacher' | 'student';
  supervisorMode?: 'silent' | 'takeover' | null;
  classTitle?: string;
  teacherName?: string;
}

interface RoomCredentials {
  token: string;
  server_url: string;
  room_name?: string;
  identity: string;
  display_name?: string;
  is_teacher: boolean;
  mode?: 'silent' | 'takeover';
  hidden?: boolean;
}

type ClassroomSignalPayload =
  | { type: 'whiteboard'; data: unknown }
  | { type: 'chat'; message: ChatMessage }
  | { type: 'chat_lock'; locked: boolean }
  | { type: 'hand_raise'; identity: string; raised: boolean }
  | { type: 'mic_grant'; targetIdentity: string }
  | { type: 'mic_mute'; targetIdentity: string }
  | { type: 'quiz_launched'; quiz: ActiveQuizState }
  | { type: 'quiz_published'; quiz: ActiveQuizState };

function parseParticipantMeta(metadata?: string): { role?: string; email?: string; name?: string } {
  if (!metadata) return {};
  try {
    const parsed = JSON.parse(metadata);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function LiveKitClassroomShell(props: LiveKitClassroomShellProps) {
  const [attempt, setAttempt] = useState(0);
  return <RoomConnection {...props} key={`${props.sessionId}:${attempt}`} retry={() => setAttempt(n => n + 1)} />;
}

function RoomConnection({
  sessionId,
  classTitle,
  supervisorMode = null,
  retry,
}: LiveKitClassroomShellProps & { retry: () => void }) {
  const router = useRouter();
  const [credentials, setCredentials] = useState<RoomCredentials | null>(null);
  const [connecting, setConnecting] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [disconnectedNotice, setDisconnectedNotice] = useState<string>('');
  const [activeSupervisorMode, setActiveSupervisorMode] = useState<'silent' | 'takeover' | null>(supervisorMode);

  const requestCredentials = useCallback(
    async (modeOverride: 'silent' | 'takeover' | null, pin?: string, signal?: AbortSignal) => {
      if (modeOverride) {
        const res = await endooraApi<{ success: boolean; data: RoomCredentials }>(
          `/admin/live-dispatcher/rooms/${encodeURIComponent(sessionId)}/supervisor-token/`,
          {
            method: 'POST',
            json: {
              mode: modeOverride,
              ...(pin ? { pin } : {}),
              reason: modeOverride === 'takeover' ? 'In-room supervisor escalation' : 'Silent supervisor observation',
            },
            signal,
          }
        );
        return res.data;
      }
      return endooraApi<RoomCredentials>('/live-classes/token/', {
        method: 'POST',
        json: { session_id: sessionId },
        signal,
      });
    },
    [sessionId]
  );

  const handleConnectError = useCallback((error: unknown, modeOverride: 'silent' | 'takeover' | null) => {
    if (error instanceof EndooraApiError && [401, 403, 404].includes(error.status)) {
      setErrorMessage(
        modeOverride
          ? 'دسترسی ناظر ارشد یا پین امنیتی معتبر برای ورود نظارتی الزامی است.'
          : 'برای ورود، با حساب عضو همین کلاس وارد شوید.'
      );
    } else if (error instanceof EndooraApiError && error.status === 503) {
      setErrorMessage('سرویس کلاس زنده در سرور پیکربندی نشده است.');
    } else {
      setErrorMessage('ارتباط با سرویس کلاس برقرار نشد. لطفاً دوباره تلاش کنید.');
    }
  }, []);

  const connectWithMode = useCallback(
    async (modeOverride: 'silent' | 'takeover' | null, pin?: string, signal?: AbortSignal) => {
      setConnecting(true);
      setErrorMessage('');
      try {
        const room = await requestCredentials(modeOverride, pin, signal);
        if (!signal?.aborted) {
          setCredentials(room);
          if (modeOverride) setActiveSupervisorMode(modeOverride);
        }
      } catch (error) {
        if (signal?.aborted) return;
        handleConnectError(error, modeOverride);
      } finally {
        if (!signal?.aborted) setConnecting(false);
      }
    },
    [requestCredentials, handleConnectError]
  );

  useEffect(() => {
    const controller = new AbortController();
    requestCredentials(supervisorMode, undefined, controller.signal)
      .then((room) => {
        if (controller.signal.aborted) return;
        setErrorMessage('');
        setCredentials(room);
        if (supervisorMode) setActiveSupervisorMode(supervisorMode);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        handleConnectError(error, supervisorMode);
      })
      .finally(() => {
        if (!controller.signal.aborted) setConnecting(false);
      });
    return () => controller.abort();
  }, [requestCredentials, handleConnectError, supervisorMode]);

  const handleEscalateToTakeover = async () => {
    const pin = window.prompt('برای تبدیل حالت ناظر نامرئی به مداخله مستقیم (صدا و تصویر)، پین امنیتی مدیر ارشد را وارد کنید:');
    if (!pin) return;
    await connectWithMode('takeover', pin);
  };

  if (connecting) {
    return (
      <main
        dir="rtl"
        style={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: '#090d16',
          color: '#f8fafc',
          padding: '24px',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: '28rem' }}>
          <h1 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{classTitle || 'کلاس آنلاین اندورا'}</h1>
          <p style={{ color: '#94a3b8' }}>در حال دریافت مجوز امن و اتصال به کلاس زنده…</p>
        </div>
      </main>
    );
  }

  if (!credentials) {
    return (
      <main
        dir="rtl"
        style={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: '#090d16',
          color: '#f8fafc',
          padding: '24px',
        }}
      >
        <div
          style={{
            maxWidth: '28rem',
            width: '100%',
            padding: '24px',
            borderRadius: '14px',
            backgroundColor: '#0f172a',
            border: '1px solid #1e293b',
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontSize: '1.25rem', marginTop: 0 }}>{classTitle || 'کلاس آنلاین اندورا'}</h1>
          <p role="alert" style={{ color: '#fca5a5', lineHeight: 1.7 }}>
            {errorMessage || disconnectedNotice || 'اتصال به اتاق کلاس برقرار نیست.'}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
            <button
              type="button"
              onClick={retry}
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                backgroundColor: '#4f46e5',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              تلاش مجدد برای اتصال
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                backgroundColor: '#1e293b',
                color: '#e2e8f0',
                border: '1px solid #334155',
                cursor: 'pointer',
              }}
            >
              بازگشت
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <LiveKitRoom
      token={credentials.token}
      serverUrl={credentials.server_url}
      connect={true}
      audio={false}
      video={false}
      onError={() => {
        setErrorMessage('ارتباط کلاس با خطا روبه‌رو شد. دسترسی دوربین/میکروفون و اتصال شبکه را بررسی کنید.');
      }}
      onDisconnected={() => {
        setCredentials(null);
        setDisconnectedNotice('اتصال به کلاس پایان یافت.');
      }}
    >
      <RoomAudioRenderer />
      {activeSupervisorMode && (
        <div
          dir="rtl"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            background: activeSupervisorMode === 'silent' ? '#1e1b4b' : '#7f1d1d',
            color: '#f8fafc',
            borderBottom: activeSupervisorMode === 'silent' ? '2px solid #6366f1' : '2px solid #ef4444',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '0.84rem',
            fontWeight: 700,
          }}
        >
          <span>
            {activeSupervisorMode === 'silent'
              ? '👁️ حالت ناظر نامرئی (Silent Observer — فقط شنود، مخفی از مدرس و زبان‌آموزان، بدون ثبت در حضوروغیاب)'
              : '🎙️ حالت مداخله مستقیم ناظر ارشد (Active Takeover — قابل مشاهده با دسترسی صدا و تصویر)'}
          </span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {activeSupervisorMode === 'silent' && (
              <button
                type="button"
                onClick={handleEscalateToTakeover}
                style={{
                  background: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '4px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                🎙️ تبدیل به مداخله مستقیم (نیازمند PIN)
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push('/admin')}
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.28)',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              خروج به پنل ادمین
            </button>
          </div>
        </div>
      )}
      <LiveKitStudioInner
        sessionId={sessionId}
        credentials={credentials}
        classTitle={classTitle}
      />
    </LiveKitRoom>
  );
}

function LiveKitStudioInner({
  sessionId,
  credentials,
  classTitle,
}: {
  sessionId: string;
  credentials: RoomCredentials;
  classTitle?: string;
}) {
  const router = useRouter();
  const role: 'teacher' | 'student' = credentials.is_teacher ? 'teacher' : 'student';
  const myIdentity = credentials.identity;

  const liveParticipants = useParticipants();
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
    lastMicrophoneError,
    lastCameraError,
  } = useLocalParticipant();
  const videoTracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: false },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]).filter(isTrackReference);

  const [hasMicPermission, setHasMicPermission] = useState<boolean>(role === 'teacher');
  const [activeSideTab, setActiveSideTab] = useState<'chat' | 'attendees' | 'quiz'>('chat');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [showPodium, setShowPodium] = useState<boolean>(true);

  const [raisedHands, setRaisedHands] = useState<Set<string>>(() => new Set());
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizState | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLocked, setIsChatLocked] = useState<boolean>(false);
  const boardRef = useRef<{ receive: (data: unknown) => void }>(null);

  const [showRecapModal, setShowRecapModal] = useState<boolean>(false);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRow[]>([]);
  const [aiRecapData, setAiRecapData] = useState<AiRecapData | null>(null);
  const [whiteboardPdfUrl, setWhiteboardPdfUrl] = useState<string | null>(null);
  const [studioNotice, setStudioNotice] = useState<string>('');
  const [attendanceError, setAttendanceError] = useState('');
  const [savingAttendance, setSavingAttendance] = useState(false);

  const myHandRaised = raisedHands.has(myIdentity);

  const participants: ParticipantInfo[] = useMemo(() => {
    return liveParticipants.map((p) => {
      const meta = parseParticipantMeta(p.metadata);
      const pRole: 'teacher' | 'student' = meta.role === 'teacher' ? 'teacher' : 'student';
      return {
        id: p.identity,
        name: p.name || meta.name || p.identity,
        email: meta.email || '',
        role: pRole,
        isSpeaking: p.isSpeaking,
        isMuted: !p.isMicrophoneEnabled,
        hasHandRaised: raisedHands.has(p.identity),
      };
    });
  }, [liveParticipants, raisedHands]);

  const handleIncomingSignal = useCallback(
    (msg: { payload: Uint8Array; from?: { metadata?: string } }) => {
      try {
        const text = new TextDecoder().decode(msg.payload);
        const payload = JSON.parse(text) as ClassroomSignalPayload;
        switch (payload.type) {
          case 'whiteboard':
            if (parseParticipantMeta(msg.from?.metadata).role === 'teacher') boardRef.current?.receive(payload.data);
            break;
          case 'chat':
            setMessages((prev) =>
              prev.some((m) => m.id === payload.message.id) ? prev : [...prev, payload.message]
            );
            break;
          case 'chat_lock':
            setIsChatLocked(payload.locked);
            break;
          case 'hand_raise':
            setRaisedHands((prev) => {
              const next = new Set(prev);
              if (payload.raised) next.add(payload.identity);
              else next.delete(payload.identity);
              return next;
            });
            break;
          case 'mic_grant':
            if (payload.targetIdentity === myIdentity) {
              setHasMicPermission(true);
              setRaisedHands((prev) => {
                const next = new Set(prev);
                next.delete(myIdentity);
                return next;
              });
              setStudioNotice('دبیر دسترسی میکروفون شما را فعال کرد.');
            }
            break;
          case 'mic_mute':
            if (payload.targetIdentity === myIdentity) {
              setHasMicPermission(false);
              void localParticipant.setMicrophoneEnabled(false);
              setStudioNotice('میکروفون شما توسط دبیر غیرفعال شد.');
            }
            break;
          case 'quiz_launched':
          case 'quiz_published':
            setActiveQuiz(payload.quiz);
            break;
        }
      } catch {
        // Ignore malformed non-JSON DataChannel packets
      }
    },
    [localParticipant, myIdentity]
  );

  const { send: sendDataPacket } = useDataChannel('endoora-studio', handleIncomingSignal);

  const publishSignal = useCallback(
    async (payload: ClassroomSignalPayload) => {
      try {
        const encoded = new TextEncoder().encode(JSON.stringify(payload));
        await sendDataPacket(encoded, { reliable: true });
      } catch (err) {
        console.error('DataChannel publish failed:', err);
      }
    },
    [sendDataPacket]
  );

  const handleToggleMic = async () => {
    if (!hasMicPermission && role !== 'teacher') return;
    setStudioNotice('');
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      setStudioNotice('دسترسی به میکروفون توسط مرورگر مسدود شده است.');
    }
  };

  const handleToggleCamera = async () => {
    setStudioNotice('');
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch {
      setStudioNotice('دسترسی به دوربین توسط مرورگر مسدود شده است.');
    }
  };

  const handleToggleScreenShare = async () => {
    setStudioNotice('');
    try {
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
    } catch {
      setStudioNotice('اشتراک‌گذاری صفحه لغو یا مسدود شد.');
    }
  };

  const handleSendStroke = (strokeData: unknown) => {
    void publishSignal({ type: 'whiteboard', data: strokeData });
  };

  const handleLaunchQuiz = async (quizData: {
    prompt: string;
    options: string[];
    correct_option_index: number | null;
    duration_seconds: number;
  }) => {
    try {
      const data = await endooraApi<{
        quiz_id: string;
        prompt: string;
        options: string[];
        correct_option_index: number | null;
        duration_seconds: number;
      }>('/live-classes/quizzes/launch/', {
        method: 'POST',
        json: {
          session_id: sessionId,
          ...quizData,
        },
      });
      const newQuiz: ActiveQuizState = {
        quiz_id: data.quiz_id,
        prompt: data.prompt,
        options: data.options,
        correct_option_index: data.correct_option_index,
        duration_seconds: data.duration_seconds,
        is_active: true,
        is_results_published: false,
        total_responses: 0,
        distribution: data.options.map((opt, i) => ({
          index: i,
          label: opt,
          count: 0,
          percentage: 0,
        })),
      };
      setActiveQuiz(newQuiz);
      await publishSignal({ type: 'quiz_launched', quiz: newQuiz });
    } catch (err) {
      console.error('Launch quiz failed:', err);
      setStudioNotice('راه‌اندازی کوئیز با خطا مواجه شد.');
    }
  };

  const handlePublishResults = async (quizId: string) => {
    try {
      const data = await endooraApi<ActiveQuizState>(`/live-classes/quizzes/${quizId}/publish/`, {
        method: 'POST',
        json: {},
      });
      setActiveQuiz(data);
      await publishSignal({ type: 'quiz_published', quiz: data });
    } catch (err) {
      console.error('Publish results failed:', err);
      setStudioNotice('انتشار نتایج کوئیز انجام نشد.');
    }
  };

  const handleSubmitAnswer = async (quizId: string, optionIndex: number) => {
    try {
      await endooraApi(`/live-classes/quizzes/${quizId}/respond/`, {
        method: 'POST',
        json: {
          selected_option_index: optionIndex,
          time_to_respond_seconds: 0,
        },
      });
      if (activeQuiz?.is_results_published) {
        const updated = await endooraApi<ActiveQuizState>(`/live-classes/quizzes/${quizId}/analytics/`);
        setActiveQuiz(updated);
      }
    } catch (err) {
      console.error('Submit answer failed:', err);
      setStudioNotice('ثبت پاسخ کوئیز انجام نشد.');
    }
  };

  const handleToggleRaiseHand = () => {
    const nextRaised = !myHandRaised;
    setRaisedHands((prev) => {
      const next = new Set(prev);
      if (nextRaised) next.add(myIdentity);
      else next.delete(myIdentity);
      return next;
    });
    void publishSignal({ type: 'hand_raise', identity: myIdentity, raised: nextRaised });
  };

  const handleGrantMic = (studentId: string) => {
    setRaisedHands((prev) => {
      const next = new Set(prev);
      next.delete(studentId);
      return next;
    });
    void publishSignal({ type: 'mic_grant', targetIdentity: studentId });
  };

  const handleMuteStudent = (studentId: string) => {
    void publishSignal({ type: 'mic_mute', targetIdentity: studentId });
  };

  const handleLowerHand = (studentId: string) => {
    setRaisedHands((prev) => {
      const next = new Set(prev);
      next.delete(studentId);
      return next;
    });
    void publishSignal({ type: 'hand_raise', identity: studentId, raised: false });
  };

  const handleSendMessage = (text: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${myIdentity}`,
      senderId: myIdentity,
      senderName: credentials.display_name || (role === 'teacher' ? 'استاد' : 'زبان‌آموز'),
      senderRole: role,
      text,
      timestamp: timeStr,
    };
    setMessages((prev) => [...prev, newMsg]);
    void publishSignal({ type: 'chat', message: newMsg });
  };

  const handleToggleChatLock = () => {
    const nextLocked = !isChatLocked;
    setIsChatLocked(nextLocked);
    void publishSignal({ type: 'chat_lock', locked: nextLocked });
  };

  const loadAttendance = async () => {
    setAttendanceError('');
    try {
      const attData =
        role === 'teacher'
          ? await endooraApi<{ attendance?: AttendanceRow[] }>(`/live-classes/${sessionId}/attendance/`, {
              method: 'POST',
              json: { action: 'finalize' },
            })
          : await endooraApi<{ attendance?: AttendanceRow[] }>(`/live-classes/${sessionId}/attendance/`);
      setAttendanceRecords(attData.attendance || []);
    } catch {
      setAttendanceRecords([]);
      setAttendanceError('دریافت اطلاعات حضور و غیاب انجام نشد.');
    }
  };

  const handleEndSession = async () => {
    await loadAttendance();

    try {
      const recapData = await endooraApi<AiRecapData>(`/live-classes/${sessionId}/recap/`);
      setAiRecapData(recapData);
    } catch {
      // Optional before recap generation
    }

    try {
      const pdfData = await endooraApi<{ pdf_url?: string }>(`/live-classes/${sessionId}/whiteboard-pdf/`);
      setWhiteboardPdfUrl(pdfData.pdf_url || null);
    } catch {
      setWhiteboardPdfUrl(null);
    }

    setShowRecapModal(true);
  };

  const handleGenerateAiRecap = async () => {
    try {
      const chatSummary = messages
        .slice(-25)
        .map((m) => `${m.senderName}: ${m.text}`)
        .join('\n');
      const data = await endooraApi<AiRecapData>(`/live-classes/${sessionId}/recap/`, {
        method: 'POST',
        json: {
          session_id: sessionId,
          topics_covered: classTitle || `Live Class ${sessionId}`,
          whiteboard_text: '',
          teacher_notes: '',
          chat_logs: chatSummary,
        },
      });
      setAiRecapData(data);
    } catch (err) {
      console.error('AI recap generation error:', err);
      setStudioNotice('تولید خلاصه جلسه با خطا مواجه شد.');
    }
  };

  const handleOverrideAttendance = async (studentId: string, newStatus: string, reason: string) => {
    if (savingAttendance) return;
    setSavingAttendance(true);
    setAttendanceError('');
    try {
      const saved = await endooraApi<{ status: AttendanceRow['status']; status_display: string }>(`/live-classes/${sessionId}/attendance/`, {
        method: 'POST',
        json: {
          action: 'override',
          student_id: studentId,
          status: newStatus,
          reason,
        },
      });
      setAttendanceRecords((prev) =>
        prev.map((r) =>
          r.student_id === studentId ? { ...r, status: saved.status, status_display: saved.status_display, teacher_override: true } : r
        )
      );
    } catch {
      setAttendanceError('ذخیره تغییر تأیید نشد. فهرست را دوباره دریافت کنید.');
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleExit = () => {
    router.push(role === 'teacher' ? '/teacher/classes' : '/dashboard/classes');
  };

  const activeErrorText =
    studioNotice ||
    (lastMicrophoneError ? 'خطا در دسترسی میکروفون مرورگر.' : '') ||
    (lastCameraError ? 'خطا در دسترسی دوربین مرورگر.' : '');

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#090d16',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        direction: 'rtl',
        fontFamily: 'Vazirmatn, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Top Classroom Bar */}
      <header
        style={{
          height: '60px',
          backgroundColor: '#0f172a',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          zIndex: 40,
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>🎓</span>
            <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#ffffff' }}>کلاس آنلاین اندورا</span>
          </div>

          <div style={{ width: '1px', height: '24px', backgroundColor: '#334155' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0' }}>
              {classTitle || `جلسه آنلاین کلاس (${sessionId})`}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '12px',
                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                color: '#4ade80',
                fontSize: '0.75rem',
                fontWeight: 600,
                border: '1px solid rgba(34, 197, 94, 0.3)',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
              {participants.length} حاضر آنلاین
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setShowPodium(!showPodium)}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: showPodium ? '#4338ca' : '#1e293b',
              color: '#ffffff',
              border: '1px solid #4f46e5',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            📹 {showPodium ? 'پودیوم تصویر' : 'نمایش تصویر'}
          </button>

          <button
            type="button"
            disabled={!hasMicPermission && role !== 'teacher'}
            onClick={() => void handleToggleMic()}
            title={!hasMicPermission && role !== 'teacher' ? 'میکروفون توسط دبیر غیرفعال است (دست بلند کنید)' : 'قطع/وصل میکروفون'}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: !isMicrophoneEnabled ? '#ef4444' : '#10b981',
              color: '#ffffff',
              border: 'none',
              cursor: !hasMicPermission && role !== 'teacher' ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            {isMicrophoneEnabled ? '🎙️ میکروفون فعال' : '🔇 میکروفون قطع'}
          </button>

          <button
            type="button"
            onClick={() => void handleToggleCamera()}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: isCameraEnabled ? '#0284c7' : '#334155',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            {isCameraEnabled ? '📷 دوربین روشن' : '📷 دوربین خاموش'}
          </button>

          {role === 'teacher' && (
            <button
              type="button"
              onClick={() => void handleToggleScreenShare()}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: isScreenShareEnabled ? '#7c3aed' : '#1e293b',
                color: '#ffffff',
                border: '1px solid #334155',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
            >
              🖥️ {isScreenShareEnabled ? 'توقف اشتراک' : 'اشتراک صفحه'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: '#1e293b',
              color: '#cbd5e1',
              border: '1px solid #334155',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            {isSidebarOpen ? 'پنهان‌سازی پنل ◀' : 'نمایش پنل ▶'}
          </button>

          <button
            type="button"
            onClick={() => void handleEndSession()}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              backgroundColor: role === 'teacher' ? '#dc2626' : '#334155',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}
          >
            {role === 'teacher' ? '🏁 پایان جلسه و حضورغیاب' : 'خلاصه و جزوه'}
          </button>

          <button
            type="button"
            onClick={handleExit}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: '#1e293b',
              color: '#f87171',
              border: '1px solid #7f1d1d',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            🚪 خروج
          </button>
        </div>
      </header>

      {activeErrorText && (
        <div
          role="status"
          style={{
            padding: '8px 20px',
            backgroundColor: '#1e293b',
            color: '#fbbf24',
            fontSize: '0.85rem',
            borderBottom: '1px solid #334155',
          }}
        >
          {activeErrorText}
        </div>
      )}

      {/* Main Classroom Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1, height: '100%', position: 'relative' }}>
          <InteractiveEducationalWhiteboard
            sessionId={sessionId}
            isTeacher={role === 'teacher'}
            onSendStrokeData={handleSendStroke}
            boardRef={boardRef}
          />

          {showPodium && (
            <div
              style={{
                position: 'absolute',
                top: '16px',
                left: '16px',
                zIndex: 25,
                width: '300px',
                maxWidth: 'calc(100% - 32px)',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                padding: '10px',
                display: 'grid',
                gap: '8px',
              }}
            >
              {videoTracks.length === 0 ? (
                <div style={{ padding: '16px 8px', textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem' }}>
                  دوربین یا اشتراک صفحه فعالی در اتاق وجود ندارد.
                </div>
              ) : (
                videoTracks.map((trackRef) => (
                  <div
                    key={`${trackRef.participant.identity}-${trackRef.source}`}
                    style={{
                      position: 'relative',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      backgroundColor: '#020617',
                      aspectRatio: '16 / 9',
                    }}
                  >
                    <VideoTrack
                      trackRef={trackRef}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '6px',
                        right: '8px',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(15, 23, 42, 0.8)',
                        color: '#f8fafc',
                        fontSize: '0.75rem',
                      }}
                    >
                      {trackRef.participant.name || trackRef.participant.identity}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {isSidebarOpen && (
          <aside
            style={{
              width: '380px',
              backgroundColor: '#0f172a',
              borderRight: '1px solid #1e293b',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 30,
            }}
          >
            <div style={{ display: 'flex', borderBottom: '1px solid #1e293b', backgroundColor: '#090d16' }}>
              <button
                type="button"
                onClick={() => setActiveSideTab('chat')}
                style={{
                  flex: 1,
                  padding: '12px 0',
                  border: 'none',
                  backgroundColor: activeSideTab === 'chat' ? '#0f172a' : 'transparent',
                  color: activeSideTab === 'chat' ? '#38bdf8' : '#94a3b8',
                  borderBottom: activeSideTab === 'chat' ? '2px solid #38bdf8' : 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                💬 چت کلاسی
              </button>

              <button
                type="button"
                onClick={() => setActiveSideTab('attendees')}
                style={{
                  flex: 1,
                  padding: '12px 0',
                  border: 'none',
                  backgroundColor: activeSideTab === 'attendees' ? '#0f172a' : 'transparent',
                  color: activeSideTab === 'attendees' ? '#38bdf8' : '#94a3b8',
                  borderBottom: activeSideTab === 'attendees' ? '2px solid #38bdf8' : 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                👥 حاضرین ({participants.length})
                {participants.some((p) => p.hasHandRaised) && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '8px',
                      left: '12px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: '#f59e0b',
                    }}
                  />
                )}
              </button>

              {role === 'teacher' && (
                <button
                  type="button"
                  onClick={() => setActiveSideTab('quiz')}
                  style={{
                    flex: 1,
                    padding: '12px 0',
                    border: 'none',
                    backgroundColor: activeSideTab === 'quiz' ? '#0f172a' : 'transparent',
                    color: activeSideTab === 'quiz' ? '#38bdf8' : '#94a3b8',
                    borderBottom: activeSideTab === 'quiz' ? '2px solid #38bdf8' : 'none',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  🚀 سکوی کوئیز
                </button>
              )}
            </div>

            <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
              {activeSideTab === 'chat' && (
                <ClassroomChatPanel
                  messages={messages}
                  currentUserId={myIdentity}
                  isTeacher={role === 'teacher'}
                  isChatLocked={isChatLocked}
                  onSendMessage={handleSendMessage}
                  onToggleChatLock={handleToggleChatLock}
                />
              )}

              {activeSideTab === 'attendees' && (
                <ClassroomAttendeesPanel
                  participants={participants}
                  currentUserId={myIdentity}
                  isTeacher={role === 'teacher'}
                  myHandRaised={myHandRaised}
                  onToggleRaiseHand={handleToggleRaiseHand}
                  onGrantMic={handleGrantMic}
                  onMuteStudent={handleMuteStudent}
                  onLowerHand={handleLowerHand}
                />
              )}

              {activeSideTab === 'quiz' && role === 'teacher' && (
                <InClassQuizPodium
                  sessionId={sessionId}
                  activeQuiz={activeQuiz}
                  onLaunchQuiz={handleLaunchQuiz}
                  onPublishResults={handlePublishResults}
                />
              )}
            </div>
          </aside>
        )}
      </div>

      {role === 'student' && activeQuiz && activeQuiz.is_active && (
        <StudentQuizOverlay quiz={activeQuiz} onSubmitAnswer={handleSubmitAnswer} />
      )}

      <SessionRecapModal
        isOpen={showRecapModal}
        sessionId={sessionId}
        isTeacher={role === 'teacher'}
        attendanceList={attendanceRecords}
        attendanceError={attendanceError}
        savingAttendance={savingAttendance}
        onRefreshAttendance={loadAttendance}
        aiRecap={aiRecapData}
        pdfUrl={whiteboardPdfUrl}
        onOverrideAttendance={handleOverrideAttendance}
        onGenerateAiRecap={handleGenerateAiRecap}
        onClose={() => setShowRecapModal(false)}
        onExitClassroom={handleExit}
      />
    </div>
  );
}
