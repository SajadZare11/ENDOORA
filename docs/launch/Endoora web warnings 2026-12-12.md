# Endoora web warnings | 12 December 2026

539 warnings in 158 of 790 files. The 48 IELTS files passed. Each file is listed once, under its first applicable group. Line numbers refer to this scan.

Work through one page or component at a time. Reproduce the relevant flow, correct the cause, run ESLint and TypeScript, then test the flow again. Recheck the full build before release.

## 1. State, effects and navigation (89 files)

Start with account, payment, teacher and learner flows. Check rapid navigation, repeated requests, reload and a change of account. Preserve intentional resets and verify keyboard focus.

| File | Count | Rule and lines |
|---|---:|---|
| [`components/skills/game/StreetVibeArena.tsx`](../../apps/web/components/skills/game/StreetVibeArena.tsx) | 22 | `no-unused-vars` 8, 18, 25, 341<br>`purity` 68, 69, 328, 377, 415, 448, 483, 524, 551, 716, 725<br>`set-state-in-effect` 142, 259<br>`immutability` 198<br>`exhaustive-deps` 252<br>`no-explicit-any` 610, 611, 629 |
| [`components/skills/game/GrammarHexArena.tsx`](../../apps/web/components/skills/game/GrammarHexArena.tsx) | 12 | `no-unused-vars` 3, 12, 73, 121, 134, 134<br>`purity` 140, 377<br>`exhaustive-deps` 215, 334<br>`set-state-in-effect` 281, 305 |
| [`components/skills/game/VocabTimeAttackArena.tsx`](../../apps/web/components/skills/game/VocabTimeAttackArena.tsx) | 10 | `no-unused-vars` 38, 39, 42<br>`purity` 56, 212<br>`set-state-in-effect` 75, 127<br>`immutability` 108<br>`exhaustive-deps` 118<br>`preserve-manual-memoization` 148 |
| [`app/(learner)/learn/video/[level]/[videoId]/page.tsx`](../../apps/web/app/%28learner%29/learn/video/%5Blevel%5D/%5BvideoId%5D/page.tsx) | 9 | `no-unused-vars` 16, 67<br>`set-state-in-effect` 65, 86<br>`no-explicit-any` 78, 120, 128, 289, 355 |
| [`app/books/page.tsx`](../../apps/web/app/books/page.tsx) | 9 | `no-unused-vars` 11, 12, 83, 120, 140, 152, 181, 199<br>`set-state-in-effect` 73 |
| [`components/admin/AcademicCommandConsole.tsx`](../../apps/web/components/admin/AcademicCommandConsole.tsx) | 9 | `no-unused-vars` 14, 18, 21<br>`set-state-in-effect` 336, 346<br>`exhaustive-deps` 338, 354<br>`no-explicit-any` 418, 424 |
| [`components/admin/ServerOperationsGodMode.tsx`](../../apps/web/components/admin/ServerOperationsGodMode.tsx) | 9 | `no-explicit-any` 58, 63, 64, 64, 133<br>`set-state-in-effect` 288, 310, 317<br>`purity` 492 |
| [`app/(learner)/learn/video/[level]/aef/[videoId]/page.tsx`](../../apps/web/app/%28learner%29/learn/video/%5Blevel%5D/aef/%5BvideoId%5D/page.tsx) | 8 | `no-unused-vars` 10, 50<br>`set-state-in-effect` 48, 67<br>`no-explicit-any` 61, 96, 254, 320 |
| [`app/(learner)/learn/video/[level]/speakout/[videoId]/page.tsx`](../../apps/web/app/%28learner%29/learn/video/%5Blevel%5D/speakout/%5BvideoId%5D/page.tsx) | 8 | `no-unused-vars` 10, 57<br>`set-state-in-effect` 55, 74<br>`no-explicit-any` 68, 103, 261, 327 |
| [`components/skills/game/ChatPingPongArena.tsx`](../../apps/web/components/skills/game/ChatPingPongArena.tsx) | 8 | `purity` 100, 280, 285<br>`set-state-in-effect` 215<br>`immutability` 233<br>`exhaustive-deps` 243, 407<br>`no-unused-vars` 380 |
| [`components/video-learning/VideoSpeakingTrainer.tsx`](../../apps/web/components/video-learning/VideoSpeakingTrainer.tsx) | 8 | `no-explicit-any` 26, 179, 272, 283, 291<br>`no-unused-vars` 195, 318<br>`set-state-in-effect` 203 |
| [`app/(learner)/learn/video/[level]/page.tsx`](../../apps/web/app/%28learner%29/learn/video/%5Blevel%5D/page.tsx) | 7 | `set-state-in-effect` 70<br>`no-unused-vars` 72, 80, 94, 115<br>`no-explicit-any` 478, 479 |
| [`components/classroom/InteractiveEducationalWhiteboard.tsx`](../../apps/web/components/classroom/InteractiveEducationalWhiteboard.tsx) | 7 | `no-explicit-any` 43, 44<br>`no-unused-vars` 65<br>`immutability` 93, 94<br>`exhaustive-deps` 103<br>`set-state-in-effect` 241 |
| [`components/skills/game/WritingClueHunterArena.tsx`](../../apps/web/components/skills/game/WritingClueHunterArena.tsx) | 7 | `no-unused-vars` 3, 12, 20, 121, 149, 153<br>`set-state-in-effect` 226 |
| [`components/learner/leitner/LeitnerActiveRecallArena.tsx`](../../apps/web/components/learner/leitner/LeitnerActiveRecallArena.tsx) | 6 | `no-unused-vars` 29<br>`purity` 37<br>`set-state-in-effect` 41<br>`immutability` 78<br>`exhaustive-deps` 79, 88 |
| [`components/skills/game/DedicatedSkillGameClient.tsx`](../../apps/web/components/skills/game/DedicatedSkillGameClient.tsx) | 6 | `no-unused-vars` 11, 12, 22, 24, 27<br>`set-state-in-effect` 72 |
| [`components/skills/game/GameHubArcade.tsx`](../../apps/web/components/skills/game/GameHubArcade.tsx) | 6 | `no-unused-vars` 7, 17, 21, 104, 105<br>`set-state-in-effect` 118 |
| [`components/skills/game/SpeakingEscapeRoomArena.tsx`](../../apps/web/components/skills/game/SpeakingEscapeRoomArena.tsx) | 6 | `immutability` 89, 111, 212<br>`exhaustive-deps` 101, 113, 263 |
| [`components/skills/game/SpeedDialogueArena.tsx`](../../apps/web/components/skills/game/SpeedDialogueArena.tsx) | 6 | `set-state-in-effect` 167<br>`exhaustive-deps` 184, 203<br>`no-unused-vars` 323<br>`refs` 343, 343 |
| [`components/skills/game/WordCascadeArena.tsx`](../../apps/web/components/skills/game/WordCascadeArena.tsx) | 6 | `no-unused-vars` 50, 103, 402, 407<br>`set-state-in-effect` 301<br>`exhaustive-deps` 394 |
| [`components/teacher/ProgressReportCardStudio.tsx`](../../apps/web/components/teacher/ProgressReportCardStudio.tsx) | 6 | `set-state-in-effect` 48, 57, 66, 96<br>`exhaustive-deps` 52, 91 |
| [`app/account/page.tsx`](../../apps/web/app/account/page.tsx) | 5 | `no-location-assign-relative-destination` 279, 407<br>`set-state-in-effect` 286<br>`exhaustive-deps` 303<br>`immutability` 456 |
| [`app/f/[slug]/page.tsx`](../../apps/web/app/f/%5Bslug%5D/page.tsx) | 5 | `no-explicit-any` 21, 31, 66, 146<br>`set-state-in-effect` 59 |
| [`components/admin/AiEngineConsole.tsx`](../../apps/web/components/admin/AiEngineConsole.tsx) | 5 | `no-unused-vars` 24<br>`no-explicit-any` 53, 1053<br>`set-state-in-effect` 121<br>`exhaustive-deps` 122 |
| [`components/skills/game/ReadingOdysseyArena.tsx`](../../apps/web/components/skills/game/ReadingOdysseyArena.tsx) | 5 | `no-unused-vars` 5, 8, 9<br>`set-state-in-effect` 90, 149 |
| [`components/skills/game/SpeakingMissionArena.tsx`](../../apps/web/components/skills/game/SpeakingMissionArena.tsx) | 5 | `set-state-in-effect` 269<br>`immutability` 287<br>`exhaustive-deps` 298<br>`no-unused-vars` 319<br>`purity` 327 |
| [`components/skills/game/WiretapCipherArena.tsx`](../../apps/web/components/skills/game/WiretapCipherArena.tsx) | 5 | `no-explicit-any` 31<br>`set-state-in-effect` 116, 129<br>`immutability` 146<br>`exhaustive-deps` 154 |
| [`components/admin/SiteBuilderStudio.tsx`](../../apps/web/components/admin/SiteBuilderStudio.tsx) | 4 | `no-unused-vars` 12, 14<br>`set-state-in-effect` 146<br>`no-img-element` 1079 |
| [`components/learner/leitner/LeitnerStudyArena.tsx`](../../apps/web/components/learner/leitner/LeitnerStudyArena.tsx) | 4 | `set-state-in-effect` 46<br>`immutability` 74<br>`exhaustive-deps` 75, 86 |
| [`components/practice/AdaptivePracticeHub.tsx`](../../apps/web/components/practice/AdaptivePracticeHub.tsx) | 4 | `no-unused-vars` 4<br>`set-state-in-effect` 103<br>`exhaustive-deps` 175, 185 |
| [`app/(teacher)/teacher/account/page.tsx`](../../apps/web/app/%28teacher%29/teacher/account/page.tsx) | 3 | `no-location-assign-relative-destination` 148<br>`set-state-in-effect` 235<br>`exhaustive-deps` 236 |
| [`app/(teacher)/teacher/classes/page.tsx`](../../apps/web/app/%28teacher%29/teacher/classes/page.tsx) | 3 | `set-state-in-effect` 194, 259, 268 |
| [`app/books/[id]/BookReader.tsx`](../../apps/web/app/books/%5Bid%5D/BookReader.tsx) | 3 | `set-state-in-effect` 75, 101, 156 |
| [`components/admin/CommunityModerationConsole.tsx`](../../apps/web/components/admin/CommunityModerationConsole.tsx) | 3 | `no-unused-vars` 25, 64<br>`set-state-in-effect` 96 |
| [`components/admin/DynamicFormsWebhooksStudio.tsx`](../../apps/web/components/admin/DynamicFormsWebhooksStudio.tsx) | 3 | `no-unused-vars` 21<br>`set-state-in-effect` 93, 101 |
| [`components/admin/MediaAssetManager.tsx`](../../apps/web/components/admin/MediaAssetManager.tsx) | 3 | `set-state-in-effect` 49<br>`exhaustive-deps` 50<br>`no-img-element` 168 |
| [`components/admin/SecurityCommandConsole.tsx`](../../apps/web/components/admin/SecurityCommandConsole.tsx) | 3 | `no-unused-vars` 12, 13<br>`set-state-in-effect` 101 |
| [`components/admin/SeoMetadataConsole.tsx`](../../apps/web/components/admin/SeoMetadataConsole.tsx) | 3 | `no-unused-vars` 13, 219<br>`set-state-in-effect` 88 |
| [`components/admin/SupportHelpdeskConsole.tsx`](../../apps/web/components/admin/SupportHelpdeskConsole.tsx) | 3 | `no-unused-vars` 28<br>`set-state-in-effect` 96<br>`exhaustive-deps` 97 |
| [`components/admin/TeacherContractsConsole.tsx`](../../apps/web/components/admin/TeacherContractsConsole.tsx) | 3 | `no-unused-vars` 9, 23<br>`set-state-in-effect` 85 |
| [`components/classroom/AdobeConnectLauncherModal.tsx`](../../apps/web/components/classroom/AdobeConnectLauncherModal.tsx) | 3 | `no-unused-vars` 10<br>`set-state-in-effect` 61<br>`exhaustive-deps` 95 |
| [`components/classroom/LiveKitClassroomShell.tsx`](../../apps/web/components/classroom/LiveKitClassroomShell.tsx) | 3 | `set-state-in-effect` 96<br>`purity` 257<br>`refs` 258 |
| [`components/placement/PlacementRunner.tsx`](../../apps/web/components/placement/PlacementRunner.tsx) | 3 | `no-unused-vars` 21, 31<br>`set-state-in-effect` 395 |
| [`components/skills/game/SkillsLeaderboardModal.tsx`](../../apps/web/components/skills/game/SkillsLeaderboardModal.tsx) | 3 | `set-state-in-effect` 127, 145<br>`exhaustive-deps` 148 |
| [`app/(learner)/leitner/page.tsx`](../../apps/web/app/%28learner%29/leitner/page.tsx) | 2 | `set-state-in-effect` 71<br>`exhaustive-deps` 92 |
| [`app/community/page.tsx`](../../apps/web/app/community/page.tsx) | 2 | `set-state-in-effect` 99<br>`exhaustive-deps` 100 |
| [`app/maintenance/page.tsx`](../../apps/web/app/maintenance/page.tsx) | 2 | `no-unused-vars` 4<br>`purity` 17 |
| [`components/admin/AdminUsersManager.tsx`](../../apps/web/components/admin/AdminUsersManager.tsx) | 2 | `no-unused-vars` 20<br>`set-state-in-effect` 86 |
| [`components/admin/GamificationAffiliatesHub.tsx`](../../apps/web/components/admin/GamificationAffiliatesHub.tsx) | 2 | `no-unused-vars` 44<br>`set-state-in-effect` 93 |
| [`components/admin/ImpersonationBanner.tsx`](../../apps/web/components/admin/ImpersonationBanner.tsx) | 2 | `no-location-assign-relative-destination` 51, 54 |
| [`components/admin/MarketingGrowthConsole.tsx`](../../apps/web/components/admin/MarketingGrowthConsole.tsx) | 2 | `no-unused-vars` 26<br>`set-state-in-effect` 90 |
| [`components/admin/PlatformAnalyticsConsole.tsx`](../../apps/web/components/admin/PlatformAnalyticsConsole.tsx) | 2 | `set-state-in-effect` 68<br>`no-unused-vars` 143 |
| [`components/admin/TeacherVerificationHub.tsx`](../../apps/web/components/admin/TeacherVerificationHub.tsx) | 2 | `no-unused-vars` 19<br>`set-state-in-effect` 71 |
| [`components/admin/TreasuryOperationsConsole.tsx`](../../apps/web/components/admin/TreasuryOperationsConsole.tsx) | 2 | `no-unused-vars` 23<br>`set-state-in-effect` 84 |
| [`components/avatar/AvatarStudioWizard.tsx`](../../apps/web/components/avatar/AvatarStudioWizard.tsx) | 2 | `set-state-in-effect` 48, 70 |
| [`components/classes/ClassesHub.tsx`](../../apps/web/components/classes/ClassesHub.tsx) | 2 | `no-unused-vars` 72<br>`set-state-in-effect` 81 |
| [`components/learner/leitner/LeitnerShelf.tsx`](../../apps/web/components/learner/leitner/LeitnerShelf.tsx) | 2 | `no-unused-vars` 36<br>`set-state-in-effect` 45 |
| [`components/learner/path/VisualSkillTree.tsx`](../../apps/web/components/learner/path/VisualSkillTree.tsx) | 2 | `set-state-in-effect` 82, 174 |
| [`components/marketing/PromoAnnouncementBar.tsx`](../../apps/web/components/marketing/PromoAnnouncementBar.tsx) | 2 | `set-state-in-effect` 33<br>`purity` 78 |
| [`components/skills/game/GameArena.tsx`](../../apps/web/components/skills/game/GameArena.tsx) | 2 | `set-state-in-effect` 34<br>`no-unused-vars` 153 |
| [`components/skills/game/ReadingAdventureHub.tsx`](../../apps/web/components/skills/game/ReadingAdventureHub.tsx) | 2 | `set-state-in-effect` 33<br>`exhaustive-deps` 35 |
| [`components/skills/game/SherlockSpeakingArena.tsx`](../../apps/web/components/skills/game/SherlockSpeakingArena.tsx) | 2 | `set-state-in-effect` 134<br>`unused eslint directive` 203 |
| [`components/skills/SkillMiniPractice.tsx`](../../apps/web/components/skills/SkillMiniPractice.tsx) | 2 | `purity` 111, 112 |
| [`components/video-learning/VideoLessonPlayer.tsx`](../../apps/web/components/video-learning/VideoLessonPlayer.tsx) | 2 | `set-state-in-effect` 135<br>`no-explicit-any` 631 |
| [`lib/tamrin20-progress.ts`](../../apps/web/lib/tamrin20-progress.ts) | 2 | `no-unused-vars` 13<br>`set-state-in-effect` 225 |
| [`app/(learner)/learn/video/page.tsx`](../../apps/web/app/%28learner%29/learn/video/page.tsx) | 1 | `set-state-in-effect` 35 |
| [`app/(learner)/vocabulary/page.tsx`](../../apps/web/app/%28learner%29/vocabulary/page.tsx) | 1 | `set-state-in-effect` 139 |
| [`app/(teacher)/teacher/question-bank/page.tsx`](../../apps/web/app/%28teacher%29/teacher/question-bank/page.tsx) | 1 | `set-state-in-effect` 93 |
| [`app/onboarding/page.tsx`](../../apps/web/app/onboarding/page.tsx) | 1 | `exhaustive-deps` 440 |
| [`app/search/page.tsx`](../../apps/web/app/search/page.tsx) | 1 | `set-state-in-effect` 51 |
| [`app/teachers/[id]/page.tsx`](../../apps/web/app/teachers/%5Bid%5D/page.tsx) | 1 | `set-state-in-effect` 133 |
| [`components/admin/AdminPinModal.tsx`](../../apps/web/components/admin/AdminPinModal.tsx) | 1 | `set-state-in-effect` 29 |
| [`components/admin/AdminUndoToast.tsx`](../../apps/web/components/admin/AdminUndoToast.tsx) | 1 | `set-state-in-effect` 25 |
| [`components/admin/BroadcastNotificationsConsole.tsx`](../../apps/web/components/admin/BroadcastNotificationsConsole.tsx) | 1 | `set-state-in-effect` 66 |
| [`components/admin/ExamIntegrityConsole.tsx`](../../apps/web/components/admin/ExamIntegrityConsole.tsx) | 1 | `set-state-in-effect` 91 |
| [`components/admin/FinancialRiskRefundHub.tsx`](../../apps/web/components/admin/FinancialRiskRefundHub.tsx) | 1 | `set-state-in-effect` 84 |
| [`components/admin/SiteContentCMSEditor.tsx`](../../apps/web/components/admin/SiteContentCMSEditor.tsx) | 1 | `set-state-in-effect` 69 |
| [`components/classes/EnrolledCohortsBanner.tsx`](../../apps/web/components/classes/EnrolledCohortsBanner.tsx) | 1 | `set-state-in-effect` 17 |
| [`components/classes/EnrollmentModal.tsx`](../../apps/web/components/classes/EnrollmentModal.tsx) | 1 | `set-state-in-effect` 29 |
| [`components/classroom/JoinClassroomModal.tsx`](../../apps/web/components/classroom/JoinClassroomModal.tsx) | 1 | `exhaustive-deps` 64 |
| [`components/highschool/ConversationAssembler.tsx`](../../apps/web/components/highschool/ConversationAssembler.tsx) | 1 | `exhaustive-deps` 41 |
| [`components/highschool/HighSchoolLessonPlayer.tsx`](../../apps/web/components/highschool/HighSchoolLessonPlayer.tsx) | 1 | `set-state-in-effect` 70 |
| [`components/learner/leitner/LeitnerCardsTable.tsx`](../../apps/web/components/learner/leitner/LeitnerCardsTable.tsx) | 1 | `set-state-in-effect` 47 |
| [`components/learner/leitner/NeuroPulseLeitnerRadar.tsx`](../../apps/web/components/learner/leitner/NeuroPulseLeitnerRadar.tsx) | 1 | `set-state-in-effect` 35 |
| [`components/phonetics/SpectrogramPronunciationLab.tsx`](../../apps/web/components/phonetics/SpectrogramPronunciationLab.tsx) | 1 | `set-state-in-effect` 77 |
| [`components/skills/game/NeuralCdmDiagnosticPanel.tsx`](../../apps/web/components/skills/game/NeuralCdmDiagnosticPanel.tsx) | 1 | `set-state-in-effect` 38 |
| [`components/teacher/TeacherShell.tsx`](../../apps/web/components/teacher/TeacherShell.tsx) | 1 | `no-location-assign-relative-destination` 350 |
| [`lib/bert-evaluator/useBertEvaluator.ts`](../../apps/web/lib/bert-evaluator/useBertEvaluator.ts) | 1 | `set-state-in-effect` 150 |
| [`lib/dkt-engine/useDktAdaptive.ts`](../../apps/web/lib/dkt-engine/useDktAdaptive.ts) | 1 | `set-state-in-effect` 19 |

