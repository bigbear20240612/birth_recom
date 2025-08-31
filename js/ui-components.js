/**
 * UI组件模块 - 处理界面交互和动态内容生成
 * 包含页面渲染、事件处理、模态框、通知等功能
 */

class UIComponents {
    constructor() {
        this.currentPage = 'home';
        this.currentCalendarDate = new Date();
        this.selectedTemplate = null;
        this.selectedContact = null;
        this.searchTimeout = null;
        this.filterType = 'all';
        
        this.initializeComponents();
    }

    /**
     * 初始化UI组件
     */
    initializeComponents() {
        this.bindEvents();
        this.initializeTheme();
        this.setupTooltips();
    }

    /**
     * 绑定事件处理器
     */
    bindEvents() {
        // 导航事件
        document.addEventListener('click', (e) => {
            if (e.target.closest('.nav-item')) {
                const page = e.target.closest('.nav-item').dataset.page;
                if (page) this.showPage(page);
            }
        });

        // 模态框关闭事件
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // 搜索防抖
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(this.searchTimeout);
                this.searchTimeout = setTimeout(() => {
                    this.handleSearch(e.target.value);
                }, 300);
            });
        }
    }

    /**
     * 初始化主题
     */
    initializeTheme() {
        const savedTheme = window.dataManager.getTheme();
        this.setTheme(savedTheme);
    }

    /**
     * 设置应用主题
     * @param {string} theme - 主题名称
     */
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
        window.dataManager.setTheme(theme);
    }

    /**
     * 切换主题
     */
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }

    // ==================== 页面导航 ====================

    /**
     * 显示指定页面
     * @param {string} pageId - 页面ID
     */
    showPage(pageId) {
        // 隐藏所有页面
        document.querySelectorAll('.page-content').forEach(page => {
            page.classList.remove('active');
        });

        // 显示目标页面
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        // 更新导航状态
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
        });

        const targetNav = document.querySelector(`[data-page="${pageId}"]`);
        if (targetNav) {
            targetNav.classList.add('active');
        }

        this.currentPage = pageId;

        // 加载页面数据
        this.loadPageData(pageId);
    }

    /**
     * 加载页面数据
     * @param {string} pageId - 页面ID
     */
    loadPageData(pageId) {
        switch (pageId) {
            case 'home':
                this.loadHomePage();
                break;
            case 'calendar':
                this.loadCalendarPage();
                break;
            case 'contacts':
                this.loadContactsPage();
                break;
            case 'blessing':
                this.loadBlessingPage();
                break;
        }
    }

    // ==================== 首页功能 ====================

    /**
     * 加载首页数据
     */
    loadHomePage() {
        this.renderTodayBirthdays();
        this.renderUpcomingBirthdays();
    }

    /**
     * 渲染今日生日
     */
    renderTodayBirthdays() {
        const todayBirthdays = window.birthdayManager.getTodayBirthdays();
        const container = document.getElementById('todayBirthdayList');
        const countElement = document.getElementById('todayCount');

        if (!container || !countElement) return;

        countElement.textContent = todayBirthdays.length;

        if (todayBirthdays.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🎂</div>
                    <div class="empty-title">今天没有生日</div>
                    <div class="empty-description">今天很平静，没有人过生日</div>
                </div>
            `;
            return;
        }

        container.innerHTML = todayBirthdays.map(contact => 
            window.BirthdayUtils.generateBirthdayCardHTML(contact, { showActions: true })
        ).join('');
    }

    /**
     * 渲染即将到来的生日
     */
    renderUpcomingBirthdays() {
        const upcomingBirthdays = window.birthdayManager.getUpcomingBirthdays(30)
            .filter(contact => contact.daysUntil > 0)
            .slice(0, 6); // 只显示前6个

        const container = document.getElementById('upcomingBirthdayList');
        if (!container) return;

        if (upcomingBirthdays.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📅</div>
                    <div class="empty-title">暂无即将到来的生日</div>
                    <div class="empty-description">最近一个月没有人过生日</div>
                </div>
            `;
            return;
        }

        container.innerHTML = upcomingBirthdays.map(contact => `
            <div class="upcoming-card" data-contact-id="${contact.id}">
                <div class="upcoming-avatar">${contact.avatar}</div>
                <div class="upcoming-name">${contact.name}</div>
                <div class="upcoming-days">还有 <span class="days-count">${contact.daysUntil}</span> 天</div>
                <div class="upcoming-relation">${contact.relation}</div>
            </div>
        `).join('');
    }

    // ==================== 日历页面功能 ====================

    /**
     * 加载日历页面
     */
    loadCalendarPage() {
        this.renderCalendar();
    }

    /**
     * 渲染日历
     */
    renderCalendar() {
        const year = this.currentCalendarDate.getFullYear();
        const month = this.currentCalendarDate.getMonth() + 1;
        
        const calendarData = window.birthdayManager.generateCalendarData(year, month);
        
        // 更新标题
        const titleElement = document.getElementById('calendarTitle');
        if (titleElement) {
            titleElement.textContent = calendarData.monthName;
        }

        // 渲染日历网格
        const gridElement = document.getElementById('calendarGrid');
        if (!gridElement) return;

        const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
        const weekdayHTML = weekdays.map(day => 
            `<div class="weekday">${day}</div>`
        ).join('');

        const daysHTML = calendarData.days.map(dayData => 
            window.BirthdayUtils.generateCalendarDayHTML(dayData)
        ).join('');

        gridElement.innerHTML = weekdayHTML + daysHTML;

        // 绑定日历点击事件
        gridElement.querySelectorAll('.calendar-day').forEach(dayElement => {
            dayElement.addEventListener('click', (e) => {
                const dayData = calendarData.days[Array.from(dayElement.parentElement.children).indexOf(dayElement) - 7];
                if (dayData && dayData.birthdays.length > 0) {
                    this.showBirthdayDetails(dayData.birthdays);
                }
            });
        });
    }

    /**
     * 切换日历月份
     * @param {number} direction - 方向 (-1: 上个月, 1: 下个月)
     */
    changeCalendarMonth(direction) {
        this.currentCalendarDate.setMonth(this.currentCalendarDate.getMonth() + direction);
        this.renderCalendar();
    }

    // ==================== 联系人页面功能 ====================

    /**
     * 加载联系人页面
     */
    loadContactsPage() {
        this.renderContacts();
        this.updateContactStats();
    }

    /**
     * 渲染联系人列表
     * @param {Array} contacts - 联系人列表，可选
     */
    renderContacts(contacts = null) {
        if (!contacts) {
            if (this.filterType === 'all') {
                contacts = window.dataManager.getAllContacts();
            } else {
                contacts = window.dataManager.filterContactsByRelation(this.filterType);
            }
        }

        const container = document.getElementById('contactsList');
        if (!container) return;

        if (contacts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">👥</div>
                    <div class="empty-title">暂无联系人</div>
                    <div class="empty-description">点击上方按钮添加第一个联系人</div>
                </div>
            `;
            return;
        }

        container.innerHTML = contacts.map(contact => {
            const daysUntil = window.birthdayManager.getDaysUntilBirthday(contact);
            const age = window.birthdayManager.calculateAge(contact);
            const birthdayText = window.birthdayManager.formatBirthdayDisplay(contact);
            const intimacyStars = '★'.repeat(contact.intimacy) + '☆'.repeat(5 - contact.intimacy);

            return `
                <div class="contact-card" data-contact-id="${contact.id}">
                    <div class="contact-avatar">${contact.avatar}</div>
                    <div class="contact-info">
                        <div class="contact-name">${contact.name}</div>
                        <div class="contact-details">
                            <span class="birthday-date">${birthdayText}</span>
                            <span class="contact-relation">${contact.relation}</span>
                            ${age ? `<span class="contact-age">${age}岁</span>` : ''}
                            <span class="intimacy-stars">${intimacyStars}</span>
                        </div>
                        <div class="contact-birthday-status">
                            ${daysUntil === 0 ? '🎂 今天生日!' : daysUntil <= 7 ? `⏰ ${daysUntil}天后生日` : ''}
                        </div>
                    </div>
                    <div class="contact-actions">
                        <button class="btn-icon" onclick="editContact('${contact.id}')" title="编辑">
                            ✏️
                        </button>
                        <button class="btn-icon" onclick="deleteContact('${contact.id}')" title="删除">
                            🗑️
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * 更新联系人统计
     */
    updateContactStats() {
        const stats = window.dataManager.getRelationStats();
        
        Object.keys(stats).forEach(key => {
            const element = document.getElementById(`${key}Count`);
            if (element) {
                element.textContent = stats[key];
            }
        });
    }

    /**
     * 处理搜索
     * @param {string} keyword - 搜索关键词
     */
    handleSearch(keyword) {
        let contacts;
        if (keyword.trim()) {
            contacts = window.dataManager.searchContacts(keyword);
        } else {
            contacts = this.filterType === 'all' 
                ? window.dataManager.getAllContacts()
                : window.dataManager.filterContactsByRelation(this.filterType);
        }
        
        this.renderContacts(contacts);
    }

    /**
     * 筛选联系人
     * @param {string} relation - 关系类型
     */
    filterContacts(relation) {
        this.filterType = relation;
        
        // 更新筛选按钮状态
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-filter="${relation}"]`).classList.add('active');
        
        // 清空搜索框
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.value = '';
        }
        
        // 重新渲染列表
        this.renderContacts();
    }

    // ==================== 祝福生成页面功能 ====================

    /**
     * 加载祝福生成页面
     */
    loadBlessingPage() {
        this.loadContactSelector();
    }

    /**
     * 加载联系人选择器
     */
    loadContactSelector() {
        const selector = document.getElementById('blessingContactSelect');
        if (!selector) return;

        const contacts = window.dataManager.getAllContacts();
        
        selector.innerHTML = '<option value="">请选择联系人</option>' +
            contacts.map(contact => 
                `<option value="${contact.id}">${contact.name} (${contact.relation})</option>`
            ).join('');
    }

    /**
     * 加载联系人信息显示
     */
    loadContactInfo() {
        const selector = document.getElementById('blessingContactSelect');
        const infoDiv = document.getElementById('contactInfo');
        const generateBtn = document.getElementById('generateBtn');

        if (!selector || !infoDiv || !generateBtn) return;

        const contactId = selector.value;
        if (!contactId) {
            infoDiv.style.display = 'none';
            generateBtn.disabled = true;
            this.selectedContact = null;
            return;
        }

        const contact = window.dataManager.getContact(contactId);
        if (!contact) return;

        this.selectedContact = contact;
        
        // 显示联系人信息
        document.getElementById('contactAvatar').textContent = contact.avatar;
        document.getElementById('contactName').textContent = contact.name;
        document.getElementById('contactRelation').textContent = contact.relation;
        
        const age = window.birthdayManager.calculateAge(contact);
        const ageElement = document.getElementById('contactAge');
        if (ageElement) {
            ageElement.textContent = age ? `${age}岁` : '';
        }

        infoDiv.style.display = 'block';
        generateBtn.disabled = !this.selectedTemplate;
    }

    /**
     * 选择祝福模板
     * @param {string} templateType - 模板类型
     */
    selectTemplate(templateType) {
        // 更新模板选择状态
        document.querySelectorAll('.template-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        event.target.closest('.template-card').classList.add('selected');
        
        this.selectedTemplate = templateType;
        
        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn) {
            generateBtn.disabled = !this.selectedContact;
        }
    }

    /**
     * 生成祝福语
     */
    generateBlessing() {
        if (!this.selectedContact || !this.selectedTemplate) return;

        const blessing = window.birthdayManager.generateBlessing(
            this.selectedContact, 
            this.selectedTemplate
        );

        this.displayBlessingResult(blessing);
    }

    /**
     * 重新生成祝福语
     */
    regenerateBlessing() {
        this.generateBlessing();
    }

    /**
     * 显示祝福语结果
     * @param {string} blessing - 祝福语内容
     */
    displayBlessingResult(blessing) {
        const resultDiv = document.getElementById('blessingResult');
        const textDiv = document.getElementById('blessingText');

        if (!resultDiv || !textDiv) return;

        textDiv.textContent = blessing;
        resultDiv.style.display = 'block';
        
        // 滚动到结果区域
        resultDiv.scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * 复制祝福语
     */
    copyBlessing() {
        const textDiv = document.getElementById('blessingText');
        if (!textDiv) return;

        const text = textDiv.textContent;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('祝福语已复制到剪贴板', 'success');
            });
        } else {
            // 备用方案
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('祝福语已复制到剪贴板', 'success');
        }
    }

    /**
     * 分享祝福语
     */
    shareBlessing() {
        const textDiv = document.getElementById('blessingText');
        if (!textDiv) return;

        const text = textDiv.textContent;
        
        if (navigator.share) {
            navigator.share({
                title: '生日祝福',
                text: text
            });
        } else {
            this.copyBlessing();
            this.showToast('祝福语已复制，您可以粘贴分享', 'info');
        }
    }

    /**
     * 保存祝福语
     */
    saveBlessing() {
        const textDiv = document.getElementById('blessingText');
        if (!textDiv || !this.selectedContact || !this.selectedTemplate) return;

        const text = textDiv.textContent;
        const blessingId = window.birthdayManager.saveBlessing(
            this.selectedContact.id, 
            this.selectedTemplate, 
            text
        );

        if (blessingId) {
            this.showToast('祝福语已保存', 'success');
        } else {
            this.showToast('保存失败，请重试', 'error');
        }
    }

    // ==================== 模态框功能 ====================

    /**
     * 显示模态框
     * @param {string} modalId - 模态框ID
     */
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    /**
     * 关闭模态框
     * @param {string} modalId - 模态框ID
     */
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        document.querySelectorAll('.modal.active').forEach(modal => {
            this.closeModal(modal.id);
        });
    }

    // ==================== 通知功能 ====================

    /**
     * 显示通知消息
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型 (success, error, warning, info)
     * @param {number} duration - 显示时长（毫秒）
     */
    showToast(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${this.getToastIcon(type)}</span>
                <span class="toast-message">${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;

        container.appendChild(toast);

        // 自动移除
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, duration);
    }

    /**
     * 获取通知图标
     * @param {string} type - 消息类型
     * @returns {string} 图标
     */
    getToastIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }

    // ==================== 工具提示 ====================

    /**
     * 设置工具提示
     */
    setupTooltips() {
        // 为有title属性的元素添加更好的提示样式
        document.querySelectorAll('[title]').forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, e.target.title);
            });
            
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }

    /**
     * 显示工具提示
     * @param {Element} element - 目标元素
     * @param {string} text - 提示文本
     */
    showTooltip(element, text) {
        if (!text) return;

        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
        
        this.currentTooltip = tooltip;
    }

    /**
     * 隐藏工具提示
     */
    hideTooltip() {
        if (this.currentTooltip) {
            this.currentTooltip.remove();
            this.currentTooltip = null;
        }
    }

    // ==================== 数据导入导出 ====================

    /**
     * 处理CSV文件导入
     * @param {HTMLInputElement} input - 文件输入元素
     */
    handleCsvImport(input) {
        const file = input.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const csvText = e.target.result;
                const contacts = window.DataUtils.parseContactsCSV(csvText);
                
                if (contacts.length === 0) {
                    this.showToast('CSV文件为空或格式不正确', 'error');
                    return;
                }

                const result = window.dataManager.importContacts(contacts);
                
                let message = `导入完成：成功${result.success}个，失败${result.error}个`;
                if (result.errors.length > 0) {
                    message += `\n失败原因：${result.errors.map(e => e.error).join(', ')}`;
                }
                
                this.showToast(message, result.error === 0 ? 'success' : 'warning', 5000);
                
                // 刷新页面数据
                this.loadPageData(this.currentPage);
                this.closeModal('importModal');
                
            } catch (error) {
                this.showToast('导入失败：' + error.message, 'error');
            }
        };
        
        reader.readAsText(file, 'UTF-8');
    }

    /**
     * 导出联系人数据
     */
    exportContacts() {
        const contacts = window.dataManager.getAllContacts();
        if (contacts.length === 0) {
            this.showToast('没有联系人数据可导出', 'warning');
            return;
        }

        const csvContent = window.DataUtils.generateContactsCSV(contacts);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        link.href = URL.createObjectURL(blob);
        link.download = `生日助手联系人_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        this.showToast('联系人数据已导出', 'success');
    }

    // ==================== 生日详情显示 ====================

    /**
     * 显示生日详情
     * @param {Array} birthdays - 生日列表
     */
    showBirthdayDetails(birthdays) {
        if (birthdays.length === 0) return;

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'birthdayDetailsModal';
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>生日详情</h3>
                    <button class="btn-icon" onclick="uiComponents.closeModal('birthdayDetailsModal')">×</button>
                </div>
                <div class="modal-body">
                    ${birthdays.map(contact => `
                        <div class="birthday-detail-card">
                            <div class="contact-avatar">${contact.avatar}</div>
                            <div class="contact-info">
                                <div class="contact-name">${contact.name}</div>
                                <div class="contact-details">
                                    <span class="contact-relation">${contact.relation}</span>
                                    ${contact.age ? `<span class="contact-age">${contact.age}岁</span>` : ''}
                                </div>
                            </div>
                            <div class="contact-actions">
                                <button class="btn-secondary" onclick="generateBlessingForContact('${contact.id}')">
                                    💝 生成祝福
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }
}

// 创建全局UI组件实例
window.uiComponents = new UIComponents();

// 全局函数（用于HTML中的事件处理）
window.showPage = (pageId) => window.uiComponents.showPage(pageId);
window.toggleTheme = () => window.uiComponents.toggleTheme();
window.changeMonth = (direction) => window.uiComponents.changeCalendarMonth(direction);
window.searchContacts = (keyword) => window.uiComponents.handleSearch(keyword);
window.filterContacts = (relation) => window.uiComponents.filterContacts(relation);
window.selectTemplate = (type) => window.uiComponents.selectTemplate(type);
window.loadContactInfo = () => window.uiComponents.loadContactInfo();
window.generateBlessing = () => window.uiComponents.generateBlessing();
window.regenerateBlessing = () => window.uiComponents.regenerateBlessing();
window.copyBlessing = () => window.uiComponents.copyBlessing();
window.shareBlessing = () => window.uiComponents.shareBlessing();
window.saveBlessing = () => window.uiComponents.saveBlessing();
window.importContacts = () => window.uiComponents.showModal('importModal');
window.handleCsvImport = (input) => window.uiComponents.handleCsvImport(input);
window.closeModal = (modalId) => window.uiComponents.closeModal(modalId);
window.showToast = (message, type, duration) => window.uiComponents.showToast(message, type, duration);

// 页面导航辅助函数
window.navigateToPage = (page) => {
    if (page === 'add-contact' || page === 'edit-contact') {
        window.location.href = `${page}.html`;
    } else {
        window.showPage(page);
    }
};

// 联系人操作函数
window.editContact = (contactId) => {
    window.location.href = `edit-contact.html?id=${contactId}`;
};

window.deleteContact = (contactId) => {
    const contact = window.dataManager.getContact(contactId);
    if (!contact) return;

    if (confirm(`确定要删除联系人"${contact.name}"吗？`)) {
        const success = window.dataManager.deleteContact(contactId);
        if (success) {
            window.showToast('联系人已删除', 'success');
            window.uiComponents.loadPageData(window.uiComponents.currentPage);
        } else {
            window.showToast('删除失败，请重试', 'error');
        }
    }
};

// 祝福生成快捷函数
window.generateBlessingForContact = (contactId) => {
    window.uiComponents.selectedContact = window.dataManager.getContact(contactId);
    window.uiComponents.selectedTemplate = 'warm';
    window.showPage('blessing');
    
    setTimeout(() => {
        const selector = document.getElementById('blessingContactSelect');
        if (selector) {
            selector.value = contactId;
            window.uiComponents.loadContactInfo();
        }
        
        const warmTemplate = document.querySelector('[onclick="selectTemplate(\'warm\')"]');
        if (warmTemplate) {
            warmTemplate.click();
        }
        
        window.uiComponents.generateBlessing();
    }, 100);
};

window.sendBlessingToContact = (contactId) => {
    window.generateBlessingForContact(contactId);
};