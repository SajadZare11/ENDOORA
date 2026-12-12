export type FormFieldType =
  | "text"
  | "textarea"
  | "radio"
  | "checkbox"
  | "select"
  | "rating"
  | "voice_recording"
  | "file_upload"
  | "phone"
  | "email"
  | "date";

export interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  placeholder?: string;
  helpText?: string;
  isRequired: boolean;
  options?: string[]; // For radio, checkbox, select
  defaultValue?: string | number;
  maxFileSizeMb?: number; // For file_upload
  maxRecordingSeconds?: number; // For voice_recording (e.g. 120s)
}

export interface FormAutomationConfig {
  telegramEnabled: boolean;
  telegramChatId: string;
  telegramBotToken?: string;
  smsEnabled: boolean;
  smsTemplate: string;
  webhookEnabled: boolean;
  webhookUrl: string;
  webhookSecret?: string;
  webhookHeaders?: Record<string, string>;
}

export interface CustomDynamicForm {
  id: string;
  slug: string;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  coverBannerUrl?: string;
  status: "published" | "draft" | "closed";
  fields: FormField[];
  automations: FormAutomationConfig;
  submissionCount: number;
  viewCount: number;
  maxSubmissions?: number;
  deadlineIso?: string;
  successMessageFa: string;
  redirectUrl?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface FormSubmissionRecord {
  id: string;
  formId: string;
  formSlug: string;
  submittedAt: string;
  attachments: Record<string, string>;
  respondentEmail?: string;
  respondentPhone?: string;
  answers: Record<string, string | number | string[]>;
  webhookStatus: "success" | "failed" | "skipped";
  telegramStatus: "sent" | "failed" | "skipped";
  smsStatus: "sent" | "failed" | "skipped";
}
