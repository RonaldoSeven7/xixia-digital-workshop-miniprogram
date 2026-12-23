# 通用UI组件库

## 目录说明

本目录用于存放可复用的UI组件，按功能模块分目录组织。

## 目录结构

```
components/
├── common/          # 通用基础组件
│   ├── button/      # 按钮组件
│   ├── input/       # 输入框组件
│   └── dialog/      # 对话框组件
├── business/        # 业务组件
│   ├── aigc-card/   # AIGC卡片组件
│   └── model-viewer/# 3D模型查看器组件
└── layout/          # 布局组件
    ├── header/      # 头部组件
    └── footer/      # 底部组件
```

## 组件开发规范

### 1. 组件结构

每个组件必须包含以下文件：
```
component-name/
├── index.ts         # 组件逻辑（TypeScript）
├── index.wxml       # 组件模板
├── index.wxss       # 组件样式
├── index.json       # 组件配置
└── types.ts         # 组件类型定义（可选）
```

### 2. Props类型定义

所有组件props必须使用TypeScript严格类型：

```typescript
// types.ts
export interface ButtonProps {
  text: string;
  type?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
}

// index.ts
Component<{}, ButtonProps>({
  properties: {
    text: {
      type: String,
      required: true
    },
    type: {
      type: String,
      value: 'primary'
    },
    disabled: {
      type: Boolean,
      value: false
    }
  },
  // ...
});
```

### 3. 组件解耦度要求

- UI组件解耦度≥90%
- 单一组件文件不超过300行
- 组件间依赖最小化

### 4. 样式规范

- 使用`styles/variables.scss`中的设计变量
- 组件样式独立，不污染全局
- 支持主题定制（通过CSS变量）

### 5. 使用示例

```json
// 页面json配置
{
  "usingComponents": {
    "custom-button": "/components/common/button/index"
  }
}
```

```xml
<!-- 页面wxml使用 -->
<custom-button text="确认" type="primary" bind:click="handleClick" />
```
