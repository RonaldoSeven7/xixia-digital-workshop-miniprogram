# API 接口层

## 目录说明

本目录用于存放所有网络请求接口的定义和调用逻辑。

## 目录结构

```
api/
├── modules/          # 按业务模块划分的接口文件
│   ├── user.ts      # 用户相关接口
│   ├── aigc.ts      # AIGC相关接口
│   └── three.ts     # 3D相关接口
├── types.ts         # API相关的TypeScript类型定义
└── index.ts         # 统一导出入口
```

## 使用规范

### 1. 接口定义规范

所有接口必须使用TypeScript严格类型定义：

```typescript
import { request } from '../utils/request';
import type { ApiResponse } from '../typings/api';

// 定义请求参数类型
interface GetUserInfoParams {
  userId: string;
}

// 定义响应数据类型
interface UserInfo {
  id: string;
  nickname: string;
  avatarUrl: string;
}

// 导出接口函数
export function getUserInfo(params: GetUserInfoParams) {
  return request<UserInfo>({
    url: '/api/user/info',
    method: 'GET',
    data: params
  });
}
```

### 2. 错误处理

- 所有接口错误由`utils/request.ts`统一处理
- 业务层只需处理成功响应数据
- 401错误会自动跳转登录页
- 500错误会显示友好提示并记录日志

### 3. 模块划分原则

- 按业务领域划分模块（user/aigc/three等）
- 每个模块文件不超过300行
- 相关接口放在同一模块文件中

### 4. 类型导出

所有接口类型统一从`api/types.ts`导出，便于复用。
