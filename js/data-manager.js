/**
 * 数据管理器 - 处理本地存储和数据操作
 * 提供联系人数据的增删改查功能
 */

class DataManager {
    constructor() {
        this.storageKey = 'birthdayReminder';
        this.data = this.loadData();
        this.initializeData();
    }

    /**
     * 初始化数据结构
     */
    initializeData() {
        if (!this.data) {
            this.data = {
                contacts: [],
                settings: {
                    theme: 'light',
                    reminderDays: 1,
                    notifications: true,
                    defaultTemplate: 'warm'
                },
                blessings: [],
                lastBackup: null,
                version: '1.0.0'
            };
            this.saveData();
        }
    }

    /**
     * 从本地存储加载数据
     * @returns {Object} 应用数据
     */
    loadData() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : null;
        } catch (error) {
            console.error('加载数据失败:', error);
            return null;
        }
    }

    /**
     * 保存数据到本地存储
     */
    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
            return true;
        } catch (error) {
            console.error('保存数据失败:', error);
            return false;
        }
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一标识符
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // ==================== 联系人管理 ====================

    /**
     * 获取所有联系人
     * @returns {Array} 联系人列表
     */
    getAllContacts() {
        return this.data.contacts || [];
    }

    /**
     * 根据ID获取联系人
     * @param {string} id - 联系人ID
     * @returns {Object|null} 联系人信息
     */
    getContact(id) {
        return this.data.contacts.find(contact => contact.id === id) || null;
    }

    /**
     * 添加联系人
     * @param {Object} contactInfo - 联系人信息
     * @returns {Object} 添加的联系人对象
     */
    addContact(contactInfo) {
        const contact = {
            id: this.generateId(),
            name: contactInfo.name,
            avatar: contactInfo.avatar || this.getDefaultAvatar(contactInfo.name),
            relation: contactInfo.relation,
            birthday: {
                isLunar: contactInfo.birthday.isLunar || false,
                year: contactInfo.birthday.year,
                month: contactInfo.birthday.month,
                day: contactInfo.birthday.day
            },
            gender: contactInfo.gender || '',
            notes: contactInfo.notes || '',
            intimacy: contactInfo.intimacy || 3,
            reminderDays: contactInfo.reminderDays || 1,
            tags: contactInfo.tags || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.data.contacts.push(contact);
        this.saveData();
        return contact;
    }

    /**
     * 更新联系人信息
     * @param {string} id - 联系人ID
     * @param {Object} updates - 更新的信息
     * @returns {boolean} 是否更新成功
     */
    updateContact(id, updates) {
        const contactIndex = this.data.contacts.findIndex(contact => contact.id === id);
        if (contactIndex === -1) return false;

        const contact = this.data.contacts[contactIndex];
        this.data.contacts[contactIndex] = {
            ...contact,
            ...updates,
            updatedAt: new Date().toISOString()
        };

        this.saveData();
        return true;
    }

    /**
     * 删除联系人
     * @param {string} id - 联系人ID
     * @returns {boolean} 是否删除成功
     */
    deleteContact(id) {
        const initialLength = this.data.contacts.length;
        this.data.contacts = this.data.contacts.filter(contact => contact.id !== id);
        
        if (this.data.contacts.length < initialLength) {
            this.saveData();
            return true;
        }
        return false;
    }

    /**
     * 批量导入联系人
     * @param {Array} contactsList - 联系人数据数组
     * @returns {Object} 导入结果统计
     */
    importContacts(contactsList) {
        let successCount = 0;
        let errorCount = 0;
        const errors = [];

        contactsList.forEach((contactData, index) => {
            try {
                // 验证必填字段
                if (!contactData.name || !contactData.birthday) {
                    throw new Error('缺少必填字段');
                }

                // 检查重复
                const exists = this.data.contacts.some(
                    contact => contact.name === contactData.name && 
                    contact.birthday.month === contactData.birthday.month &&
                    contact.birthday.day === contactData.birthday.day
                );

                if (exists) {
                    throw new Error('联系人已存在');
                }

                this.addContact(contactData);
                successCount++;
            } catch (error) {
                errorCount++;
                errors.push({
                    index: index + 1,
                    name: contactData.name || `第${index + 1}行`,
                    error: error.message
                });
            }
        });

        return {
            total: contactsList.length,
            success: successCount,
            error: errorCount,
            errors
        };
    }

    /**
     * 搜索联系人
     * @param {string} keyword - 搜索关键词
     * @returns {Array} 匹配的联系人列表
     */
    searchContacts(keyword) {
        if (!keyword.trim()) return this.getAllContacts();

        const lowerKeyword = keyword.toLowerCase();
        return this.data.contacts.filter(contact => 
            contact.name.toLowerCase().includes(lowerKeyword) ||
            contact.relation.toLowerCase().includes(lowerKeyword) ||
            contact.notes.toLowerCase().includes(lowerKeyword) ||
            contact.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
        );
    }

    /**
     * 按关系筛选联系人
     * @param {string} relation - 关系类型
     * @returns {Array} 筛选的联系人列表
     */
    filterContactsByRelation(relation) {
        if (relation === 'all') return this.getAllContacts();
        return this.data.contacts.filter(contact => contact.relation === relation);
    }

    /**
     * 获取关系类型统计
     * @returns {Object} 各关系类型的数量统计
     */
    getRelationStats() {
        const stats = { all: 0, family: 0, friend: 0, colleague: 0, other: 0 };
        
        this.data.contacts.forEach(contact => {
            stats.all++;
            if (contact.relation === '家人') {
                stats.family++;
            } else if (contact.relation === '朋友') {
                stats.friend++;
            } else if (contact.relation === '同事') {
                stats.colleague++;
            } else {
                stats.other++;
            }
        });

        return stats;
    }

    // ==================== 祝福语管理 ====================

    /**
     * 保存生成的祝福语
     * @param {Object} blessing - 祝福语信息
     * @returns {string} 祝福语ID
     */
    saveBlessing(blessing) {
        const blessingRecord = {
            id: this.generateId(),
            contactId: blessing.contactId,
            contactName: blessing.contactName,
            template: blessing.template,
            content: blessing.content,
            createdAt: new Date().toISOString()
        };

        if (!this.data.blessings) {
            this.data.blessings = [];
        }

        this.data.blessings.push(blessingRecord);
        this.saveData();
        return blessingRecord.id;
    }

    /**
     * 获取联系人的历史祝福语
     * @param {string} contactId - 联系人ID
     * @returns {Array} 祝福语列表
     */
    getContactBlessings(contactId) {
        return (this.data.blessings || []).filter(blessing => blessing.contactId === contactId);
    }

    /**
     * 删除祝福语
     * @param {string} id - 祝福语ID
     * @returns {boolean} 是否删除成功
     */
    deleteBlessing(id) {
        if (!this.data.blessings) return false;
        
        const initialLength = this.data.blessings.length;
        this.data.blessings = this.data.blessings.filter(blessing => blessing.id !== id);
        
        if (this.data.blessings.length < initialLength) {
            this.saveData();
            return true;
        }
        return false;
    }

    // ==================== 设置管理 ====================

    /**
     * 获取应用设置
     * @returns {Object} 设置对象
     */
    getSettings() {
        return this.data.settings;
    }

    /**
     * 更新设置
     * @param {Object} newSettings - 新的设置
     * @returns {boolean} 是否更新成功
     */
    updateSettings(newSettings) {
        this.data.settings = { ...this.data.settings, ...newSettings };
        this.saveData();
        return true;
    }

    /**
     * 获取主题设置
     * @returns {string} 主题名称
     */
    getTheme() {
        return this.data.settings.theme || 'light';
    }

    /**
     * 设置主题
     * @param {string} theme - 主题名称
     * @returns {boolean} 是否设置成功
     */
    setTheme(theme) {
        this.data.settings.theme = theme;
        return this.saveData();
    }

    // ==================== 数据备份与恢复 ====================

    /**
     * 导出数据
     * @returns {string} JSON格式的数据
     */
    exportData() {
        const exportData = {
            ...this.data,
            exportTime: new Date().toISOString(),
            version: '1.0.0'
        };
        return JSON.stringify(exportData, null, 2);
    }

    /**
     * 导入数据
     * @param {string} jsonData - JSON格式的数据
     * @returns {boolean} 是否导入成功
     */
    importData(jsonData) {
        try {
            const importedData = JSON.parse(jsonData);
            
            // 验证数据格式
            if (!importedData.contacts || !Array.isArray(importedData.contacts)) {
                throw new Error('数据格式不正确');
            }

            // 备份当前数据
            const backup = { ...this.data };
            
            // 合并导入的数据
            this.data = {
                contacts: importedData.contacts || [],
                settings: { ...this.data.settings, ...(importedData.settings || {}) },
                blessings: importedData.blessings || [],
                lastBackup: new Date().toISOString(),
                version: '1.0.0'
            };

            return this.saveData();
        } catch (error) {
            console.error('导入数据失败:', error);
            return false;
        }
    }

    /**
     * 重置所有数据
     * @returns {boolean} 是否重置成功
     */
    resetData() {
        this.data = null;
        localStorage.removeItem(this.storageKey);
        this.initializeData();
        return true;
    }

    // ==================== 工具方法 ====================

    /**
     * 获取默认头像表情
     * @param {string} name - 联系人姓名
     * @returns {string} 头像表情
     */
    getDefaultAvatar(name) {
        const avatars = ['👤', '😊', '👨', '👩', '👦', '👧', '👴', '👵', '🙂', '😄'];
        const index = name.length % avatars.length;
        return avatars[index];
    }

    /**
     * 验证联系人数据
     * @param {Object} contactData - 联系人数据
     * @returns {Object} 验证结果
     */
    validateContact(contactData) {
        const errors = [];
        
        if (!contactData.name || contactData.name.trim().length === 0) {
            errors.push('姓名不能为空');
        }
        
        if (!contactData.relation) {
            errors.push('请选择关系类型');
        }
        
        if (!contactData.birthday) {
            errors.push('请设置生日日期');
        } else {
            const { year, month, day } = contactData.birthday;
            if (!year || !month || !day) {
                errors.push('生日日期不完整');
            } else if (month < 1 || month > 12) {
                errors.push('月份必须在1-12之间');
            } else if (day < 1 || day > 31) {
                errors.push('日期必须在1-31之间');
            }
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * 获取数据统计信息
     * @returns {Object} 统计信息
     */
    getStats() {
        const contacts = this.getAllContacts();
        const today = new Date();
        
        return {
            totalContacts: contacts.length,
            relations: this.getRelationStats(),
            lunarBirthdays: contacts.filter(c => c.birthday.isLunar).length,
            solarBirthdays: contacts.filter(c => !c.birthday.isLunar).length,
            totalBlessings: (this.data.blessings || []).length,
            lastUpdate: this.data.contacts.length > 0 
                ? Math.max(...this.data.contacts.map(c => new Date(c.updatedAt).getTime()))
                : null,
            dataSize: JSON.stringify(this.data).length
        };
    }
}

// 创建全局数据管理器实例
window.dataManager = new DataManager();

// 工具函数
window.DataUtils = {
    /**
     * 格式化文件大小
     * @param {number} bytes - 字节数
     * @returns {string} 格式化的大小字符串
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    /**
     * 生成CSV格式的联系人数据
     * @param {Array} contacts - 联系人列表
     * @returns {string} CSV格式字符串
     */
    generateContactsCSV(contacts) {
        const headers = ['姓名', '关系', '生日类型', '生日年份', '生日月份', '生日日期', '备注', '亲密度'];
        const csvRows = [headers.join(',')];
        
        contacts.forEach(contact => {
            const row = [
                `"${contact.name}"`,
                `"${contact.relation}"`,
                contact.birthday.isLunar ? '农历' : '公历',
                contact.birthday.year,
                contact.birthday.month,
                contact.birthday.day,
                `"${contact.notes}"`,
                contact.intimacy
            ];
            csvRows.push(row.join(','));
        });
        
        return csvRows.join('\n');
    },

    /**
     * 解析CSV数据为联系人数组
     * @param {string} csvText - CSV文本
     * @returns {Array} 联系人数组
     */
    parseContactsCSV(csvText) {
        const lines = csvText.split('\n').filter(line => line.trim());
        if (lines.length <= 1) return [];
        
        const contacts = [];
        
        // 跳过标题行
        for (let i = 1; i < lines.length; i++) {
            const values = this.parseCSVLine(lines[i]);
            if (values.length >= 6) {
                const contact = {
                    name: values[0],
                    relation: values[1] || '朋友',
                    birthday: {
                        isLunar: values[2] === '农历',
                        year: parseInt(values[3]) || new Date().getFullYear(),
                        month: parseInt(values[4]) || 1,
                        day: parseInt(values[5]) || 1
                    },
                    notes: values[6] || '',
                    intimacy: parseInt(values[7]) || 3
                };
                contacts.push(contact);
            }
        }
        
        return contacts;
    },

    /**
     * 解析CSV行
     * @param {string} line - CSV行
     * @returns {Array} 值数组
     */
    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        
        result.push(current.trim());
        return result;
    }
};