## 2. Types and images (16 files)

Check API response shapes against the contract. Cover empty responses and errors. Check image dimensions, loading and text alternatives.

| File | Count | Rule and lines |
|---|---:|---|
| [`workers/gaze-cognitive.worker.ts`](../../apps/web/workers/gaze-cognitive.worker.ts) | 7 | `no-unused-vars` 24, 31, 32, 295, 295<br>`no-explicit-any` 58, 61 |
| [`lib/admin-server-ops-store.ts`](../../apps/web/lib/admin-server-ops-store.ts) | 6 | `no-explicit-any` 61, 126, 301, 377, 394, 397 |
| [`lib/listening/progress.ts`](../../apps/web/lib/listening/progress.ts) | 5 | `no-explicit-any` 21, 32, 117, 214, 246 |
| [`app/api/listening/lessons/route.ts`](../../apps/web/app/api/listening/lessons/route.ts) | 4 | `no-unused-vars` 2<br>`no-explicit-any` 12, 13, 14 |
| [`components/listening/ListeningExerciseEngine.tsx`](../../apps/web/components/listening/ListeningExerciseEngine.tsx) | 2 | `no-explicit-any` 18, 50 |
| [`components/marketing/FloatingPopupsContainer.tsx`](../../apps/web/components/marketing/FloatingPopupsContainer.tsx) | 2 | `no-unused-vars` 11<br>`no-img-element` 250 |
| [`components/video-learning/SixSkillQuiz.tsx`](../../apps/web/components/video-learning/SixSkillQuiz.tsx) | 2 | `no-explicit-any` 208, 217 |
| [`lib/adaptive-engine.ts`](../../apps/web/lib/adaptive-engine.ts) | 2 | `no-explicit-any` 113, 458 |
| [`lib/admin-autonomous-ops-store.ts`](../../apps/web/lib/admin-autonomous-ops-store.ts) | 2 | `no-explicit-any` 41, 67 |
| [`lib/real-life-curriculum.ts`](../../apps/web/lib/real-life-curriculum.ts) | 2 | `no-unused-vars` 7<br>`no-explicit-any` 53 |
| [`lib/teacheros-api.ts`](../../apps/web/lib/teacheros-api.ts) | 2 | `no-explicit-any` 852, 869 |
| [`app/(learner)/pronunciation/page.tsx`](../../apps/web/app/%28learner%29/pronunciation/page.tsx) | 1 | `no-explicit-any` 744 |
| [`app/(public)/skills/listening/page.tsx`](../../apps/web/app/%28public%29/skills/listening/page.tsx) | 1 | `no-explicit-any` 38 |
| [`app/(teacher)/teacher/tools/page.tsx`](../../apps/web/app/%28teacher%29/teacher/tools/page.tsx) | 1 | `no-explicit-any` 43 |
| [`lib/ai-engine-store.ts`](../../apps/web/lib/ai-engine-store.ts) | 1 | `no-explicit-any` 238 |
| [`lib/lessons.ts`](../../apps/web/lib/lessons.ts) | 1 | `no-explicit-any` 24 |

