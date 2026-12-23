# 状态管理

## 目录说明

本目录用于存放MobX-miniprogram状态管理模块。

## 目录结构

```
store/
├── globalStore.ts   # 全局状态（UI、用户信息等）
├── aigcStore.ts     # AIGC业务状态
├── threeStore.ts    # 3D业务状态
└── index.ts         # 统一导出
```

## 使用规范

### 1. Store定义规范

所有Store必须使用TypeScript严格类型：

```typescript
import { observable, action } from 'mobx-miniprogram';
import type { UserState } from '../typings/store';

export const userStore = observable<UserState>({
  id: '',
  nickname: '',
  avatarUrl: '',
  isLoggedIn: false
});

export const userActions = {
  setUser: action((user: Partial<UserState>) => {
    Object.assign(userStore, user);
  }),
  
  logout: action(() => {
    userStore.id = '';
    userStore.nickname = '';
    userStore.avatarUrl = '';
    userStore.isLoggedIn = false;
  })
};
```

### 2. 状态可追踪

- 所有状态变更必须通过`action`包装
- 禁止直接修改observable对象
- 使用`computed`处理派生状态

### 3. 页面中使用

```typescript
import { createStoreBindings } from 'mobx-miniprogram-bindings';
import { userStore, userActions } from '../../store/globalStore';

Page({
  storeBindings: {} as WechatMiniprogram.IAnyObject,
  
  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: userStore,
      fields: ['id', 'nickname', 'isLoggedIn'],
      actions: ['setUser', 'logout']
    });
  },
  
  onUnload() {
    this.storeBindings.destroyStoreBindings();
  }
});
```

### 4. 模块化管理

- 按业务领域划分Store模块
- 避免Store之间循环依赖
- 共享状态放在`globalStore.ts`

### 5. 性能优化

- 使用`observer`组件优化渲染
- 避免在Store中存储大量数据
- 使用分页和虚拟列表处理大数据
