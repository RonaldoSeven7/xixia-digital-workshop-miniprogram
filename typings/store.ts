import type { StableDiffusionTask, ThreeModelMeta } from "./api";

export interface UiState {
  globalLoadingCount: number;
  toastMessage?: string;
}

export interface UserState {
  id: string;
  nickname: string;
  avatarUrl: string;
  isLoggedIn: boolean;
}

export interface AigcState {
  tasks: StableDiffusionTask[];
  selectedTaskId?: string;
  cacheSizeKB: number;
}

export interface ThreeState {
  currentModel?: ThreeModelMeta;
  lodLevel: 0 | 1 | 2;
  fps: number;
}

export interface RootState {
  ui: UiState;
  user: UserState;
  aigc: AigcState;
  three: ThreeState;
}
