
export enum ModelType {
  IMAGE = "Image Generation",
  TEXT = "Text Generation",
  CODE = "Code Generation",
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  initialPrompt: string;
  modelType: ModelType;
  refinedPrompts: string[];
}

export interface FeedbackItem {
  id: string;
  timestamp: number;
  promptText: string;
  modelType: ModelType;
  feedback: 'like' | 'dislike';
}
