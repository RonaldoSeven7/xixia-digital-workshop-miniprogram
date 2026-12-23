/**
 * AIGC相关API接口
 */

import { get, post, del } from "../../utils/request";
import type { PaginationParams, PaginationResponse } from "../types";
import type { StableDiffusionTask } from "../../typings/api";

/**
 * 创建Stable Diffusion任务参数
 */
export interface CreateTaskParams {
  prompt: string;
  model: string;
  loraIds: string[];
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
}

/**
 * 获取任务列表参数
 */
export interface GetTasksParams extends PaginationParams {
  status?: StableDiffusionTask["status"];
}

/**
 * 创建AIGC生成任务
 */
export function createAigcTask(params: CreateTaskParams): Promise<StableDiffusionTask> {
  return post<StableDiffusionTask>("/api/aigc/tasks", params);
}

/**
 * 获取任务列表
 */
export function getTaskList(params: GetTasksParams): Promise<PaginationResponse<StableDiffusionTask>> {
  return get<PaginationResponse<StableDiffusionTask>>("/api/aigc/tasks", params);
}

/**
 * 获取任务详情
 */
export function getTaskDetail(taskId: string): Promise<StableDiffusionTask> {
  return get<StableDiffusionTask>(`/api/aigc/tasks/${taskId}`);
}

/**
 * 取消任务
 */
export function cancelTask(taskId: string): Promise<void> {
  return del<void>(`/api/aigc/tasks/${taskId}`);
}

/**
 * 获取可用模型列表
 */
export interface ModelInfo {
  id: string;
  name: string;
  description: string;
  previewUrl?: string;
}

export function getModelList(): Promise<ModelInfo[]> {
  return get<ModelInfo[]>("/api/aigc/models");
}

/**
 * 获取LoRA模型列表
 */
export interface LoRAModelInfo {
  id: string;
  name: string;
  description: string;
  previewUrl?: string;
}

export function getLoRAList(): Promise<LoRAModelInfo[]> {
  return get<LoRAModelInfo[]>("/api/aigc/lora");
}
