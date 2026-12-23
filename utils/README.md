# 工具函数库

## 目录说明

本目录用于存放公共工具函数和通用方法。

## 目录结构

```
utils/
├── request.ts       # HTTP请求封装（基于wx.request）
├── storage.ts       # 本地存储封装
├── format.ts        # 格式化工具（日期、金额等）
├── validate.ts      # 验证工具（表单验证等）
├── throttle.ts      # 节流函数
├── debounce.ts      # 防抖函数
├── image.ts         # 图片处理工具
└── common.ts        # 其他通用工具
```

## 使用规范

### 1. 函数导出规范

所有工具函数必须使用命名导出，禁止默认导出：

```typescript
// ✅ 正确
export function formatDate(date: Date): string {
  // ...
}

// ❌ 错误
export default function formatDate(date: Date): string {
  // ...
}
```

### 2. TypeScript类型要求

- 所有函数参数和返回值必须有类型定义
- 禁止使用`any`类型
- 使用泛型提升复用性

### 3. 函数单一职责

每个工具函数只做一件事，保持函数简洁：

```typescript
// ✅ 正确：单一职责
export function formatDate(date: Date): string {
  return date.toISOString();
}

export function formatTime(date: Date): string {
  return date.toTimeString();
}

// ❌ 错误：职责过多
export function formatDateTime(date: Date, includeTime: boolean): string {
  // 同时处理日期和时间
}
```

### 4. 性能优化

- 复杂计算使用Worker线程
- 高频操作使用节流/防抖
- 避免不必要的计算和循环

### 5. 错误处理

工具函数内部处理异常，不向上抛出未处理的错误：

```typescript
export function safeParseJSON<T>(str: string): T | null {
  try {
    return JSON.parse(str) as T;
  } catch {
    return null;
  }
}
```
