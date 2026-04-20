export type Provider = "gemini" | "claude";

export interface StyleBreakdown {
  renderingTechnique: string;
  colorPalette: string;
  lighting: string;
  lineWork: string;
  texture: string;
  aesthetic: string;
}

export interface AnalysisResult {
  stylePrompt: string;
  breakdown: StyleBreakdown;
  provider?: Provider;
}

export interface GenerationResult {
  imageUrl: string;
  stylePromptUsed: string;
}

export interface TextToImageResult {
  imageUrl: string;
  promptUsed: string;
}

export interface StylePreset {
  id: string;
  name: string;
  stylePrompt: string;
  breakdown: StyleBreakdown;
  createdAt: string;
}
