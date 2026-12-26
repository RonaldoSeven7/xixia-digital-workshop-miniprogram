# 西夏文化数字工坊 - 微信小程序

## 项目简介

基于微信小程序原生框架开发的模块化应用，采用 TypeScript 严格模式，参考常见小程序分层架构规范组织代码。

## 技术栈

- **核心框架**：原生微信小程序（WXML/WXSS）+ TypeScript严格模式
- **状态管理**：MobX-miniprogram
- **样式方案**：SCSS预处理器（需构建工具编译）
- **3D渲染**：Three.js/WebGL + 微信原生3D渲染能力
- **AI集成**：Stable Diffusion API对接 + LoRA模型微调接口

## 项目结构

```
├── api/                    # API接口层
│   ├── modules/           # 按业务模块划分的接口
│   ├── types.ts           # API类型定义
│   └── index.ts           # 统一导出
├── assets/                # 静态资源
│   ├── images/           # 图片资源
│   ├── icons/            # 图标资源
│   └── fonts/            # 字体文件
├── behaviors/            # 可复用逻辑模块
│   ├── loading.ts        # Loading状态管理
│   ├── form.ts           # 表单处理
│   ├── pagination.ts     # 分页逻辑
│   └── share.ts          # 分享功能
├── components/           # 通用UI组件库
│   ├── common/          # 基础组件
│   ├── business/        # 业务组件
│   └── layout/          # 布局组件
├── core/                 # 核心基础设施
│   ├── config.ts        # 配置管理
│   ├── http.ts          # HTTP客户端（已迁移至utils/request.ts）
│   ├── logger.ts        # 日志系统
│   └── worker/          # Worker线程
├── pages/                # 主包页面
│   ├── index/           # 首页
│   └── my/              # 我的页面
├── store/                # 状态管理
│   ├── globalStore.ts   # 全局状态
│   ├── aigcStore.ts     # AIGC业务状态
│   └── threeStore.ts    # 3D业务状态
├── styles/               # 样式系统
│   ├── variables.scss   # 设计变量（西夏文化主题）
│   ├── mixins.scss      # 样式混合
│   └── util.wxss        # 原子类工具
├── subpackages/          # 分包
│   ├── aigc/           # AIGC业务分包
│   ├── three/          # 3D业务分包
│   └── common/         # 公共组件分包
├── typings/             # TypeScript类型定义
│   ├── api.ts          # API类型
│   └── store.ts        # Store类型
└── utils/               # 工具函数库
    ├── request.ts      # HTTP请求封装（模块化）
    ├── storage.ts      # 本地存储封装
    ├── format.ts       # 格式化工具
    ├── validate.ts     # 验证工具
    ├── throttle.ts     # 节流函数
    ├── debounce.ts     # 防抖函数
    └── common.ts       # 通用工具
```

## 核心特性

### 1. 模块化网络层封装

- ✅ 基于wx.request的Promise封装
- ✅ 自动Token注入（从store获取）
- ✅ 统一错误处理（401/500等）
- ✅ TypeScript泛型支持
- ✅ 请求/响应拦截器

**使用示例：**

```typescript
import { get, post } from '@/utils/request';
import type { UserInfo } from '@/api/modules/user';

// GET请求
const userInfo = await get<UserInfo>('/api/user/info');

// POST请求
const result = await post('/api/user/login', {
  username: 'xxx',
  password: 'xxx'
}, {
  needAuth: false // 登录接口不需要Token
});
```

### 2. 设计系统（西夏文化主题）

