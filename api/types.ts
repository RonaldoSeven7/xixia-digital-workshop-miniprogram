// api/types.ts
export interface AiGenerationRequest {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  style?: string; // e.g., "xixia-mural", "ink-wash"
  inputImage?: string; // Base64 for image-to-image
}

export interface AiGenerationResponse {
  success: boolean;
  imageUrl?: string;
  error?: string;
  provider?: 'gemini' | 'jimeng';
}
