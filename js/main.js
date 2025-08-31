/**
 * 生日提醒助手 - 主程序
 * 应用程序入口点，负责初始化和协调各个模块
 */

class BirthdayReminderApp {
    constructor() {
        this.isInitialized = false;
        this.version = '1.0.0';
        this.debugMode = false;
        
        // 绑定this上下文
        this.init = this.init.bind(this);
        this.handleError = this.handleError.bind(this);
    }

    /**
     * 应用程序初始化
     */
    async init() {
        try {
            this.log('🎂 生日提醒助手启动中...');
            
            // 设置错误处理
            this.setupErrorHandling();
            
            // 检查浏览器兼容性
            this.checkBrowserCompatibility();
            
            // 初始化核心模块
            await this.initializeModules();
            
            // 设置数据监听
            this.setupDataListeners();
            
            // 初始化UI
            this.initializeUI();
            
            // 启动后台任务
            this.startBackgroundTasks();
            
            // 加载初始数据
            this.loadInitialData();
            
            this.isInitialized = true;
            this.log('✅ 应用程序初始化完成');
            
            // 显示欢迎消息（仅首次使用）
            this.showWelcomeMessage();
            
        } catch (error) {
            this.handleError('应用程序初始化失败', error);
        }
    }

    /**
     * 设置错误处理
     */
    setupErrorHandling() {
        // 全局错误处理
        window.addEventListener('error', (event) => {
            this.handleError('JavaScript错误', event.error, {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        });

        // Promise未捕获错误处理
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError('未处理的Promise错误', event.reason);
        });
    }

    /**
     * 检查浏览器兼容性
     */
    checkBrowserCompatibility() {
        const features = [
            'localStorage',
            'JSON',
            'Date',
            'fetch'
        ];

        const missing = features.filter(feature => {
            switch (feature) {
                case 'localStorage':
                    return !window.localStorage;
                case 'JSON':
                    return !window.JSON;
                case 'Date':
                    return !window.Date;
                case 'fetch':
                    return !window.fetch;
                default:
                    return false;
            }
        });

        if (missing.length > 0) {
            const message = `您的浏览器不支持以下功能：${missing.join(', ')}。请升级浏览器以获得最佳体验。`;
            this.showBrowserCompatibilityWarning(message);
        }
    }