## 3. Unused code (53 files)

Check for imports with side effects before removing anything. Preserve required callback arguments and verify that any apparently unused learning material is safe to remove.

| File | Count | Rule and lines |
|---|---:|---|
| [`data/skills/games/reading-odyssey-curriculum.ts`](../../apps/web/data/skills/games/reading-odyssey-curriculum.ts) | 65 | `no-unused-vars` 2049, 2059, 2061, 2071, 2073, 2083, 2085, 2095, 2097, 2107, 2109, 2119, 2121, 2131, 2133, 2143, 2145, 2155, 2157, 2169, 2171, 2181, 2183, 2193, 2195, 2205, 2207, 2217, 2219, 2229, 2231, 2241, 2243, 2253, 2255, 2265, 2267, 2277, 2279, 2291, 2293, 2303, 2305, 2315, 2317, 2327, 2329, 2339, 2341, 2351, 2353, 2363, 2365, 2375, 2377, 2387, 2389, 2399, 2401, 2418, 2906, 3471, 4015, 4204, 4403 |
| [`app/(teacher)/teacher/classes/[id]/students/[studentId]/page.tsx`](../../apps/web/app/%28teacher%29/teacher/classes/%5Bid%5D/students/%5BstudentId%5D/page.tsx) | 11 | `no-unused-vars` 4, 13, 22, 27, 38, 51, 133, 138, 139, 417, 419 |
| [`components/layout/LanguageSwitcher.tsx`](../../apps/web/components/layout/LanguageSwitcher.tsx) | 8 | `no-unused-vars` 3, 4, 5, 5, 6, 29, 29, 29 |
| [`lib/admin-academics-store.ts`](../../apps/web/lib/admin-academics-store.ts) | 5 | `no-unused-vars` 1, 1, 1, 1, 661 |
| [`lib/skills/street-vibe-engine.ts`](../../apps/web/lib/skills/street-vibe-engine.ts) | 5 | `no-unused-vars` 4, 9, 11, 15, 460 |
| [`app/(learner)/writing/page.tsx`](../../apps/web/app/%28learner%29/writing/page.tsx) | 4 | `no-unused-vars` 182, 183, 185, 187 |
| [`components/placement/LearnerTwinPreview.tsx`](../../apps/web/components/placement/LearnerTwinPreview.tsx) | 4 | `no-unused-vars` 25, 26, 27, 29 |
| [`data/skills/games/game-data.ts`](../../apps/web/data/skills/games/game-data.ts) | 4 | `no-unused-vars` 8, 16, 2475, 2580 |
| [`app/(public)/skills/listening/[lessonId]/page.tsx`](../../apps/web/app/%28public%29/skills/listening/%5BlessonId%5D/page.tsx) | 3 | `no-unused-vars` 8, 14, 31 |
| [`components/marketing/HomePage.tsx`](../../apps/web/components/marketing/HomePage.tsx) | 3 | `no-unused-vars` 13, 239, 266 |
| [`lib/ai-ops.ts`](../../apps/web/lib/ai-ops.ts) | 3 | `no-unused-vars` 106, 202, 265 |
| [`lib/dr-ops.ts`](../../apps/web/lib/dr-ops.ts) | 3 | `no-unused-vars` 114, 213, 258 |
| [`lib/teachers-fallback-data.ts`](../../apps/web/lib/teachers-fallback-data.ts) | 3 | `no-unused-vars` 2, 5, 512 |
| [`public/workers/gaze-cognitive.worker.js`](../../apps/web/public/workers/gaze-cognitive.worker.js) | 3 | `no-unused-vars` 12, 241, 241 |
| [`app/(learner)/skills/grammar-hex/adaptive-lab/page.tsx`](../../apps/web/app/%28learner%29/skills/grammar-hex/adaptive-lab/page.tsx) | 2 | `no-unused-vars` 10, 10 |
| [`app/(teacher)/teacher/online-exams/page.tsx`](../../apps/web/app/%28teacher%29/teacher/online-exams/page.tsx) | 2 | `no-unused-vars` 47, 61 |
| [`components/analytics/BoxWhiskerPlot.tsx`](../../apps/web/components/analytics/BoxWhiskerPlot.tsx) | 2 | `no-unused-vars` 38, 42 |
| [`components/classroom/ClassroomStudio.tsx`](../../apps/web/components/classroom/ClassroomStudio.tsx) | 2 | `no-unused-vars` 3, 33 |
| [`components/classroom/InClassQuizPodium.tsx`](../../apps/web/components/classroom/InClassQuizPodium.tsx) | 2 | `no-unused-vars` 3, 38 |
| [`lib/ai/neural-cdm-engine.ts`](../../apps/web/lib/ai/neural-cdm-engine.ts) | 2 | `no-unused-vars` 10, 300 |
| [`lib/bert-evaluator/math.ts`](../../apps/web/lib/bert-evaluator/math.ts) | 2 | `no-unused-vars` 1, 1 |
| [`lib/listening/audio-engine.ts`](../../apps/web/lib/listening/audio-engine.ts) | 2 | `no-unused-vars` 165, 180 |
| [`lib/platform-analytics-store.ts`](../../apps/web/lib/platform-analytics-store.ts) | 2 | `no-unused-vars` 6, 7 |
| [`public/workers/bert-evaluator.worker.js`](../../apps/web/public/workers/bert-evaluator.worker.js) | 2 | `no-unused-vars` 259, 591 |
| [`app/(learner)/path/page.tsx`](../../apps/web/app/%28learner%29/path/page.tsx) | 1 | `no-unused-vars` 17 |
| [`app/(learner)/placement/report/page.tsx`](../../apps/web/app/%28learner%29/placement/report/page.tsx) | 1 | `no-unused-vars` 15 |
| [`components/admin/MasterAdminConsole.tsx`](../../apps/web/components/admin/MasterAdminConsole.tsx) | 1 | `no-unused-vars` 36 |
| [`components/analytics/SubjectRadarChart.tsx`](../../apps/web/components/analytics/SubjectRadarChart.tsx) | 1 | `no-unused-vars` 66 |
| [`components/exam/ListeningPlayer.tsx`](../../apps/web/components/exam/ListeningPlayer.tsx) | 1 | `no-unused-vars` 3 |
| [`components/exam/MatchingQuestion.tsx`](../../apps/web/components/exam/MatchingQuestion.tsx) | 1 | `no-unused-vars` 4 |
| [`components/exam/OrderingQuestion.tsx`](../../apps/web/components/exam/OrderingQuestion.tsx) | 1 | `no-unused-vars` 4 |
| [`components/highschool/InteractiveVocabCard.tsx`](../../apps/web/components/highschool/InteractiveVocabCard.tsx) | 1 | `no-unused-vars` 344 |
| [`components/learner/path/BossGateModal.tsx`](../../apps/web/components/learner/path/BossGateModal.tsx) | 1 | `no-unused-vars` 4 |
| [`components/marketing/PublicHeader.tsx`](../../apps/web/components/marketing/PublicHeader.tsx) | 1 | `no-unused-vars` 83 |
| [`components/privacy/PrivacyOperationsDashboard.tsx`](../../apps/web/components/privacy/PrivacyOperationsDashboard.tsx) | 1 | `no-unused-vars` 11 |
| [`components/teacher/OfficialReportCardA4.tsx`](../../apps/web/components/teacher/OfficialReportCardA4.tsx) | 1 | `no-unused-vars` 4 |
| [`components/teacher/PsychometricsTab.tsx`](../../apps/web/components/teacher/PsychometricsTab.tsx) | 1 | `no-unused-vars` 605 |
| [`components/twin/TwinConstellation.tsx`](../../apps/web/components/twin/TwinConstellation.tsx) | 1 | `no-unused-vars` 26 |
| [`data/bookContents/index.ts`](../../apps/web/data/bookContents/index.ts) | 1 | `no-unused-vars` 3 |
| [`data/skills/games/continuous-dialogues.ts`](../../apps/web/data/skills/games/continuous-dialogues.ts) | 1 | `no-unused-vars` 7 |
| [`data/skills/games/grammar-aef-curriculum.ts`](../../apps/web/data/skills/games/grammar-aef-curriculum.ts) | 1 | `no-unused-vars` 1 |
| [`data/skills/games/wiretap-cipher-types.ts`](../../apps/web/data/skills/games/wiretap-cipher-types.ts) | 1 | `no-unused-vars` 1 |
| [`data/skills/games/writing-clue-curriculum.ts`](../../apps/web/data/skills/games/writing-clue-curriculum.ts) | 1 | `no-unused-vars` 5 |
| [`lib/admin-auth.ts`](../../apps/web/lib/admin-auth.ts) | 1 | `no-unused-vars` 110 |
| [`lib/admin-users-store.ts`](../../apps/web/lib/admin-users-store.ts) | 1 | `no-unused-vars` 224 |
| [`lib/aef-curriculum.ts`](../../apps/web/lib/aef-curriculum.ts) | 1 | `no-unused-vars` 7 |
| [`lib/ai/useGazeCognitive.ts`](../../apps/web/lib/ai/useGazeCognitive.ts) | 1 | `no-unused-vars` 3 |
| [`lib/community-moderation-store.ts`](../../apps/web/lib/community-moderation-store.ts) | 1 | `no-unused-vars` 5 |
| [`lib/dkt-engine/concepts.ts`](../../apps/web/lib/dkt-engine/concepts.ts) | 1 | `no-unused-vars` 752 |
| [`lib/interactive-lesson-engine.ts`](../../apps/web/lib/interactive-lesson-engine.ts) | 1 | `no-unused-vars` 212 |
| [`lib/skills/game-storage.ts`](../../apps/web/lib/skills/game-storage.ts) | 1 | `no-unused-vars` 8 |
| [`lib/skills/reading-adventure-storage.ts`](../../apps/web/lib/skills/reading-adventure-storage.ts) | 1 | `no-unused-vars` 6 |
| [`lib/teacher-contracts-store.ts`](../../apps/web/lib/teacher-contracts-store.ts) | 1 | `no-unused-vars` 7 |
