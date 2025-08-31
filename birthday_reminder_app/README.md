# 生日提醒助手 Flutter APP

一款基于Flutter开发的Android生日提醒应用，支持农历生日、智能祝福生成、本地存储等功能。

## ✨ 应用特色

### 🎂 核心功能
- **农历生日支持**：完整的农历与公历转换功能（1900-2100年）
- **智能提醒系统**：今日生日、即将到来的生日自动提醒
- **个性化祝福生成**：4种风格祝福模板（温馨、幽默、正式、创意）
- **联系人管理**：完整的CRUD操作，支持分组、标签、搜索
- **生日日历**：直观的日历视图，标记重要日期

### 📱 移动端特性
- **Material Design 3**：现代化的Android设计语言
- **响应式布局**：适配不同屏幕尺寸
- **本地数据库**：SQLite存储，数据安全可靠
- **推送通知**：生日提醒通知（计划中）
- **深浅主题**：支持系统主题跟随

## 🏗️ 技术架构

### 开发框架
- **Flutter 3.0+**：跨平台移动应用开发框架
- **Dart 3.0+**：现代化的编程语言
- **Material Design 3**：Google最新设计系统

### 状态管理
- **Provider**：Flutter官方推荐的状态管理方案
- **ChangeNotifier**：响应式数据更新

### 数据存储
- **SQLite**：本地关系型数据库
- **SharedPreferences**：用户偏好设置存储
- **Path Provider**：文件路径管理

### 核心依赖
```yaml
dependencies:
  flutter:
    sdk: flutter
  
  # 状态管理
  provider: ^6.1.1
  
  # 数据存储
  sqflite: ^2.3.0
  shared_preferences: ^2.2.2
  path_provider: ^2.1.1
  
  # UI组件
  table_calendar: ^3.0.9
  material_design_icons_flutter: ^7.0.7296
  
  # 通知功能
  flutter_local_notifications: ^16.3.2
  permission_handler: ^11.2.0
  
  # 工具类
  intl: ^0.19.0
  uuid: ^4.2.2
```

## 📁 项目结构

```
lib/
├── main.dart                    # 应用入口
├── models/                      # 数据模型
│   ├── contact.dart            # 联系人模型
│   └── greeting.dart           # 祝福语模型
├── services/                    # 业务服务
│   ├── database_service.dart   # 数据库服务
│   ├── birthday_service.dart   # 生日管理服务
│   └── greeting_service.dart   # 祝福生成服务
├── providers/                   # 状态管理
│   ├── contact_provider.dart   # 联系人状态
│   ├── theme_provider.dart     # 主题状态
│   └── settings_provider.dart  # 设置状态
├── screens/                     # 页面界面
│   ├── splash_screen.dart      # 启动页
│   ├── main_screen.dart        # 主界面
│   ├── home_screen.dart        # 首页
│   ├── contacts_screen.dart    # 联系人页
│   ├── greetings_screen.dart   # 祝福页
│   └── settings_screen.dart    # 设置页
├── widgets/                     # 自定义组件
│   ├── birthday_card.dart      # 生日卡片
│   └── empty_state.dart        # 空状态组件
└── utils/                      # 工具类
    ├── app_theme.dart          # 主题配置
    └── lunar_calendar.dart     # 农历转换
```

## 🚀 开发环境搭建

### 环境要求
- **Flutter SDK**: 3.0.0+
- **Dart SDK**: 3.0.0+
- **Android Studio**: 最新版本
- **Android SDK**: API Level 21+

### 快速开始

1. **克隆项目**
   ```bash
   git clone <project-url>
   cd birthday_reminder_app
   ```

2. **安装依赖**
   ```bash
   flutter pub get
   ```

3. **运行应用**
   ```bash
   flutter run
   ```

4. **构建APK**
   ```bash
   flutter build apk --release
   ```

## 📊 核心功能实现

### 1. 农历转换算法
```dart
class LunarCalendar {
  // 农历数据表：1900年到2100年
  static const List<int> _lunarData = [...];
  
  // 农历转公历
  DateTime? lunarToSolar(int lunarYear, int lunarMonth, int lunarDay) {
    // 精确的转换算法实现
  }
  
  // 公历转农历
  LunarDate? solarToLunar(DateTime solarDate) {
    // 高效的转换算法实现
  }
}
```

