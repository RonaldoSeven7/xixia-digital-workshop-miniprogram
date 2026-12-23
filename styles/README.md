# 样式系统

## 目录说明

本目录用于存放全局样式文件和设计系统变量。

## 文件说明

### variables.scss

设计系统变量定义，包含：

- **配色方案**：西夏文化主题（土黄、青绿、深褐）
- **字号系统**：基于14px基准的等比缩放
- **间距系统**：基于8px基准的间距变量
- **圆角、阴影、过渡动画**等设计变量

### mixins.scss

常用样式混合（Mixins），包含：

- **布局相关**：flex居中、文本省略等
- **定位相关**：绝对定位居中、固定定位全屏
- **背景相关**：背景图片覆盖、包含
- **边框相关**：1px边框解决方案
- **动画相关**：淡入淡出、滑入动画
- **硬件加速**：GPU加速优化

### util.wxss

原子类工具样式（Tailwind风格），可直接在WXML中使用。

## 使用方式

### 方式一：SCSS编译（推荐）

如果项目配置了SCSS编译工具（如gulp、webpack等），可以在组件wxss中直接使用：

```scss
// components/my-component/index.wxss
@import '../../styles/variables.scss';
@import '../../styles/mixins.scss';

.my-component {
  background-color: $color-primary;
  padding: $spacing-md;
  border-radius: $border-radius-md;
  @include flex-center;
  @include card-shadow;
}
```

### 方式二：CSS变量（小程序原生）

如果未配置SCSS编译，可以使用CSS变量（需要在app.wxss中定义）：

```css
/* app.wxss */
page {
  --color-primary: #D4A373;
  --spacing-md: 32rpx;
}

/* 组件中使用 */
.my-component {
  background-color: var(--color-primary);
  padding: var(--spacing-md);
}
```

### 方式三：原子类（直接使用）

直接使用`util.wxss`中定义的原子类：

```xml
<!-- WXML -->
<view class="flex items-center justify-center p-16">
  <text class="text-base text-primary">内容</text>
</view>
```

## 设计规范

### 配色使用原则

1. **主色调**：用于主要操作按钮、重要信息展示
2. **辅助色**：用于次要操作、背景色
3. **强调色**：用于警告、错误等特殊场景
4. **中性色**：用于文字、边框、背景

### 间距使用原则

- 使用8px基准的倍数（8px、16px、24px、32px等）
- 小程序中使用rpx单位（16rpx、32rpx、48rpx等）
- 保持视觉一致性

### 字号使用原则

- 标题使用h1-h6层级
- 正文使用基础字号（14px）
- 辅助信息使用小字号（12px）

## 注意事项

1. **SCSS编译**：微信小程序原生不支持SCSS，需要配置构建工具
2. **变量作用域**：SCSS变量只在编译时生效，运行时无法动态修改
3. **性能考虑**：避免过度使用嵌套和复杂选择器
4. **兼容性**：CSS变量需要基础库2.2.3+支持
