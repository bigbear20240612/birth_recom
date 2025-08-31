// 数据存储管理器
class StorageManager {
  constructor() {
    this.CONTACTS_KEY = 'birthday_contacts';
    this.SETTINGS_KEY = 'birthday_settings';
    this.defaultSettings = {
      theme: 'light',
      reminderDays: 1,
      notifications: true
    };
  }

  // 获取所有联系人
  getContacts() {
    try {
      const contacts = localStorage.getItem(this.CONTACTS_KEY);
      return contacts ? JSON.parse(contacts) : [];
    } catch (error) {
      console.error('获取联系人数据失败:', error);
      return [];
    }
  }

  // 保存联系人
  saveContact(contact) {
    try {
      const contacts = this.getContacts();
      
      // 生成唯一ID
      if (!contact.id) {
        contact.id = this.generateId();
      }
      
      // 添加创建和更新时间
      const now = new Date().toISOString();
      if (!contact.createdAt) {
        contact.createdAt = now;
      }
      contact.updatedAt = now;

      // 检查是否已存在
      const existingIndex = contacts.findIndex(c => c.id === contact.id);
      if (existingIndex >= 0) {
        contacts[existingIndex] = contact;
      } else {
        contacts.push(contact);
      }

      localStorage.setItem(this.CONTACTS_KEY, JSON.stringify(contacts));
      this.dispatchEvent('contactsUpdated', contacts);
      return contact;
    } catch (error) {
      console.error('保存联系人失败:', error);
      throw error;
    }
  }

  // 删除联系人
  deleteContact(contactId) {
    try {
      const contacts = this.getContacts();
      const filteredContacts = contacts.filter(c => c.id !== contactId);
      localStorage.setItem(this.CONTACTS_KEY, JSON.stringify(filteredContacts));
      this.dispatchEvent('contactsUpdated', filteredContacts);
      return true;
    } catch (error) {
      console.error('删除联系人失败:', error);
      return false;
    }
  }

  // 获取单个联系人
  getContact(contactId) {
    const contacts = this.getContacts();
    return contacts.find(c => c.id === contactId);
  }

  // 搜索联系人
  searchContacts(query) {
    const contacts = this.getContacts();
    if (!query) return contacts;

    const lowerQuery = query.toLowerCase();
    return contacts.filter(contact => 
      contact.name.toLowerCase().includes(lowerQuery) ||
      contact.relation.toLowerCase().includes(lowerQuery) ||
      (contact.tags && contact.tags.some(tag => tag.toLowerCase().includes(lowerQuery))) ||
      (contact.notes && contact.notes.toLowerCase().includes(lowerQuery))
    );
  }

  // 按关系筛选联系人
  filterContactsByRelation(relation) {
    const contacts = this.getContacts();
    if (relation === 'all') return contacts;
    return contacts.filter(contact => contact.relation === relation);
  }

  // 获取即将到来的生日
  getUpcomingBirthdays(days = 30) {
    const contacts = this.getContacts();
    const today = new Date();
    const upcomingBirthdays = [];

    contacts.forEach(contact => {
      let nextBirthday;
      
      if (contact.isLunar && window.lunarCalendar) {
        // 农历生日
        const birthDate = new Date(contact.birthday);
        const lunarBirth = window.lunarCalendar.solarToLunar(
          birthDate.getFullYear(),
          birthDate.getMonth() + 1,
          birthDate.getDate()
        );
        
        nextBirthday = window.lunarCalendar.getNextLunarBirthday(
          lunarBirth.month,
          lunarBirth.day
        );
        
        if (nextBirthday) {
          nextBirthday = new Date(nextBirthday.year, nextBirthday.month - 1, nextBirthday.day);
        }
      } else {
        // 公历生日
        const birthDate = new Date(contact.birthday);
        const currentYear = today.getFullYear();
        
        // 今年的生日
        nextBirthday = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
        
        // 如果今年的生日已过，计算明年的
        if (nextBirthday < today) {
          nextBirthday = new Date(currentYear + 1, birthDate.getMonth(), birthDate.getDate());
        }
      }

      if (nextBirthday) {
        const daysDiff = Math.ceil((nextBirthday - today) / (1000 * 60 * 60 * 24));
        
        if (daysDiff >= 0 && daysDiff <= days) {
          upcomingBirthdays.push({
            ...contact,
            nextBirthday: nextBirthday,
            daysUntil: daysDiff,
            age: this.calculateAge(contact)
          });
        }
      }
    });

    // 按日期排序
    return upcomingBirthdays.sort((a, b) => a.daysUntil - b.daysUntil);
  }