### 2. 数据库设计
```sql
-- 联系人表
CREATE TABLE contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  relation TEXT NOT NULL,
  birthday TEXT NOT NULL,
  isLunar INTEGER NOT NULL DEFAULT 0,
  gender TEXT,
  tags TEXT,
  notes TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 祝福语表
CREATE TABLE greetings (
  id TEXT PRIMARY KEY,
  contactId TEXT NOT NULL,
  contactName TEXT NOT NULL,
  content TEXT NOT NULL,
  template TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (contactId) REFERENCES contacts (id)
);
```

### 3. 祝福语生成引擎
```dart
class GreetingService {
  Future<String> generateGreeting(Contact contact, GreetingTemplate template) {
    // 基于联系人信息生成个性化祝福语
    // 考虑年龄、性别、关系等因素
    // 支持4种不同风格的模板
  }
}
```

## 🎨 设计规范

### 色彩系统
- **主色调**: #6366F1 (Indigo)
- **辅助色**: #F59E0B (Amber)
- **成功色**: #10B981 (Emerald)
- **错误色**: #EF4444 (Red)

### 字体系统
- **主字体**: Inter
- **字体大小**: 12px - 32px
- **字重**: 400, 500, 600, 700

### 间距系统
- **基础单位**: 4px
- **常用间距**: 8px, 12px, 16px, 24px, 32px

## 📱 功能演示

### 主要页面
1. **首页**：显示今日生日、即将到来的生日、生日日历
2. **联系人页**：联系人列表、搜索筛选、添加编辑
3. **祝福页**：选择联系人、选择模板、生成祝福语
4. **设置页**：主题切换、提醒设置、数据管理

### 核心交互
- 下拉刷新数据
- 上拉加载更多
- 滑动删除操作
- 长按进入编辑模式

## 🔧 配置说明

### Android配置
```gradle
android {
    compileSdkVersion 34
    minSdkVersion 21
    targetSdkVersion 34
}
```

### 权限配置
```xml
<!-- 通知权限 -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<!-- 唤醒权限 -->
<uses-permission android:name="android.permission.WAKE_LOCK" />
<!-- 开机启动权限 -->
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
```

## 🚀 部署发布

### 构建发布版本
```bash
# 构建APK
flutter build apk --release

# 构建App Bundle
flutter build appbundle --release
```

### 签名配置
1. 生成签名密钥
2. 配置`android/key.properties`
3. 更新`android/app/build.gradle`

## 📈 性能优化

### 已实现的优化
- **懒加载**：页面和组件按需加载
- **内存管理**：及时释放资源
- **数据库优化**：添加索引，优化查询
- **图片优化**：使用矢量图标

### 计划中的优化
- **代码分割**：减小应用体积
- **缓存策略**：提升数据加载速度
- **后台任务**：优化通知性能

## 🐛 已知问题

1. 日历组件在某些设备上可能显示异常
2. 农历转换在边界年份可能存在精度问题
3. 通知功能尚未完全实现

## 🔄 版本规划

### v1.0.0 (当前版本)
- ✅ 基础联系人管理
- ✅ 农历生日支持
- ✅ 祝福语生成
- ✅ 生日日历

### v1.1.0 (计划中)
- 🚧 推送通知功能
- 🚧 数据导入导出
- 🚧 多语言支持
- 🚧 生日提醒声音

### v1.2.0 (未来版本)
- 📋 云端同步
- 📋 社交分享
- 📋 统计分析
- 📋 主题定制

## 🤝 贡献指南

欢迎提交Issues和Pull Requests！

### 开发流程
1. Fork项目
2. 创建功能分支
3. 提交变更
4. 发起Pull Request

### 代码规范
- 遵循Dart官方代码风格
- 添加必要的注释和文档
- 编写单元测试

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

---

**生日提醒助手** - 让每一个重要的日子都不被遗忘 🎂✨