配色方案：
- 主色调：土黄(#D4A373)、青绿(#A7C4BC)、深褐(#6B4F4F)
- 辅助色：完整的衍生色阶
- 功能色：成功/警告/错误/信息

**使用示例：**

```scss
// 在组件wxss中使用（需编译SCSS）
@import '../../styles/variables.scss';

.my-component {
  background-color: $color-primary;
  color: $text-color-primary;
  padding: $spacing-md;
  border-radius: $border-radius-md;
  @include card-shadow;
}
```

### 3. Behaviors可复用逻辑

提供Loading、表单、分页、分享等通用逻辑：

```typescript
// pages/index/index.ts
import { loadingBehavior } from '../../behaviors/loading';
import { paginationBehavior } from '../../behaviors/pagination';

Page({
  behaviors: [loadingBehavior, paginationBehavior],
  
  async onLoad() {
    await this.withLoading(async () => {
      // 业务逻辑
    });
  }
});
```

### 4. 状态管理（MobX）

```typescript
import { createStoreBindings } from 'mobx-miniprogram-bindings';
import { globalStore, globalActions } from '../../store/globalStore';

Page({
  storeBindings: {} as WechatMiniprogram.IAnyObject,
  
  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store: globalStore,
      fields: ['user.id', 'user.nickname'],
      actions: ['setUser', 'logout']
    });
  }
});
```

## 开发规范

### TypeScript严格模式

- ✅ 禁止使用`any`类型
- ✅ 所有接口必须有完整TS类型定义
- ✅ 启用strictNullChecks和noImplicitAny

### 代码质量

- ✅ 组件解耦度≥90%
- ✅ 单一组件文件不超过300行
- ✅ 所有异步操作必须有Loading状态管理
- ✅ 统一错误处理

### 性能优化

- ✅ 主包体积控制在1MB以内
- ✅ 使用分包加载策略
- ✅ 首屏加载时间≤800ms
- ✅ 实现骨架屏方案
- ✅ 图片资源使用WebP格式+懒加载

## 环境配置

### 开发环境

1. 安装微信开发者工具
2. 配置TypeScript编译（微信开发者工具已内置支持）
3. 如需使用SCSS，需要配置构建工具（如gulp、webpack等）

### 环境变量

在`core/config.ts`中配置：

```typescript
export function getConfig(): AppConfig {
  const env: AppConfig["env"] = process.env.NODE_ENV === 'production' ? 'prod' : 'dev';
  const baseUrl = env === 'dev' 
    ? 'https://api-dev.example.com' 
    : 'https://api.example.com';
  return { baseUrl, env };
}
```

## 构建与部署

### 开发模式

1. 使用微信开发者工具打开项目
2. 配置AppID（测试号或正式号）
3. 点击"编译"开始开发

### 生产构建

1. 确保所有代码通过ESLint检查
2. 运行TypeScript类型检查
3. 上传代码到微信后台
4. 提交审核

## 注意事项

1. **SCSS编译**：微信小程序原生不支持SCSS，需要使用构建工具编译为wxss
2. **分包限制**：单个分包不超过2MB，所有分包总和不超过20MB
3. **基础库版本**：必须通过微信基础库1.9.0+兼容测试
4. **Token管理**：Token存储在本地Storage，401错误会自动清除并跳转登录

## 相关文档

- [API接口文档](./api/README.md)
- [组件开发规范](./components/README.md)
- [Behaviors使用指南](./behaviors/README.md)
- [工具函数库](./utils/README.md)
- [状态管理](./store/README.md)
- [静态资源管理](./assets/README.md)

## 许可证

企业内部项目，禁止外传。

## 第三方 3D 依赖说明（Three.js）

- 归集公开副本已剥离 `utils/three/` 目录下约 863 个第三方 Three.js 官方 `examples` 文件，避免将大体积第三方源码混入个人仓库。
- 如需本地运行 3D 展馆子包，请自行安装 Three.js（或按项目小程序适配层 `utils/adapter/` 要求将所需模块放入 `utils/three/`）并在微信开发者工具中执行 **工具 → 构建 npm**。
- `core/config.ts` 当前使用占位域名 `https://api.example.com`，需按实际后端地址替换。

## 后续展望 / Future Work

- 补充微信开发者工具模拟器脱敏运行截图（首页、列表、3D 展品预览页）。
- 完善 `package.json` 中的自动化脚本与 Three.js 依赖安装说明。
- 对接真实后端接口或提供完整本地 Mock 数据层。