  // 获取今日生日
  getTodayBirthdays() {
    return this.getUpcomingBirthdays(0).filter(birthday => birthday.daysUntil === 0);
  }

  // 计算年龄
  calculateAge(contact) {
    try {
      if (contact.isLunar && window.lunarCalendar) {
        const birthDate = new Date(contact.birthday);
        const lunarBirth = window.lunarCalendar.solarToLunar(
          birthDate.getFullYear(),
          birthDate.getMonth() + 1,
          birthDate.getDate()
        );
        
        return window.lunarCalendar.calculateLunarAge(
          lunarBirth.year,
          lunarBirth.month,
          lunarBirth.day
        );
      } else {
        const birthDate = new Date(contact.birthday);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        
        return Math.max(0, age);
      }
    } catch (error) {
      console.error('计算年龄失败:', error);
      return 0;
    }
  }

  // 获取月份的生日数据
  getMonthBirthdays(year, month) {
    const contacts = this.getContacts();
    const monthBirthdays = {};

    contacts.forEach(contact => {
      if (contact.isLunar && window.lunarCalendar) {
        // 农历生日转换
        const birthDate = new Date(contact.birthday);
        const lunarBirth = window.lunarCalendar.solarToLunar(
          birthDate.getFullYear(),
          birthDate.getMonth() + 1,
          birthDate.getDate()
        );

        // 计算该年该农历生日对应的公历日期
        try {
          const solarDate = window.lunarCalendar.lunarToSolar(year, lunarBirth.month, lunarBirth.day);
          if (solarDate.month === month) {
            const day = solarDate.day;
            if (!monthBirthdays[day]) {
              monthBirthdays[day] = [];
            }
            monthBirthdays[day].push(contact);
          }
        } catch (error) {
          console.error('农历转换失败:', error);
        }
      } else {
        // 公历生日
        const birthDate = new Date(contact.birthday);
        if (birthDate.getMonth() + 1 === month) {
          const day = birthDate.getDate();
          if (!monthBirthdays[day]) {
            monthBirthdays[day] = [];
          }
          monthBirthdays[day].push(contact);
        }
      }
    });

    return monthBirthdays;
  }

  // 获取设置
  getSettings() {
    try {
      const settings = localStorage.getItem(this.SETTINGS_KEY);
      return settings ? { ...this.defaultSettings, ...JSON.parse(settings) } : this.defaultSettings;
    } catch (error) {
      console.error('获取设置失败:', error);
      return this.defaultSettings;
    }
  }

  // 保存设置
  saveSetting(key, value) {
    try {
      const settings = this.getSettings();
      settings[key] = value;
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
      this.dispatchEvent('settingsUpdated', settings);
      return true;
    } catch (error) {
      console.error('保存设置失败:', error);
      return false;
    }
  }

  // 导出数据
  exportData() {
    try {
      const data = {
        contacts: this.getContacts(),
        settings: this.getSettings(),
        exportDate: new Date().toISOString(),
        version: '1.0'
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `birthday_data_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      console.error('导出数据失败:', error);
      return false;
    }
  }

  // 导入数据
  async importData(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      if (data.contacts) {
        localStorage.setItem(this.CONTACTS_KEY, JSON.stringify(data.contacts));
        this.dispatchEvent('contactsUpdated', data.contacts);
      }
      
      if (data.settings) {
        localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(data.settings));
        this.dispatchEvent('settingsUpdated', data.settings);
      }
      
      return true;
    } catch (error) {
      console.error('导入数据失败:', error);
      return false;
    }
  }

  // 清除所有数据
  clearAllData() {
    try {
      localStorage.removeItem(this.CONTACTS_KEY);
      localStorage.removeItem(this.SETTINGS_KEY);
      this.dispatchEvent('contactsUpdated', []);
      this.dispatchEvent('settingsUpdated', this.defaultSettings);
      return true;
    } catch (error) {
      console.error('清除数据失败:', error);
      return false;
    }
  }

  // 生成唯一ID
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // 分发事件
  dispatchEvent(type, data) {
    const event = new CustomEvent(type, { detail: data });
    window.dispatchEvent(event);
  }

  // 获取统计信息
  getStats() {
    const contacts = this.getContacts();
    const stats = {
      totalContacts: contacts.length,
      relationStats: {},
      upcomingCount: this.getUpcomingBirthdays(7).length,
      todayCount: this.getTodayBirthdays().length
    };

    contacts.forEach(contact => {
      const relation = contact.relation || 'other';
      stats.relationStats[relation] = (stats.relationStats[relation] || 0) + 1;
    });

    return stats;
  }
}

// 创建全局实例
window.storageManager = new StorageManager();