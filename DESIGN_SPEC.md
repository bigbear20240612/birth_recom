# 生日提醒助手 - 设计规范文档

## 1. 设计策略概览

### 1.1 设计理念
**温暖关怀 · 简约智能**
- 以温暖的情感连接为核心，体现对人际关系的珍视
- 简约现代的界面设计，突出功能的易用性和清晰度
- 智能化的交互体验，减少用户操作负担

### 1.2 视觉风格定位
- **风格：** 简约现代，温暖亲和
- **调性：** 专业可靠，温馨贴心
- **特色：** 清晰层次，情感化设计

## 2. 色彩方案

### 2.1 主色调系统

#### 浅色模式
```css
/* 主品牌色 */
--primary-color: #6366F1;           /* 温和的紫蓝色，专业且温暖 */
--primary-hover: #4F46E5;           /* 主色悬浮态 */
--primary-light: #E0E7FF;           /* 主色浅色背景 */

/* 辅助色彩 */
--secondary-color: #F59E0B;         /* 温暖橙色，用于重要提醒 */
--success-color: #10B981;           /* 成功绿色 */
--warning-color: #F59E0B;           /* 警告橙色 */
--error-color: #EF4444;             /* 错误红色 */

/* 中性色系 */
--gray-50: #F9FAFB;
--gray-100: #F3F4F6;
--gray-200: #E5E7EB;
--gray-300: #D1D5DB;
--gray-400: #9CA3AF;
--gray-500: #6B7280;
--gray-600: #4B5563;
--gray-700: #374151;
--gray-800: #1F2937;ji'xjix
--gray-900: #111827;

/* 背景色系 */
--bg-primary: #FFFFFF;
--bg-secondary: #F9FAFB;
--bg-tertiary: #F3F4F6;
--surface-color: #FFFFFF;
```

#### 深色模式
```css
/* 主品牌色（深色模式调整） */
--primary-color: #818CF8;           /* 深色模式下稍微提亮 */
--primary-hover: #6366F1;
--primary-light: #312E81;

/* 背景色系（深色） */
--bg-primary: #111827;
--bg-secondary: #1F2937;
--bg-tertiary: #374151;
--surface-color: #1F2937;

/* 文字色调整 */
--text-primary: #F9FAFB;
--text-secondary: #D1D5DB;
--text-tertiary: #9CA3AF;
```

### 2.2 语义化色彩
```css
/* 生日相关 */
--birthday-today: #F59E0B;          /* 今日生日-温暖橙 */
--birthday-soon: #6366F1;           /* 即将到来-主色 */
--birthday-passed: #9CA3AF;         /* 已过生日-中性灰 */

/* 关系亲密度 */
--intimacy-high: #EF4444;           /* 高亲密度-暖红 */
--intimacy-medium: #F59E0B;         /* 中亲密度-橙色 */
--intimacy-low: #6B7280;            /* 低亲密度-中性 */
```

## 3. 字体规范

### 3.1 字体系统
```css
/* 主字体栈 */
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;

/* 等宽字体 */
--font-mono: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
```

### 3.2 字号体系
```css
/* 标题系列 */
--text-4xl: 36px;    /* 主标题 */
--text-3xl: 30px;    /* 二级标题 */
--text-2xl: 24px;    /* 三级标题 */
--text-xl: 20px;     /* 四级标题 */
--text-lg: 18px;     /* 大号文本 */

/* 正文系列 */
--text-base: 16px;   /* 基础正文 */
--text-sm: 14px;     /* 小号正文 */
--text-xs: 12px;     /* 辅助信息 */

/* 行高 */
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.75;
```

### 3.3 字重规范
```css
--font-weight-light: 300;
--font-weight-normal: 400;
--font-weight-medium: 500;
--font-weight-semibold: 600;
--font-weight-bold: 700;
```

## 4. 间距系统

### 4.1 基础间距
```css
/* 8px基础网格系统 */
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### 4.2 组件间距规范
- **卡片内边距：** 24px
- **页面边距：** 20px (移动端) / 40px (桌面端)
- **元素间距：** 16px (相关元素) / 32px (不同区块)
- **按钮内边距：** 12px 24px (小) / 16px 32px (大)

## 5. 圆角与阴影

### 5.1 圆角系统
```css
--radius-sm: 6px;     /* 小元素 */
--radius-base: 8px;   /* 基础圆角 */
--radius-md: 12px;    /* 卡片圆角 */
--radius-lg: 16px;    /* 大卡片 */
--radius-xl: 20px;    /* 特殊容器 */
--radius-full: 9999px; /* 圆形元素 */
```

### 5.2 阴影系统
```css
/* 浅色模式阴影 */
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--shadow-base: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);