    /**
     * 显示浏览器兼容性警告
     * @param {string} message - 警告信息
     */
    showBrowserCompatibilityWarning(message) {
        const warning = document.createElement('div');
        warning.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: #ff6b6b;
            color: white;
            padding: 10px;
            text-align: center;
            z-index: 10000;
            font-size: 14px;
        `;
        warning.innerHTML = `
            <strong>浏览器兼容性警告：</strong>${message}
            <button onclick="this.parentElement.remove()" style="margin-left: 10px; background: white; color: #ff6b6b; border: none; padding: 2px 8px; border-radius: 3px; cursor: pointer;">关闭</button>
        `;
        document.body.prepend(warning);
    }

    /**
     * 初始化核心模块
     */
    async initializeModules() {
        this.log('初始化核心模块...');
        
        // 检查模块是否正确加载
        const requiredModules = [
            { name: 'dataManager', instance: window.dataManager },
            { name: 'birthdayManager', instance: window.birthdayManager },
            { name: 'uiComponents', instance: window.uiComponents },
            { name: 'lunarCalendar', instance: window.lunarCalendar }
        ];

        for (const module of requiredModules) {
            if (!module.instance) {
                throw new Error(`模块 ${module.name} 未正确加载`);
            }
            this.log(`✓ 模块 ${module.name} 加载完成`);
        }

        // 模块间依赖关系检查
        this.validateModuleDependencies();
    }

    /**
     * 验证模块依赖关系
     */
    validateModuleDependencies() {
        // 检查数据管理器
        if (typeof window.dataManager.getAllContacts !== 'function') {
            throw new Error('数据管理器接口不完整');
        }

        // 检查生日管理器
        if (typeof window.birthdayManager.getTodayBirthdays !== 'function') {
            throw new Error('生日管理器接口不完整');
        }

        // 检查UI组件
        if (typeof window.uiComponents.showPage !== 'function') {
            throw new Error('UI组件接口不完整');
        }

        // 检查农历转换器
        if (typeof window.lunarCalendar.solarToLunar !== 'function') {
            throw new Error('农历转换器接口不完整');
        }

        this.log('✓ 模块依赖关系验证通过');
    }

    /**
     * 设置数据监听
     */
    setupDataListeners() {
        // 监听数据变化，自动刷新UI
        const originalSaveData = window.dataManager.saveData;
        window.dataManager.saveData = () => {
            const result = originalSaveData.call(window.dataManager);
            if (result) {
                this.onDataChanged();
            }
            return result;
        };
    }

    /**
     * 数据变化处理
     */
    onDataChanged() {
        // 刷新当前页面数据
        if (window.uiComponents.currentPage) {
            window.uiComponents.loadPageData(window.uiComponents.currentPage);
        }

        // 更新统计信息
        this.updateAppStats();
    }

    /**
     * 初始化UI
     */
    initializeUI() {
        this.log('初始化用户界面...');
        
        // 设置默认页面
        window.uiComponents.showPage('home');
        
        // 初始化主题
        const savedTheme = window.dataManager.getTheme();
        window.uiComponents.setTheme(savedTheme);
        
        // 绑定全局快捷键
        this.setupKeyboardShortcuts();
        
        // 设置页面可见性监听
        this.setupVisibilityListener();
        
        this.log('✓ UI初始化完成');
    }

    /**
     * 设置键盘快捷键
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K: 聚焦搜索框
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.querySelector('.search-input');
                if (searchInput && window.uiComponents.currentPage === 'contacts') {
                    searchInput.focus();
                }
            }

            // Ctrl/Cmd + N: 添加新联系人
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                window.navigateToPage('add-contact');
            }

            // Ctrl/Cmd + T: 切换主题
            if ((e.ctrlKey || e.metaKey) && e.key === 't') {
                e.preventDefault();
                window.toggleTheme();
            }

            // 数字键1-4: 快速切换页面
            if (e.key >= '1' && e.key <= '4' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const target = e.target;
                if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
                    const pages = ['home', 'calendar', 'contacts', 'blessing'];
                    const pageIndex = parseInt(e.key) - 1;
                    if (pages[pageIndex]) {
                        window.showPage(pages[pageIndex]);
                    }
                }
            }
        });
    }

    /**
     * 设置页面可见性监听
     */
    setupVisibilityListener() {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                // 页面重新可见时，检查是否需要更新时间和提醒
                window.birthdayManager.updateCurrentTime();
                window.BirthdayUtils.checkAndSendReminders();
            }
        });
    }

    /**
     * 启动后台任务
     */
    startBackgroundTasks() {
        this.log('启动后台任务...');
        
        // 启动生日提醒检查
        window.BirthdayUtils.initReminderCheck();
        
        // 定期保存数据（防止意外丢失）
        setInterval(() => {
            window.dataManager.saveData();
        }, 5 * 60 * 1000); // 每5分钟保存一次

        // 定期清理过期的通知
        setInterval(() => {
            this.cleanupExpiredToasts();
        }, 30 * 1000); // 每30秒清理一次

        this.log('✓ 后台任务启动完成');
    }

    /**
     * 清理过期的通知
     */
    cleanupExpiredToasts() {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toasts = container.querySelectorAll('.toast');
        if (toasts.length > 5) {
            // 保留最近的5个通知
            Array.from(toasts).slice(0, toasts.length - 5).forEach(toast => {
                toast.remove();
            });
        }
    }

    /**
     * 加载初始数据
     */
    loadInitialData() {
        this.log('加载初始数据...');
        
        // 加载首页数据
        window.uiComponents.loadHomePage();
        
        // 预加载其他页面可能需要的数据
        this.preloadData();
        
        this.log('✓ 初始数据加载完成');
    }

    /**
     * 预加载数据
     */
    preloadData() {
        // 预计算今日和即将到来的生日
        const todayBirthdays = window.birthdayManager.getTodayBirthdays();
        const upcomingBirthdays = window.birthdayManager.getUpcomingBirthdays(30);
        
        this.log(`预加载数据: 今日生日 ${todayBirthdays.length} 个，即将到来 ${upcomingBirthdays.length} 个`);
        
        // 如果有今日生日，发送祝贺通知
        if (todayBirthdays.length > 0) {
            const names = todayBirthdays.map(contact => contact.name).join('、');
            window.showToast(`🎂 今天是 ${names} 的生日！`, 'success', 5000);
        }
    }

    /**
     * 显示欢迎消息
     */
    showWelcomeMessage() {
        const isFirstTime = !localStorage.getItem('birthdayReminder_welcomed');
        
        if (isFirstTime) {
            setTimeout(() => {
                window.showToast('🎉 欢迎使用生日提醒助手！点击右上角"+"号添加第一个联系人吧！', 'info', 8000);
                localStorage.setItem('birthdayReminder_welcomed', 'true');
            }, 1000);
        }
    }

    /**
     * 更新应用统计信息
     */
    updateAppStats() {
        const stats = window.dataManager.getStats();
        const birthdayStats = window.birthdayManager.getBirthdayStats();
        
        // 更新页面标题中的数字
        if (birthdayStats.todayCount > 0) {
            document.title = `(${birthdayStats.todayCount}) 生日提醒助手`;
        } else {
            document.title = '生日提醒助手';
        }
    }

    /**
     * 错误处理
     * @param {string} message - 错误消息
     * @param {Error} error - 错误对象
     * @param {Object} context - 额外上下文信息
     */
    handleError(message, error, context = {}) {
        console.error(`❌ ${message}:`, error, context);
        
        // 显示用户友好的错误信息
        const userMessage = this.getUserFriendlyErrorMessage(error);
        if (window.showToast) {
            window.showToast(userMessage, 'error', 5000);
        } else {
            alert(userMessage);
        }

        // 在调试模式下显示详细错误
        if (this.debugMode) {
            console.trace('错误堆栈：', error);
        }
    }

    /**
     * 获取用户友好的错误消息
     * @param {Error} error - 错误对象
     * @returns {string} 用户友好的错误消息
     */
    getUserFriendlyErrorMessage(error) {
        if (!error) return '发生了未知错误';
        
        const errorMessage = error.message || error.toString();
        
        // 常见错误的友好提示
        if (errorMessage.includes('localStorage')) {
            return '本地存储访问失败，请检查浏览器设置';
        }
        if (errorMessage.includes('JSON')) {
            return '数据格式错误，可能需要重置应用数据';
        }
        if (errorMessage.includes('Network')) {
            return '网络连接错误，请检查网络设置';
        }
        if (errorMessage.includes('Permission')) {
            return '权限不足，请允许相关权限';
        }
        
        return `操作失败：${errorMessage}`;
    }

    /**
     * 日志记录
     * @param {string} message - 日志消息
     */
    log(message) {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`[${timestamp}] ${message}`);
    }

    /**
     * 开启调试模式
     */
    enableDebugMode() {
        this.debugMode = true;
        window.app = this; // 便于控制台调试
        console.log('🔧 调试模式已开启');
        
        // 添加调试信息面板
        this.createDebugPanel();
    }

    /**
     * 创建调试信息面板
     */
    createDebugPanel() {
        if (document.getElementById('debugPanel')) return;

        const panel = document.createElement('div');
        panel.id = 'debugPanel';
        panel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 300px;
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 10px;
            border-radius: 5px;
            font-size: 12px;
            z-index: 10000;
            display: none;
        `;
        
        panel.innerHTML = `
            <h4>调试信息</h4>
            <div id="debugContent"></div>
            <button onclick="document.getElementById('debugPanel').style.display='none'">关闭</button>
        `;
        
        document.body.appendChild(panel);
        
        // 快捷键显示/隐藏调试面板
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'D') {
                const panel = document.getElementById('debugPanel');
                panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }
        });
        
        // 定期更新调试信息
        setInterval(() => {
            this.updateDebugInfo();
        }, 1000);
    }

    /**
     * 更新调试信息
     */
    updateDebugInfo() {
        const content = document.getElementById('debugContent');
        if (!content) return;
        
        const stats = window.dataManager.getStats();
        const birthdayStats = window.birthdayManager.getBirthdayStats();
        
        content.innerHTML = `
            <p>应用版本: ${this.version}</p>
            <p>当前页面: ${window.uiComponents.currentPage}</p>
            <p>联系人总数: ${stats.totalContacts}</p>
            <p>今日生日: ${birthdayStats.todayCount}</p>
            <p>数据大小: ${window.DataUtils.formatFileSize(stats.dataSize)}</p>
            <p>内存使用: ${(performance.memory?.usedJSHeapSize || 0 / 1024 / 1024).toFixed(2)} MB</p>
        `;
    }

    /**
     * 应用程序重启
     */
    restart() {
        this.log('重启应用程序...');
        window.location.reload();
    }

    /**
     * 应用程序销毁清理
     */
    destroy() {
        this.log('清理应用程序...');
        
        // 移除事件监听器
        document.removeEventListener('keydown', this.setupKeyboardShortcuts);
        document.removeEventListener('visibilitychange', this.setupVisibilityListener);
        
        // 清理定时器
        // (在实际应用中应该存储定时器ID并在这里清理)
        
        this.isInitialized = false;
    }
}

