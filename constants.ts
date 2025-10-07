
import { ModelType } from "./types";

export const MODEL_TYPE_OPTIONS: { value: ModelType; label: string }[] = [
  { value: ModelType.TEXT, label: "Text Generation (GPT-style)" },
  { value: ModelType.IMAGE, label: "Image Generation (Midjourney, etc.)" },
  { value: ModelType.CODE, label: "Code Generation" },
];