/* 深色模式阴影 */
--shadow-dark: 0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2);
```

## 6. 组件设计规范

### 6.1 按钮组件
```css
/* 主要按钮 */
.btn-primary {
  background: var(--primary-color);
  color: white;
  padding: 12px 24px;
  border-radius: var(--radius-base);
  font-weight: var(--font-weight-medium);
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

/* 次要按钮 */
.btn-secondary {
  background: transparent;
  color: var(--primary-color);
  border: 1px solid var(--primary-color);
  padding: 12px 24px;
  border-radius: var(--radius-base);
}

/* 文本按钮 */
.btn-text {
  background: transparent;
  color: var(--gray-600);
  padding: 8px 16px;
  border-radius: var(--radius-sm);
}
```

### 6.2 卡片组件
```css
.card {
  background: var(--surface-color);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-base);
  border: 1px solid var(--gray-200);
}

.card-compact {
  padding: 16px;
  border-radius: var(--radius-base);
}

.card-hover {
  transition: all 0.2s ease;
}

.card-hover:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}
```

### 6.3 输入框组件
```css
.input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-base);
  font-size: var(--text-base);
  transition: border-color 0.2s ease;
}

.input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.input-label {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-weight-medium);
  color: var(--gray-700);
  margin-bottom: 6px;
}
```

### 6.4 徽章组件
```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-medium);
}

.badge-primary {
  background: var(--primary-light);
  color: var(--primary-color);
}

.badge-warning {
  background: #FEF3C7;
  color: #92400E;
}
```

## 7. 页面布局设计

### 7.1 整体布局结构
```
┌─────────────────────────────────────────┐
│                头部导航                 │
├─────────────────────────────────────────┤
│                                         │
│              主内容区域                 │
│                                         │
└─────────────────────────────────────────┘
```

### 7.2 首页布局
```
┌─────────────────────────────────────────┐
│         生日提醒助手 [设置图标]         │
├─────────────────────────────────────────┤
│  今日生日 (2)                           │
│  ┌─────┐ 张三 生日快乐! 🎂              │
│  │头像 │ 今天是他的25岁生日              │
│  └─────┘ [发送祝福]                     │
├─────────────────────────────────────────┤
│  即将到来的生日                         │
│  ┌─────────────┐ ┌─────────────┐       │
│  │李四         │ │王五         │       │
│  │1天后        │ │3天后        │       │
│  │头像 + 信息  │ │头像 + 信息  │       │
│  └─────────────┘ └─────────────┘       │
├─────────────────────────────────────────┤
│  [查看日历视图] [管理联系人] [添加联系人] │
└─────────────────────────────────────────┘
```

### 7.3 联系人管理页布局
```
┌─────────────────────────────────────────┐
│ ← 联系人管理    [搜索框]    [添加]      │
├─────────────────────────────────────────┤
│ 分组筛选: [全部] [家人] [朋友] [同事]    │
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ 头像  张三                    [编辑] │ │
│ │       生日: 12月25日 (30天后)       │ │
│ │       关系: 朋友  亲密度: ★★★       │ │
│ └─────────────────────────────────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ 头像  李四                    [编辑] │ │
│ │       生日: 1月15日 (已过)          │ │
│ │       关系: 家人  亲密度: ★★★★★   │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### 7.4 添加联系人页布局
```
┌─────────────────────────────────────────┐
│ ← 添加联系人              [保存] [取消]  │
├─────────────────────────────────────────┤
│ 基本信息                                │
│ ┌─────────┐                             │
│ │ 添加头像 │  姓名: [输入框]             │
│ │   图标   │                             │
│ └─────────┘  备注: [输入框]             │
├─────────────────────────────────────────┤
│ 生日信息                                │
│ 生日日期: [日期选择器]                  │
│ □ 农历生日                              │
│ 提前提醒: [下拉选择] 1天前              │
├─────────────────────────────────────────┤
│ 关系标签                                │
│ [家人] [朋友] [同事] [其他]              │
│ 自定义标签: [输入框]                    │
│                                         │
│ 亲密度评分: ★★★☆☆                    │
└─────────────────────────────────────────┘
```

## 8. 交互规范

### 8.1 交互反馈
- **按钮点击：** 轻微下沉效果 + 颜色变化
- **卡片悬浮：** 上移2px + 阴影加深
- **表单聚焦：** 边框高亮 + 阴影光圈
- **加载状态：** 骨架屏 + 渐显动画

### 8.2 过渡动画
```css
/* 标准过渡 */
.transition-standard {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 缓入过渡 */
.transition-ease-in {
  transition: all 0.3s cubic-bezier(0.4, 0, 1, 1);
}

/* 弹性过渡 */
.transition-bounce {
  transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}
```

### 8.3 手势交互
- **左滑删除：** 联系人列表项支持左滑显示删除按钮
- **下拉刷新：** 首页支持下拉刷新更新生日信息
- **长按操作：** 长按联系人头像快速编辑

### 8.4 状态反馈
```css
/* 成功状态 */
.status-success {
  background: #D1FAE5;
  color: #065F46;
  border-left: 4px solid var(--success-color);
}

/* 警告状态 */
.status-warning {
  background: #FEF3C7;
  color: #92400E;
  border-left: 4px solid var(--warning-color);
}

/* 错误状态 */
.status-error {
  background: #FEE2E2;
  color: #991B1B;
  border-left: 4px solid var(--error-color);
}
```

## 9. 响应式设计

