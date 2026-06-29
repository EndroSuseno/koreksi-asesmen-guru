export interface MainIssue {
  title: string;
  description: string;
}

export interface ActionPlanStep {
  id: number;
  task: string;
  duration: string;
  priority: "High" | "Medium" | "Low";
  completed: boolean;
}

export interface StorageSuggestion {
  item: string;
  purpose: string;
  placement: string;
}

export interface RoomAnalysis {
  organizationScore: number;
  cleanlinessStatus: string;
  detectedItems: string[];
  mainIssues: MainIssue[];
  actionPlan: ActionPlanStep[];
  storageSuggestions: StorageSuggestion[];
  zenVibe: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  createdAt: string;
}

export interface Room {
  id: string;
  name: string;
  roomType: string;
  imageUrl: string; // Base64 representation of room photo
  createdAt: string;
  analysis: RoomAnalysis;
  chatHistory: ChatMessage[];
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  iconName: string;
  difficulty: "Easy" | "Medium" | "Hard";
}
