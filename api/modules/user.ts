/**
 * 用户相关API接口
 */

import { get, post, put } from "../../utils/request";

/**
 * 用户信息
 */
export interface UserInfo {
  id: string;
  nickname: string;
  avatarUrl: string;
  email?: string;
  phone?: string;
  createdAt: number;
}

/**
 * 登录参数
 */
export interface LoginParams {
  username: string;
  password: string;
}

/**
 * 登录响应
 */
export interface LoginResponse {
  token: string;
  userInfo: UserInfo;
  expiresIn: number;
}

/**
 * 更新用户信息参数
 */
export interface UpdateUserParams {
  nickname?: string;
  avatarUrl?: string;
  email?: string;
  phone?: string;
}

/**
 * 获取用户信息
 */
export function getUserInfo(): Promise<UserInfo> {
  return get<UserInfo>("/api/user/info");
}

/**
 * 用户登录
 */
export function login(params: LoginParams): Promise<LoginResponse> {
  return post<LoginResponse>("/api/user/login", params, {
    needAuth: false // 登录接口不需要Token
  });
}

/**
 * 用户登出
 */
export function logout(): Promise<void> {
  return post<void>("/api/user/logout");
}

/**
 * 更新用户信息
 */
export function updateUserInfo(params: UpdateUserParams): Promise<UserInfo> {
  return put<UserInfo>("/api/user/info", params);
}