### 9.1 断点系统
```css
/* 移动端优先的断点 */
--breakpoint-sm: 640px;   /* 大手机 */
--breakpoint-md: 768px;   /* 平板 */
--breakpoint-lg: 1024px;  /* 小桌面 */
--breakpoint-xl: 1280px;  /* 大桌面 */
```

### 9.2 响应式规则
```css
/* 移动端 (默认) */
.container {
  padding: 16px;
  max-width: 100%;
}

/* 平板端 */
@media (min-width: 768px) {
  .container {
    padding: 24px;
    max-width: 720px;
    margin: 0 auto;
  }
  
  .grid-2-cols {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
}

/* 桌面端 */
@media (min-width: 1024px) {
  .container {
    padding: 32px;
    max-width: 960px;
  }
  
  .grid-3-cols {
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }
}
```

### 9.3 移动端适配
- **触摸区域：** 最小44px × 44px
- **字体大小：** 移动端最小16px避免缩放
- **输入框：** 足够大的触摸区域，避免误触
- **导航：** 底部导航或汉堡菜单

## 10. 图标系统

### 10.1 图标规范
- **风格：** 线性图标，2px描边
- **大小：** 16px / 20px / 24px / 32px
- **色彩：** 跟随文本颜色或使用主题色

### 10.2 常用图标清单
```
🎂 生日 - birthday
👤 联系人 - person
📅 日历 - calendar
⚙️ 设置 - settings
➕ 添加 - add
✏️ 编辑 - edit
🗑️ 删除 - delete
🔍 搜索 - search
📝 备注 - note
❤️ 收藏 - favorite
🔔 提醒 - notification
📲 分享 - share
```

## 11. 微交互细节

### 11.1 生日提醒卡片
- **今日生日：** 闪烁动画 + 彩色边框
- **即将到来：** 倒计时数字跳动效果
- **生日头像：** 圆形头像 + 生日帽装饰

### 11.2 表单验证
- **实时验证：** 输入时即时反馈
- **错误提示：** 红色边框 + 下方错误文本
- **成功提示：** 绿色勾号 + 成功文本

### 11.3 加载动画
```css
/* 骨架屏动画 */
.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

## 12. 深浅主题切换

### 12.1 主题切换组件
```css
.theme-toggle {
  position: relative;
  width: 60px;
  height: 30px;
  background: var(--gray-300);
  border-radius: 15px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.theme-toggle.dark {
  background: var(--primary-color);
}

.theme-toggle::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 26px;
  height: 26px;
  background: white;
  border-radius: 50%;
  transition: transform 0.3s ease;
}

.theme-toggle.dark::before {
  transform: translateX(30px);
}
```

### 12.2 主题适配规则
- **文本色彩：** 深浅模式下自动反转
- **背景层次：** 保持相对层次关系
- **强调色彩：** 语义化颜色保持一致
- **阴影效果：** 深色模式下适当加深

## 13. 实现指导

### 13.1 CSS架构组织
```
styles/
├── tokens/           # 设计token
│   ├── colors.css
│   ├── typography.css
│   ├── spacing.css
│   └── shadows.css
├── components/       # 组件样式
│   ├── buttons.css
│   ├── cards.css
│   ├── forms.css
│   └── badges.css
├── layouts/          # 布局样式
│   ├── grid.css
│   └── responsive.css
├── themes/           # 主题切换
│   ├── light.css
│   └── dark.css
└── main.css          # 主文件
```

### 13.2 开发最佳实践
1. **移动端优先：** 从小屏幕开始设计，渐进增强
2. **组件化开发：** 复用性高的UI组件独立开发
3. **性能优化：** 合理使用CSS动画，避免重排重绘
4. **无障碍支持：** 合理的focus状态，键盘导航支持
5. **测试验证：** 多设备多浏览器测试验证

### 13.3 代码规范
```css
/* BEM命名规范示例 */
.birthday-card {}
.birthday-card__header {}
.birthday-card__title {}
.birthday-card__date {}
.birthday-card--today {}
.birthday-card--upcoming {}

/* CSS变量使用 */
.component {
  color: var(--text-primary);
  background: var(--surface-color);
  border-radius: var(--radius-base);
  padding: var(--space-4);
}
```

## 14. 设计交付清单

### 14.1 设计资产
- [ ] 完整的设计规范文档 ✅
- [ ] 色彩系统和设计token
- [ ] 组件库设计规范
- [ ] 关键页面布局设计
- [ ] 响应式适配方案
- [ ] 交互动效规范

### 14.2 开发支持
- [ ] CSS代码架构指导
- [ ] 组件实现规范
- [ ] 浏览器兼容性说明
- [ ] 无障碍访问指导
- [ ] 性能优化建议

---

**设计规范版本：** v1.0  
**最后更新：** 2025-08-27  
**适用平台：** Web端（响应式）

该设计规范为生日提醒助手提供了完整的视觉设计指导，确保产品界面的一致性、易用性和专业性。所有设计元素都经过精心设计，既体现了现代简约的设计趋势，又融入了温暖贴心的情感化设计理念。