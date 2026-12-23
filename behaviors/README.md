# Behaviors 可复用逻辑模块

## 目录说明

本目录用于存放可复用的页面/组件逻辑，采用Composition API风格组织，提升代码复用性。

## 目录结构

```
behaviors/
├── loading.ts       # Loading状态管理
├── form.ts          # 表单处理逻辑
├── pagination.ts    # 分页逻辑
├── share.ts         # 分享功能
└── auth.ts          # 认证相关逻辑
```

## 使用规范

### 1. Behavior定义规范

所有Behavior必须使用TypeScript严格类型：

```typescript
// behaviors/loading.ts
export const loadingBehavior = Behavior({
  data: {
    loading: false
  },
  methods: {
    showLoading() {
      this.setData({ loading: true });
    },
    hideLoading() {
      this.setData({ loading: false });
    }
  }
});
```

### 2. 页面中使用

```typescript
// pages/index/index.ts
import { loadingBehavior } from '../../behaviors/loading';

Page({
  behaviors: [loadingBehavior],
  
  onLoad() {
    this.showLoading();
    // 业务逻辑
    this.hideLoading();
  }
});
```

### 3. 组件中使用

```typescript
// components/xxx/index.ts
import { loadingBehavior } from '../../behaviors/loading';

Component({
  behaviors: [loadingBehavior],
  // ...
});
```

### 4. 组合式使用

多个Behavior可以组合使用：

```typescript
import { loadingBehavior } from '../../behaviors/loading';
import { formBehavior } from '../../behaviors/form';

Page({
  behaviors: [loadingBehavior, formBehavior],
  // ...
});
```

### 5. 类型安全

Behavior的方法和属性必须提供类型定义，确保TypeScript类型检查通过。