// 创建全局应用实例
window.birthdayApp = new BirthdayReminderApp();

// 等待DOM加载完成后初始化应用
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.birthdayApp.init);
} else {
    // DOM已经加载完成
    window.birthdayApp.init();
}

// 全局工具函数
window.AppUtils = {
    /**
     * 检查应用是否已初始化
     * @returns {boolean} 是否已初始化
     */
    isAppInitialized() {
        return window.birthdayApp && window.birthdayApp.isInitialized;
    },

    /**
     * 安全执行函数（确保应用已初始化）
     * @param {Function} fn - 要执行的函数
     * @param {*} fallback - 应用未初始化时的返回值
     */
    safeExecute(fn, fallback = null) {
        if (this.isAppInitialized()) {
            try {
                return fn();
            } catch (error) {
                window.birthdayApp.handleError('函数执行错误', error);
                return fallback;
            }
        } else {
            console.warn('应用程序尚未初始化，无法执行操作');
            return fallback;
        }
    },

    /**
     * 获取应用信息
     * @returns {Object} 应用信息
     */
    getAppInfo() {
        return {
            name: '生日提醒助手',
            version: window.birthdayApp.version,
            initialized: this.isAppInitialized(),
            currentPage: window.uiComponents?.currentPage,
            theme: window.dataManager?.getTheme(),
            stats: window.dataManager?.getStats(),
            buildTime: new Date().toISOString()
        };
    },

    /**
     * 导出应用数据
     * @returns {string} JSON格式的应用数据
     */
    exportAppData() {
        return this.safeExecute(() => {
            return window.dataManager.exportData();
        });
    },

    /**
     * 重置应用数据
     * @returns {boolean} 是否重置成功
     */
    resetAppData() {
        if (confirm('确定要重置所有数据吗？此操作不可撤销！')) {
            return this.safeExecute(() => {
                const success = window.dataManager.resetData();
                if (success) {
                    window.showToast('数据已重置，页面即将刷新', 'success');
                    setTimeout(() => window.location.reload(), 2000);
                }
                return success;
            }, false);
        }
        return false;
    }
};

