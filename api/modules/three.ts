/**
 * 3D相关API接口
 */

import { get, post } from "../../utils/request";
import type { PaginationParams, PaginationResponse } from "../types";
import type { ThreeModelMeta } from "../../typings/api";

/**
 * 获取3D模型列表参数
 */
export interface GetModelsParams extends PaginationParams {
  category?: string;
  keyword?: string;
}

/**
 * 获取3D模型列表
 */
export function getModelList(params: GetModelsParams): Promise<PaginationResponse<ThreeModelMeta>> {
  return get<PaginationResponse<ThreeModelMeta>>("/api/three/models", params);
}

/**
 * 获取模型详情
 */
export function getModelDetail(modelId: string): Promise<ThreeModelMeta> {
  return get<ThreeModelMeta>(`/api/three/models/${modelId}`);
}

/**
 * 获取模型下载URL
 */
export interface ModelDownloadResponse {
  url: string;
  format: "gltf" | "glb";
  sizeKB: number;
  expiresIn: number;
}

export function getModelDownloadUrl(modelId: string): Promise<ModelDownloadResponse> {
  return get<ModelDownloadResponse>(`/api/three/models/${modelId}/download`);
}

/**
 * 记录模型查看日志
 */
export interface ViewLogParams {
  modelId: string;
  duration: number; // 查看时长（秒）
}

export function recordViewLog(params: ViewLogParams): Promise<void> {
  return post<void>("/api/three/view-logs", params);
}
