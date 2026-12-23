export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface StableDiffusionTask {
  id: string;
  prompt: string;
  model: string;
  loraIds: string[];
  status: "pending" | "running" | "success" | "failed";
  createdAt: number;
  finishedAt?: number;
  imageUrl?: string;
  error?: string;
  provider?: string;
}

export interface ThreeModelMeta {
  id: string;
  name: string;
  url: string;
  format: "gltf" | "glb";
  sizeKB: number;
  hasLOD: boolean;
}
