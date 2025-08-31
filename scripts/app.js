// 生日提醒助手主应用程序
class BirthdayApp {
  constructor() {
    this.currentPage = 'home';
    this.currentModal = null;
    this.currentContact = null;
    this.currentCalendar = {
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1
    };
    
    this.init();
  }

  // 初始化应用
  init() {
    this.bindEvents();
    this.loadSettings();
    this.renderHomePage();
    this.startAutoRefresh();
  }

  // 绑定事件
  bindEvents() {
    // 导航事件
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = e.target.dataset.page;
        this.showPage(page);
      });
    });

    // 主题切换
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }

    // 快速添加按钮
    const quickAddBtn = document.getElementById('quickAddBtn');
    if (quickAddBtn) {
      quickAddBtn.addEventListener('click', () => this.showAddContactModal());
    }

    // 添加联系人按钮
    const addContactBtn = document.getElementById('addContactBtn');
    if (addContactBtn) {
      addContactBtn.addEventListener('click', () => this.showAddContactModal());
    }

    // 模态框事件
    this.bindModalEvents();

    // 联系人搜索和筛选
    this.bindContactsEvents();

    // 祝福页面事件
    this.bindGreetingsEvents();

    // 设置页面事件
    this.bindSettingsEvents();

    // 日历事件
    this.bindCalendarEvents();

    // 数据更新监听
    window.addEventListener('contactsUpdated', () => {
      this.refreshCurrentPage();
    });

    window.addEventListener('settingsUpdated', () => {
      this.loadSettings();
    });
  }

  // 页面切换
  showPage(pageName) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
      page.classList.remove('active');
    });

    // 更新导航状态
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });

    // 显示目标页面
    const targetPage = document.getElementById(`${pageName}Page`);
    if (targetPage) {
      targetPage.classList.add('active');
      
      // 更新导航状态
      const activeLink = document.querySelector(`[data-page="${pageName}"]`);
      if (activeLink) {
        activeLink.classList.add('active');
      }
      
      this.currentPage = pageName;
      this.renderCurrentPage();
    }
  }

  // 渲染当前页面
  renderCurrentPage() {
    switch (this.currentPage) {
      case 'home':
        this.renderHomePage();
        break;
      case 'contacts':
        this.renderContactsPage();
        break;
      case 'greetings':
        this.renderGreetingsPage();
        break;
      case 'settings':
        this.renderSettingsPage();
        break;
    }
  }

  // 刷新当前页面
  refreshCurrentPage() {
    this.renderCurrentPage();
  }

  // 渲染首页
  renderHomePage() {
    this.renderTodayBirthdays();
    this.renderUpcomingBirthdays();
    this.renderCalendar();
  }

  // 渲染今日生日
  renderTodayBirthdays() {
    const container = document.getElementById('todayBirthdaysList');
    if (!container) return;

    const todayBirthdays = storageManager.getTodayBirthdays();
    
    if (todayBirthdays.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-birthday-cake"></i>
          <h3>今天没有人过生日</h3>
          <p>享受这个平静的一天吧！</p>
        </div>
      `;
      return;
    }

    container.innerHTML = todayBirthdays.map(birthday => `
      <div class="birthday-card today">
        <div class="birthday-card-header">
          <div class="birthday-card-name">${birthday.name}</div>
          <div class="birthday-card-relation">${this.getRelationText(birthday.relation)}</div>
        </div>
        <div class="birthday-card-age">${birthday.age}岁</div>
        <div class="birthday-card-date">${this.formatBirthdayDate(birthday)}</div>
        <div class="birthday-card-actions">
          <button class="birthday-card-btn" onclick="app.generateQuickGreeting('${birthday.id}')">
            <i class="fas fa-magic"></i> 祝福
          </button>
          <button class="birthday-card-btn" onclick="app.editContact('${birthday.id}')">
            <i class="fas fa-edit"></i> 编辑
          </button>
        </div>
      </div>
    `).join('');
  }

  // 渲染即将到来的生日
  renderUpcomingBirthdays() {
    const container = document.getElementById('upcomingBirthdaysList');
    if (!container) return;

    const upcomingBirthdays = storageManager.getUpcomingBirthdays(30)
      .filter(birthday => birthday.daysUntil > 0)
      .slice(0, 6); // 只显示前6个

    if (upcomingBirthdays.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-calendar"></i>
          <h3>近期没有生日</h3>
          <p>快去添加一些联系人吧！</p>
        </div>
      `;
      return;
    }

    container.innerHTML = upcomingBirthdays.map(birthday => `
      <div class="birthday-card">
        <div class="birthday-card-header">
          <div class="birthday-card-name">${birthday.name}</div>
          <div class="birthday-card-relation">${this.getRelationText(birthday.relation)}</div>
        </div>
        <div class="birthday-card-age">${birthday.age}岁</div>
        <div class="birthday-card-date">
          ${birthday.daysUntil === 1 ? '明天' : `${birthday.daysUntil}天后`}
          <br>
          ${birthday.nextBirthday.toLocaleDateString('zh-CN')}
        </div>
        <div class="birthday-card-actions">
          <button class="birthday-card-btn" onclick="app.generateQuickGreeting('${birthday.id}')">
            <i class="fas fa-magic"></i> 祝福
          </button>
          <button class="birthday-card-btn" onclick="app.editContact('${birthday.id}')">
            <i class="fas fa-edit"></i> 编辑
          </button>
        </div>
      </div>
    `).join('');
  }

  // 渲染日历
  renderCalendar() {
    const calendar = document.getElementById('calendar');
    const currentMonth = document.getElementById('currentMonth');
    
    if (!calendar || !currentMonth) return;

    const { year, month } = this.currentCalendar;
    const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', 
                       '七月', '八月', '九月', '十月', '十一月', '十二月'];
    
    currentMonth.textContent = `${year}年${monthNames[month - 1]}`;

    // 获取月份信息
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const firstWeekday = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    // 获取生日数据
    const monthBirthdays = storageManager.getMonthBirthdays(year, month);
    
    // 生成日历HTML
    let calendarHTML = `
      <div class="calendar-weekdays">
        <div class="calendar-weekday">日</div>
        <div class="calendar-weekday">一</div>
        <div class="calendar-weekday">二</div>
        <div class="calendar-weekday">三</div>
        <div class="calendar-weekday">四</div>
        <div class="calendar-weekday">五</div>
        <div class="calendar-weekday">六</div>
      </div>
      <div class="calendar-days">
    `;

    // 添加上月末尾几天
    const prevMonthLastDay = new Date(year, month - 1, 0).getDate();
    for (let i = firstWeekday - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      calendarHTML += `<div class="calendar-day other-month">${day}</div>`;
    }

    // 添加当前月的天数
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
    
    for (let day = 1; day <= daysInMonth; day++) {
      let classes = 'calendar-day';
      
      if (isCurrentMonth && day === today.getDate()) {
        classes += ' today';
      }
      
      if (monthBirthdays[day]) {
        classes += ' has-birthday';
      }
      
      const birthdayInfo = monthBirthdays[day] ? 
        `title="${monthBirthdays[day].map(c => c.name).join(', ')}的生日"` : '';
      
      calendarHTML += `<div class="${classes}" ${birthdayInfo}>${day}</div>`;
    }

    // 添加下月开始几天
    const totalCells = 42; // 6周 * 7天
    const usedCells = firstWeekday + daysInMonth;
    for (let day = 1; usedCells + day - 1 < totalCells; day++) {
      calendarHTML += `<div class="calendar-day other-month">${day}</div>`;
    }

    calendarHTML += '</div>';
    calendar.innerHTML = calendarHTML;
  }

  // 渲染联系人页面
  renderContactsPage() {
    const container = document.getElementById('contactsList');
    if (!container) return;

    let contacts = storageManager.getContacts();
    
    // 应用搜索过滤
    const searchInput = document.getElementById('searchInput');
    if (searchInput && searchInput.value.trim()) {
      contacts = storageManager.searchContacts(searchInput.value.trim());
    }

    // 应用关系过滤
    const activeFilter = document.querySelector('.filter-btn.active');
    if (activeFilter && activeFilter.dataset.filter !== 'all') {
      contacts = contacts.filter(contact => contact.relation === activeFilter.dataset.filter);
    }

    if (contacts.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-users"></i>
          <h3>没有找到联系人</h3>
          <p>试试调整搜索条件，或者添加新的联系人</p>
          <button class="btn btn-primary" onclick="app.showAddContactModal()">
            <i class="fas fa-plus"></i> 添加联系人
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = contacts.map(contact => {
      const age = storageManager.calculateAge(contact);
      const tags = (contact.tags || []).map(tag => 
        `<span class="contact-tag">${tag}</span>`
      ).join('');

      return `
        <div class="contact-card">
          <div class="contact-header">
            <h3 class="contact-name">${contact.name}</h3>
            <span class="contact-relation">${this.getRelationText(contact.relation)}</span>
          </div>
          <div class="contact-info">
            <div class="contact-birthday">
              生日：${this.formatContactBirthday(contact)}
              ${age > 0 ? ` (${age}岁)` : ''}
            </div>
            ${contact.notes ? `<div class="contact-notes">${contact.notes}</div>` : ''}
          </div>
          ${tags ? `<div class="contact-tags">${tags}</div>` : ''}
          <div class="contact-actions">
            <button class="contact-btn" onclick="app.generateQuickGreeting('${contact.id}')" title="生成祝福">
              <i class="fas fa-magic"></i>
            </button>
            <button class="contact-btn" onclick="app.editContact('${contact.id}')" title="编辑">
              <i class="fas fa-edit"></i>
            </button>
            <button class="contact-btn delete" onclick="app.deleteContact('${contact.id}')" title="删除">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // 渲染祝福页面
  renderGreetingsPage() {
    // 填充联系人选择器
    const contactSelect = document.getElementById('greetingContact');
    if (contactSelect) {
      const contacts = storageManager.getContacts();
      contactSelect.innerHTML = '<option value="">请选择...</option>' +
        contacts.map(contact => 
          `<option value="${contact.id}">${contact.name} (${this.getRelationText(contact.relation)})</option>`
        ).join('');
    }
  }

  // 渲染设置页面
  renderSettingsPage() {
    const settings = storageManager.getSettings();
    
    // 设置主题选择
    document.querySelectorAll('.theme-option').forEach(option => {
      option.classList.toggle('active', option.dataset.theme === settings.theme);
    });

    // 设置提醒天数
    const reminderDays = document.getElementById('reminderDays');
    if (reminderDays) {
      reminderDays.value = settings.reminderDays;
    }
  }

  // 绑定模态框事件
  bindModalEvents() {
    // 关闭模态框
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', () => this.closeModal());
    });

    // 点击模态框外部关闭
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal();
        }
      });
    });

    // 联系人表单提交
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveContact();
      });
    }
  }

  // 绑定联系人页面事件
  bindContactsEvents() {
    // 搜索
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', debounce(() => {
        this.renderContactsPage();
      }, 300));
    }

    // 筛选
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderContactsPage();
      });
    });
  }

  // 绑定祝福页面事件
  bindGreetingsEvents() {
    // 模板选择
    document.querySelectorAll('.template-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // 生成祝福
    const generateBtn = document.getElementById('generateGreeting');
    if (generateBtn) {
      generateBtn.addEventListener('click', () => this.generateGreeting());
    }

    // 复制祝福
    const copyBtn = document.getElementById('copyGreeting');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyGreeting());
    }

    // 分享祝福
    const shareBtn = document.getElementById('shareGreeting');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => this.shareGreeting());
    }
  }

  // 绑定设置页面事件
  bindSettingsEvents() {
    // 主题切换
    document.querySelectorAll('.theme-option').forEach(option => {
      option.addEventListener('click', () => {
        const theme = option.dataset.theme;
        this.setTheme(theme);
      });
    });

    // 提醒天数设置
    const reminderDays = document.getElementById('reminderDays');
    if (reminderDays) {
      reminderDays.addEventListener('change', () => {
        storageManager.saveSetting('reminderDays', parseInt(reminderDays.value));
      });
    }

    // 导入数据
    const importBtn = document.getElementById('importBtn');
    const importData = document.getElementById('importData');
    if (importBtn && importData) {
      importBtn.addEventListener('click', () => importData.click());
      importData.addEventListener('change', (e) => this.importData(e));
    }

    // 导出数据
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.exportData());
    }

    // 清除数据
    const clearBtn = document.getElementById('clearDataBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearAllData());
    }
  }

  // 绑定日历事件
  bindCalendarEvents() {
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.currentCalendar.month--;
        if (this.currentCalendar.month < 1) {
          this.currentCalendar.month = 12;
          this.currentCalendar.year--;
        }
        this.renderCalendar();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.currentCalendar.month++;
        if (this.currentCalendar.month > 12) {
          this.currentCalendar.month = 1;
          this.currentCalendar.year++;
        }
        this.renderCalendar();
      });
    }
  }

  // 显示添加联系人模态框
  showAddContactModal() {
    this.currentContact = null;
    document.getElementById('modalTitle').textContent = '添加联系人';
    this.clearContactForm();
    this.showModal('contactModal');
  }

  // 编辑联系人
  editContact(contactId) {
    const contact = storageManager.getContact(contactId);
    if (!contact) return;

    this.currentContact = contact;
    document.getElementById('modalTitle').textContent = '编辑联系人';
    this.fillContactForm(contact);
    this.showModal('contactModal');
  }

  // 删除联系人
  deleteContact(contactId) {
    if (confirm('确定要删除这个联系人吗？')) {
      storageManager.deleteContact(contactId);
    }
  }

  // 显示模态框
  showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      this.currentModal = modalId;
      document.body.style.overflow = 'hidden';
    }
  }

  // 关闭模态框
  closeModal() {
    if (this.currentModal) {
      const modal = document.getElementById(this.currentModal);
      if (modal) {
        modal.classList.remove('active');
      }
      this.currentModal = null;
      document.body.style.overflow = '';
    }
  }

  // 清空联系人表单
  clearContactForm() {
    const form = document.getElementById('contactForm');
    if (form) {
      form.reset();
    }
  }

  // 填充联系人表单
  fillContactForm(contact) {
    const fields = ['contactName', 'contactRelation', 'contactBirthday', 
                   'contactGender', 'contactTags', 'contactNotes'];
    
    document.getElementById('contactName').value = contact.name || '';
    document.getElementById('contactRelation').value = contact.relation || '';
    
    if (contact.birthday) {
      const date = new Date(contact.birthday);
      document.getElementById('contactBirthday').value = 
        date.toISOString().split('T')[0];
    }
    
    document.getElementById('isLunar').checked = contact.isLunar || false;
    document.getElementById('contactGender').value = contact.gender || '';
    document.getElementById('contactTags').value = (contact.tags || []).join(', ');
    document.getElementById('contactNotes').value = contact.notes || '';
  }

  // 保存联系人
  saveContact() {
    const formData = this.getContactFormData();
    if (!formData) return;

    try {
      const contact = {
        ...formData,
        id: this.currentContact ? this.currentContact.id : undefined
      };

      storageManager.saveContact(contact);
      this.closeModal();
      this.showToast('联系人保存成功！');
    } catch (error) {
      console.error('保存联系人失败:', error);
      this.showToast('保存失败，请重试', 'error');
    }
  }

  // 获取联系人表单数据
  getContactFormData() {
    const name = document.getElementById('contactName').value.trim();
    const relation = document.getElementById('contactRelation').value;
    const birthday = document.getElementById('contactBirthday').value;

    if (!name || !relation || !birthday) {
      this.showToast('请填写必填字段', 'error');
      return null;
    }

    const tags = document.getElementById('contactTags').value
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag);

    return {
      name: name,
      relation: relation,
      birthday: birthday,
      isLunar: document.getElementById('isLunar').checked,
      gender: document.getElementById('contactGender').value,
      tags: tags,
      notes: document.getElementById('contactNotes').value.trim()
    };
  }

  // 生成快速祝福
  generateQuickGreeting(contactId) {
    const contact = storageManager.getContact(contactId);
    if (!contact) return;

    // 切换到祝福页面
    this.showPage('greetings');
    
    // 选中联系人
    const contactSelect = document.getElementById('greetingContact');
    if (contactSelect) {
      contactSelect.value = contactId;
    }

    // 自动生成祝福
    setTimeout(() => {
      this.generateGreeting();
    }, 100);
  }

  // 生成祝福语
  generateGreeting() {
    const contactId = document.getElementById('greetingContact').value;
    if (!contactId) {
      this.showToast('请先选择要祝福的联系人', 'error');
      return;
    }

    const contact = storageManager.getContact(contactId);
    if (!contact) {
      this.showToast('联系人不存在', 'error');
      return;
    }

    const activeTemplate = document.querySelector('.template-btn.active');
    const templateType = activeTemplate ? activeTemplate.dataset.template : 'warm';

    const greeting = greetingsGenerator.generateGreeting(contact, templateType);
    
    // 显示结果
    const resultDiv = document.getElementById('greetingResult');
    const greetingText = resultDiv.querySelector('.greeting-text');
    
    if (resultDiv && greetingText) {
      greetingText.textContent = greeting;
      resultDiv.classList.add('active');
      
      // 滚动到结果区域
      resultDiv.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // 复制祝福语
  copyGreeting() {
    const greetingText = document.querySelector('.greeting-text').textContent;
    if (!greetingText) return;

    navigator.clipboard.writeText(greetingText).then(() => {
      this.showToast('祝福语已复制到剪贴板');
    }).catch(() => {
      // 降级方案
      const textArea = document.createElement('textarea');
      textArea.value = greetingText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      this.showToast('祝福语已复制到剪贴板');
    });
  }

  // 分享祝福语
  shareGreeting() {
    const greetingText = document.querySelector('.greeting-text').textContent;
    if (!greetingText) return;

    if (navigator.share) {
      navigator.share({
        title: '生日祝福',
        text: greetingText
      });
    } else {
      this.copyGreeting();
      this.showToast('祝福语已复制，可以粘贴分享');
    }
  }

  // 主题切换
  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
  }

  // 设置主题
  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    storageManager.saveSetting('theme', theme);
    
    // 更新主题切换按钮图标
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }
    }
  }

  // 加载设置
  loadSettings() {
    const settings = storageManager.getSettings();
    this.setTheme(settings.theme);
  }

  // 导出数据
  exportData() {
    if (storageManager.exportData()) {
      this.showToast('数据导出成功！');
    } else {
      this.showToast('数据导出失败', 'error');
    }
  }

  // 导入数据
  async importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const success = await storageManager.importData(file);
      if (success) {
        this.showToast('数据导入成功！');
        this.refreshCurrentPage();
      } else {
        this.showToast('数据导入失败', 'error');
      }
    } catch (error) {
      console.error('导入数据失败:', error);
      this.showToast('数据导入失败', 'error');
    }
    
    // 清空文件输入
    event.target.value = '';
  }

  // 清除所有数据
  clearAllData() {
    if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
      if (storageManager.clearAllData()) {
        this.showToast('所有数据已清除');
        this.refreshCurrentPage();
      } else {
        this.showToast('清除数据失败', 'error');
      }
    }
  }

  // 显示提示信息
  showToast(message, type = 'success') {
    // 创建提示元素
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'error' ? '#ef4444' : '#10b981'};
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      font-size: 14px;
      font-weight: 500;
      transform: translateX(100%);
      transition: transform 0.3s ease;
    `;

    document.body.appendChild(toast);

    // 显示动画
    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
    }, 100);

    // 自动隐藏
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3000);
  }

  // 开始自动刷新
  startAutoRefresh() {
    // 每分钟检查一次是否需要刷新首页
    setInterval(() => {
      if (this.currentPage === 'home') {
        this.renderTodayBirthdays();
        this.renderUpcomingBirthdays();
      }
    }, 60000);

    // 每天午夜刷新日历
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();
    
    setTimeout(() => {
      this.renderCalendar();
      this.renderHomePage();
      
      // 每天定时刷新
      setInterval(() => {
        this.renderCalendar();
        this.renderHomePage();
      }, 24 * 60 * 60 * 1000);
    }, msUntilMidnight);
  }

  // 工具方法：获取关系文本
  getRelationText(relation) {
    const relations = {
      family: '家人',
      friend: '朋友',
      colleague: '同事',
      other: '其他'
    };
    return relations[relation] || '其他';
  }

  // 工具方法：格式化生日日期
  formatBirthdayDate(contact) {
    if (!contact.birthday) return '';
    
    const date = new Date(contact.birthday);
    if (contact.isLunar && window.lunarCalendar) {
      const lunar = window.lunarCalendar.solarToLunar(
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate()
      );
      return window.lunarCalendar.formatLunarDate(lunar.year, lunar.month, lunar.day, lunar.isLeapMonth);
    }
    
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  // 工具方法：格式化联系人生日
  formatContactBirthday(contact) {
    if (!contact.birthday) return '';
    
    const date = new Date(contact.birthday);
    const prefix = contact.isLunar ? '农历' : '';
    return `${prefix}${date.getMonth() + 1}月${date.getDate()}日`;
  }
}

// 防抖函数
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  window.app = new BirthdayApp();
});