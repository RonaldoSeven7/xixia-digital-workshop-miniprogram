/**
 * HTTP请求封装 - 企业级网络层
 * 
 * 功能特性：
 * 1. 基于wx.request的Promise封装
 * 2. 自动Token注入（从store获取）
 * 3. 统一错误处理（401/500等）
 * 4. TypeScript泛型支持
 * 5. 请求/响应拦截器
 */

import { getConfig } from "../core/config";
import { logError } from "../core/logger";
import { globalActions } from "../store/globalStore";
import type { ApiResponse } from "../typings/api";

/**
 * HTTP方法类型
 */
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

/**
 * 统一响应类型定义
 */
export interface Response<T> {
  code: number;
  data: T;
  message?: string;
}

/**
 * 请求配置选项
 */
interface RequestOptions<T> {
  url: string;
  method?: HttpMethod;
  data?: unknown;
  headers?: Record<string, string>;
  showLoading?: boolean;
  needAuth?: boolean; // 是否需要Token认证
  transformResponse?: (data: unknown) => T;
}

/**
 * 从store获取Token（需要根据实际store结构调整）
 */
function getToken(): string | null {
  try {
    // 从全局store获取token，这里需要根据实际store结构调整
    const token = wx.getStorageSync("token");
    return token || null;
  } catch {
    return null;
  }
}

/**
 * 清除Token并跳转登录页
 */
function handleUnauthorized(): void {
  // 清除本地Token
  try {
    wx.removeStorageSync("token");
    // 清除store中的用户信息
    globalActions.logout();
  } catch (err) {
    logError("清除Token失败", err);
  }

  // 跳转到登录页（需要根据实际页面路径调整）
  wx.reLaunch({
    url: "/pages/index/index"
  });
}

/**
 * 处理500错误
 */
function handleServerError(message?: string): void {
  const errorMsg = message || "服务器异常，请稍后重试";
  wx.showToast({
    title: errorMsg,
    icon: "none",
    duration: 2000
  });
  
  // 记录错误堆栈
  logError("服务器错误", {
    message: errorMsg,
    timestamp: Date.now()
  });
}

/**
 * 统一错误处理
 */
function handleError(error: unknown, url: string): void {
  if (error instanceof Error) {
    logError(`请求失败: ${url}`, {
      message: error.message,
      stack: error.stack
    });
  } else {
    logError(`请求失败: ${url}`, error);
  }
}

/**
 * HTTP请求封装
 * 
 * @template T 响应数据类型
 * @param options 请求配置
 * @returns Promise<T>
 * 
 * @example
 * ```typescript
 * interface UserInfo {
 *   id: string;
 *   name: string;
 * }
 * 
 * const userInfo = await request<UserInfo>({
 *   url: '/api/user/info',
 *   method: 'GET'
 * });
 * ```
 */
export function request<T = unknown>(options: RequestOptions<T>): Promise<T> {
  const { baseUrl, env } = getConfig();
  const {
    url,
    method = "GET",
    data,
    headers = {},
    showLoading = true,
    needAuth = true,
    transformResponse
  } = options;

  // 显示Loading
  if (showLoading) {
    globalActions.showLoading();
  }

  // 请求拦截器：注入Token
  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers
  };

  if (needAuth) {
    const token = getToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  return new Promise<T>((resolve, reject) => {
    wx.request<ApiResponse<unknown>>({
      url: `${baseUrl}${url}`,
      method,
      data,
      header: requestHeaders,
      success(res) {
        // 响应拦截器：统一处理状态码
        const statusCode = res.statusCode;

        // 401未授权：清除Token并跳转登录
        if (statusCode === 401) {
          handleUnauthorized();
          reject(new Error("未授权，请重新登录"));
          return;
        }

        // 500服务器错误：显示友好提示并记录日志
        if (statusCode === 500) {
          const body = res.data;
          handleServerError(body?.message);
          reject(new Error(body?.message || "服务器错误"));
          return;
        }

        // 其他错误状态码
        if (statusCode < 200 || statusCode >= 300) {
          const body = res.data;
          const errorMsg = body?.message || `请求失败(${statusCode})`;
          wx.showToast({
            title: errorMsg,
            icon: "none"
          });
          reject(new Error(errorMsg));
          return;
        }

        // 成功响应处理
        const body = res.data;
        if (body.code === 0) {
          const result = transformResponse
            ? transformResponse(body.data)
            : (body.data as T);
          resolve(result);
        } else {
          // 业务错误码处理
          const errorMsg = body.message || "请求失败";
          wx.showToast({
            title: errorMsg,
            icon: "none"
          });
          reject(new Error(errorMsg));
        }
      },
      fail(err) {
        // 网络错误处理
        handleError(err, url);
        wx.showToast({
          title: "网络异常，请检查网络连接",
          icon: "none"
        });
        reject(err);
      },
      complete() {
        // 隐藏Loading
        if (showLoading) {
          globalActions.hideLoading();
        }
      }
    });
  });
}

/**
 * GET请求封装
 */
export function get<T = unknown>(
  url: string,
  params?: unknown,
  options?: Omit<RequestOptions<T>, "url" | "method" | "data">
): Promise<T> {
  return request<T>({
    url,
    method: "GET",
    data: params,
    ...options
  });
}

/**
 * POST请求封装
 */
export function post<T = unknown>(
  url: string,
  data?: unknown,
  options?: Omit<RequestOptions<T>, "url" | "method" | "data">
): Promise<T> {
  return request<T>({
    url,
    method: "POST",
    data,
    ...options
  });
}

/**
 * PUT请求封装
 */
export function put<T = unknown>(
  url: string,
  data?: unknown,
  options?: Omit<RequestOptions<T>, "url" | "method" | "data">
): Promise<T> {
  return request<T>({
    url,
    method: "PUT",
    data,
    ...options
  });
}

/**
 * DELETE请求封装
 */
export function del<T = unknown>(
  url: string,
  params?: unknown,
  options?: Omit<RequestOptions<T>, "url" | "method" | "data">
): Promise<T> {
  return request<T>({
    url,
    method: "DELETE",
    data: params,
    ...options
  });
}
