export interface VideoPromptState {
  subject: string | null;
  environment: string | null;
  style: string | null;
  camera_movement: string | null;
  motion_rhythm: string | null;
  lighting: string | null;
  color_tone: string | null;
  mood: string | null;
  duration: string | null;
  aspect_ratio: string | null;
  complexity_level: string | null;
  platform: string | null;
  safety_level: "low" | "medium" | "high";
}

export type SafetyLevel = "low" | "medium" | "high";
export type UserType = "beginner" | "professional";

export interface Question {
  id: string;
  text: string;
  options: {
    label: string;
    description: string;
    value: string;
  }[];
  field: keyof VideoPromptState | 'safety_clarification';
}

export interface ConversationState {
  currentStep: 'user_type_selection' | 'safety_scan' | 'info_collection' | 'prompt_generation';
  questionsAsked: number;
  currentQuestionIndex: number;
  isSafetyClarificationDone: boolean;
  userType: UserType | null;
}