// 开发者工具（仅在开发环境中可用）
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.DevTools = {
        enableDebug: () => window.birthdayApp.enableDebugMode(),
        addTestData: () => {
            const testContacts = [
                {
                    name: '张三',
                    relation: '朋友',
                    birthday: { isLunar: false, year: 1990, month: 8, day: 27 },
                    intimacy: 4
                },
                {
                    name: '李四',
                    relation: '家人',
                    birthday: { isLunar: true, year: 1985, month: 7, day: 15 },
                    intimacy: 5
                },
                {
                    name: '王五',
                    relation: '同事',
                    birthday: { isLunar: false, year: 1992, month: 12, day: 25 },
                    intimacy: 3
                }
            ];
            
            testContacts.forEach(contact => {
                window.dataManager.addContact(contact);
            });
            
            window.showToast('测试数据已添加', 'success');
            window.uiComponents.loadPageData('home');
        },
        getAppInfo: () => window.AppUtils.getAppInfo(),
        restart: () => window.birthdayApp.restart()
    };
    
    console.log('🛠️ 开发者工具已加载，使用 window.DevTools 访问');
}

// 版本检查和更新提示（模拟）
window.addEventListener('load', () => {
    setTimeout(() => {
        const lastVersion = localStorage.getItem('birthdayReminder_version');
        const currentVersion = window.birthdayApp.version;
        
        if (lastVersion && lastVersion !== currentVersion) {
            window.showToast(`🎉 应用已更新到 v${currentVersion}`, 'info', 5000);
        }
        
        localStorage.setItem('birthdayReminder_version', currentVersion);
    }, 3000);
});