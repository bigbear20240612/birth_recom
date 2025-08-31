/**
 * 生日管理器 - 处理生日计算、提醒和祝福生成
 * 整合农历转换和数据管理功能
 */

class BirthdayManager {
    constructor() {
        this.blessingTemplates = {
            warm: {
                name: '温馨祝福',
                icon: '🤗',
                templates: [
                    '亲爱的{name}，今天是你的生日，祝你生日快乐！愿你的每一天都充满阳光与欢笑，愿你的人生路上永远有温暖相伴。{relation_wish}',
                    '{name}，在这特殊的日子里，送上我最真挚的祝福。愿你的生活如春花般绚烂，如夏日般热情，如秋叶般多彩，如冬雪般纯净。',
                    '生日快乐，{name}！愿这一年里，你的笑容比阳光更灿烂，你的快乐比糖果更甜蜜，你的幸福比星空更璀璨。{age_wish}'
                ]
            },
            funny: {
                name: '幽默风趣',
                icon: '😄',
                templates: [
                    '哈哈，{name}又长大一岁啦！别担心变老，你只是在变得更加vintage而已！生日快乐，愿你永远年轻有趣！',
                    '{name}生日快乐！虽然蛋糕上的蜡烛越来越多，但你的魅力却越来越亮眼。记住，年龄只是一个数字，重要的是保持一颗年轻的心！',
                    '恭喜{name}成功升级到{age}版本！新版本功能更强大，智慧更丰富，魅力值也MAX了！生日快乐！'
                ]
            },
            formal: {
                name: '正式庄重',
                icon: '🎩',
                templates: [
                    '尊敬的{name}，值此生辰之际，谨向您致以最诚挚的祝贺。祝您身体健康，工作顺利，家庭幸福，万事如意！',
                    '在{name}先生/女士生日这个特殊的日子里，祝愿您事业蒸蒸日上，生活美满安康，前程似锦，福寿双全！',
                    '{name}，祝贺您又迎来了人生中的一个重要里程碑。愿您在新的一岁里，心想事成，步步高升，幸福安康！'
                ]
            },
            creative: {
                name: '创意个性',
                icon: '🎨',
                templates: [
                    '🎂今天全世界都在为{name}庆祝！🎈因为{years_ago}年前的今天，这个世界迎来了一个特别的存在。✨愿你的生活像调色盘一样丰富多彩！',
                    '📅历史上的今天：{name}诞生！这是一个值得纪念的日子，从此世界多了一份美好。🌟生日快乐，愿你的故事精彩纷呈！',
                    '{name}，你就像一本精彩的书，每一年都是新的章节。📖今天翻开第{age}章，愿这一章写满惊喜、成长和快乐！🎉'
                ]
            }
        };

        this.relationWishes = {
            '家人': '愿我们的家庭永远温暖和睦，愿你在家人的陪伴下度过每一个美好的日子。',
            '朋友': '感谢你一直以来的友谊，愿我们的友谊之花永远绽放，愿你的人生路上朋友满天下。',
            '同事': '愿你在工作中取得更大的成就，愿我们的合作越来越愉快，共同创造美好的明天。',
            '恋人': '愿我们的爱情像美酒一样越来越醇香，愿我们携手走过人生的每一个春夏秋冬。',
            '其他': '愿你的生活充满精彩，愿你的未来一片光明。'
        };

        // 初始化时间相关配置
        this.initTimeConfig();
    }

    /**
     * 初始化时间配置
     */
    initTimeConfig() {
        this.today = new Date();
        this.currentYear = this.today.getFullYear();
        this.currentMonth = this.today.getMonth() + 1;
        this.currentDay = this.today.getDate();
    }

    /**
     * 更新当前时间（用于测试或跨日期更新）
     */
    updateCurrentTime() {
        this.initTimeConfig();
    }

    // ==================== 生日计算核心功能 ====================

    /**
     * 计算到生日还有多少天
     * @param {Object} contact - 联系人信息
     * @returns {number} 剩余天数，0表示今天是生日，负数表示已过生日
     */
    getDaysUntilBirthday(contact) {
        try {
            const birthday = contact.birthday;
            let birthdayThisYear;

            if (birthday.isLunar) {
                // 农历生日处理
                birthdayThisYear = window.LunarUtils.getLunarBirthdayInYear(
                    birthday.year, 
                    birthday.month, 
                    birthday.day, 
                    this.currentYear
                );
                
                if (!birthdayThisYear) {
                    // 如果当年没有对应的农历日期，尝试下一年
                    birthdayThisYear = window.LunarUtils.getLunarBirthdayInYear(
                        birthday.year, 
                        birthday.month, 
                        birthday.day, 
                        this.currentYear + 1
                    );
                }
            } else {
                // 公历生日处理
                birthdayThisYear = new Date(this.currentYear, birthday.month - 1, birthday.day);
            }

            if (!birthdayThisYear) return 999; // 转换失败

            // 如果今年生日已过，计算明年的生日
            if (birthdayThisYear < this.today) {
                const nextYear = this.currentYear + 1;
                if (birthday.isLunar) {
                    birthdayThisYear = window.LunarUtils.getLunarBirthdayInYear(
                        birthday.year, 
                        birthday.month, 
                        birthday.day, 
                        nextYear
                    );
                } else {
                    birthdayThisYear = new Date(nextYear, birthday.month - 1, birthday.day);
                }
            }

            if (!birthdayThisYear) return 999;

            // 计算天数差
            const diffTime = birthdayThisYear.getTime() - this.today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            return Math.max(0, diffDays);
        } catch (error) {
            console.error('计算生日天数错误:', error);
            return 999;
        }
    }

    /**
     * 计算联系人年龄
     * @param {Object} contact - 联系人信息
     * @returns {number} 年龄
     */
    calculateAge(contact) {
        const birthday = contact.birthday;
        if (!birthday.year) return null;

        let age = this.currentYear - birthday.year;

        // 检查今年生日是否已过
        const daysUntilBirthday = this.getDaysUntilBirthday(contact);
        if (daysUntilBirthday > 0) {
            age--; // 生日还没到，年龄减1
        }

        return Math.max(0, age);
    }

    /**
     * 判断今天是否为某人生日
     * @param {Object} contact - 联系人信息
     * @returns {boolean} 是否为生日
     */
    isTodayBirthday(contact) {
        return this.getDaysUntilBirthday(contact) === 0;
    }

    /**
     * 获取即将到来的生日列表
     * @param {number} days - 未来多少天内的生日，默认30天
     * @returns {Array} 生日列表
     */
    getUpcomingBirthdays(days = 30) {
        const contacts = window.dataManager.getAllContacts();
        const upcoming = [];

        contacts.forEach(contact => {
            const daysUntil = this.getDaysUntilBirthday(contact);
            if (daysUntil >= 0 && daysUntil <= days) {
                upcoming.push({
                    ...contact,
                    daysUntil,
                    age: this.calculateAge(contact),
                    isToday: daysUntil === 0
                });
            }
        });

        // 按剩余天数排序
        return upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
    }

    /**
     * 获取今日生日列表
     * @returns {Array} 今日生日联系人列表
     */
    getTodayBirthdays() {
        return this.getUpcomingBirthdays(0).filter(contact => contact.isToday);
    }

    /**
     * 获取本月生日列表
     * @returns {Array} 本月生日联系人列表
     */
    getThisMonthBirthdays() {
        const contacts = window.dataManager.getAllContacts();
        const thisMonth = [];

        contacts.forEach(contact => {
            const birthday = contact.birthday;
            let birthdayThisYear;

            if (birthday.isLunar) {
                birthdayThisYear = window.LunarUtils.getLunarBirthdayInYear(
                    birthday.year, birthday.month, birthday.day, this.currentYear
                );
            } else {
                birthdayThisYear = new Date(this.currentYear, birthday.month - 1, birthday.day);
            }

            if (birthdayThisYear && birthdayThisYear.getMonth() + 1 === this.currentMonth) {
                thisMonth.push({
                    ...contact,
                    birthdayThisYear,
                    age: this.calculateAge(contact),
                    daysUntil: this.getDaysUntilBirthday(contact)
                });
            }
        });

        return thisMonth.sort((a, b) => a.birthdayThisYear.getDate() - b.birthdayThisYear.getDate());
    }

    // ==================== 日历功能 ====================

    /**
     * 生成指定月份的日历数据
     * @param {number} year - 年份
     * @param {number} month - 月份
     * @returns {Object} 日历数据
     */
    generateCalendarData(year, month) {
        const firstDay = new Date(year, month - 1, 1);
        const lastDay = new Date(year, month, 0);
        const daysInMonth = lastDay.getDate();
        const startWeekDay = firstDay.getDay(); // 0=周日, 1=周一, ...
        
        const calendar = {
            year,
            month,
            monthName: `${year}年${month}月`,
            daysInMonth,
            startWeekDay,
            days: []
        };

        // 生成前一个月的尾部日期
        const prevMonth = month === 1 ? 12 : month - 1;
        const prevYear = month === 1 ? year - 1 : year;
        const prevLastDay = new Date(prevYear, prevMonth, 0).getDate();
        
        for (let i = startWeekDay - 1; i >= 0; i--) {
            const day = prevLastDay - i;
            calendar.days.push({
                date: day,
                isCurrentMonth: false,
                isToday: false,
                birthdays: []
            });
        }

        // 生成当前月的日期
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month - 1, day);
            const isToday = date.toDateString() === this.today.toDateString();
            
            calendar.days.push({
                date: day,
                isCurrentMonth: true,
                isToday,
                birthdays: this.getBirthdaysForDate(date)
            });
        }

        // 生成下一个月的开头日期，补足6*7=42格
        const remainingDays = 42 - calendar.days.length;
        for (let day = 1; day <= remainingDays; day++) {
            calendar.days.push({
                date: day,
                isCurrentMonth: false,
                isToday: false,
                birthdays: []
            });
        }

        return calendar;
    }

    /**
     * 获取指定日期的生日信息
     * @param {Date} date - 日期
     * @returns {Array} 该日期的生日列表
     */
    getBirthdaysForDate(date) {
        const contacts = window.dataManager.getAllContacts();
        const birthdays = [];

        contacts.forEach(contact => {
            const birthday = contact.birthday;
            let birthdayDate;

            if (birthday.isLunar) {
                // 农历生日：转换当年的农历日期为公历
                birthdayDate = window.LunarUtils.getLunarBirthdayInYear(
                    birthday.year, birthday.month, birthday.day, date.getFullYear()
                );
            } else {
                // 公历生日
                birthdayDate = new Date(date.getFullYear(), birthday.month - 1, birthday.day);
            }

            if (birthdayDate && birthdayDate.toDateString() === date.toDateString()) {
                birthdays.push({
                    ...contact,
                    age: this.calculateAge(contact)
                });
            }
        });

        return birthdays;
    }

    // ==================== 祝福语生成 ====================

    /**
     * 生成个性化祝福语
     * @param {Object} contact - 联系人信息
     * @param {string} templateType - 模板类型
     * @returns {string} 生成的祝福语
     */
    generateBlessing(contact, templateType = 'warm') {
        const template = this.blessingTemplates[templateType];
        if (!template) return '生日快乐！';

        const templates = template.templates;
        const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
        
        const age = this.calculateAge(contact);
        const yearsAgo = age || 0;
        
        const replacements = {
            '{name}': contact.name,
            '{age}': age ? `${age}岁` : '',
            '{years_ago}': yearsAgo,
            '{relation_wish}': this.relationWishes[contact.relation] || this.relationWishes['其他'],
            '{age_wish}': age ? `愿你的${age}岁充满惊喜和成长！` : ''
        };

        let blessing = randomTemplate;
        Object.keys(replacements).forEach(key => {
            blessing = blessing.replace(new RegExp(key, 'g'), replacements[key]);
        });

        // 清理多余的空格和标点
        blessing = blessing.replace(/\s+/g, ' ').trim();
        blessing = blessing.replace(/[，。！？]\s*[，。！？]/g, '，');

        return blessing;
    }

    /**
     * 获取所有可用的祝福模板
     * @returns {Object} 模板信息
     */
    getBlessingTemplates() {
        return this.blessingTemplates;
    }

    /**
     * 保存生成的祝福语
     * @param {string} contactId - 联系人ID
     * @param {string} templateType - 模板类型
     * @param {string} content - 祝福内容
     * @returns {string} 保存的祝福语ID
     */
    saveBlessing(contactId, templateType, content) {
        const contact = window.dataManager.getContact(contactId);
        if (!contact) return null;

        const blessingData = {
            contactId,
            contactName: contact.name,
            template: templateType,
            content
        };

        return window.dataManager.saveBlessing(blessingData);
    }

    // ==================== 提醒功能 ====================

    /**
     * 检查需要提醒的生日
     * @returns {Array} 需要提醒的联系人列表
     */
    checkReminders() {
        const settings = window.dataManager.getSettings();
        const reminderDays = settings.reminderDays || 1;
        
        return this.getUpcomingBirthdays(reminderDays);
    }

    /**
     * 生成提醒消息
     * @param {Object} contact - 联系人信息
     * @returns {Object} 提醒消息对象
     */
    generateReminderMessage(contact) {
        const daysUntil = this.getDaysUntilBirthday(contact);
        const age = this.calculateAge(contact);
        
        let title, message, type;

        if (daysUntil === 0) {
            title = '🎂 今日生日提醒';
            message = `今天是${contact.name}的生日！${age ? `今年${age}岁。` : ''}别忘了送上祝福哦！`;
            type = 'birthday-today';
        } else if (daysUntil === 1) {
            title = '⏰ 明日生日提醒';
            message = `明天是${contact.name}的生日，${age ? `即将${age + 1}岁，` : ''}记得准备祝福和礼物！`;
            type = 'birthday-tomorrow';
        } else {
            title = '📅 生日提醒';
            message = `${contact.name}的生日还有${daysUntil}天${age ? `，即将${age + 1}岁` : ''}，可以开始准备了！`;
            type = 'birthday-upcoming';
        }

        return { title, message, type, contact, daysUntil };
    }

    /**
     * 发送浏览器通知（如果支持）
     * @param {Object} reminder - 提醒信息
     */
    sendNotification(reminder) {
        if (!('Notification' in window)) {
            console.log('此浏览器不支持桌面通知');
            return;
        }

        if (Notification.permission === 'granted') {
            const notification = new Notification(reminder.title, {
                body: reminder.message,
                icon: '🎂',
                tag: reminder.contact.id
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.sendNotification(reminder);
                }
            });
        }
    }

    // ==================== 数据统计 ====================

    /**
     * 获取生日统计信息
     * @returns {Object} 统计数据
     */
    getBirthdayStats() {
        const contacts = window.dataManager.getAllContacts();
        const today = this.getTodayBirthdays();
        const upcoming = this.getUpcomingBirthdays(7); // 一周内
        const thisMonth = this.getThisMonthBirthdays();

        // 按关系分组统计
        const relationStats = {};
        contacts.forEach(contact => {
            const relation = contact.relation || '其他';
            if (!relationStats[relation]) {
                relationStats[relation] = { total: 0, thisMonth: 0 };
            }
            relationStats[relation].total++;
            
            if (thisMonth.find(b => b.id === contact.id)) {
                relationStats[relation].thisMonth++;
            }
        });

        // 按月份统计生日分布
        const monthStats = {};
        for (let month = 1; month <= 12; month++) {
            monthStats[month] = 0;
        }

        contacts.forEach(contact => {
            const birthday = contact.birthday;
            if (birthday.isLunar) {
                // 农历生日需要转换才能统计
                try {
                    const solarDate = window.LunarUtils.getLunarBirthdayInYear(
                        birthday.year, birthday.month, birthday.day, this.currentYear
                    );
                    if (solarDate) {
                        monthStats[solarDate.getMonth() + 1]++;
                    }
                } catch (error) {
                    console.warn('农历转换失败:', error);
                }
            } else {
                monthStats[birthday.month]++;
            }
        });

        return {
            total: contacts.length,
            todayCount: today.length,
            upcomingCount: upcoming.length,
            thisMonthCount: thisMonth.length,
            lunarBirthdays: contacts.filter(c => c.birthday.isLunar).length,
            solarBirthdays: contacts.filter(c => !c.birthday.isLunar).length,
            relationStats,
            monthStats,
            averageAge: this.calculateAverageAge(contacts)
        };
    }

    /**
     * 计算平均年龄
     * @param {Array} contacts - 联系人列表
     * @returns {number} 平均年龄
     */
    calculateAverageAge(contacts) {
        const ages = contacts
            .map(contact => this.calculateAge(contact))
            .filter(age => age !== null && age > 0);
        
        if (ages.length === 0) return 0;
        
        const sum = ages.reduce((total, age) => total + age, 0);
        return Math.round(sum / ages.length);
    }

    // ==================== 工具方法 ====================

    /**
     * 格式化生日显示文本
     * @param {Object} contact - 联系人信息
     * @returns {string} 格式化的生日文本
     */
    formatBirthdayDisplay(contact) {
        const birthday = contact.birthday;
        if (birthday.isLunar) {
            return window.LunarUtils.formatBirthdayText(birthday);
        } else {
            return `${birthday.month}月${birthday.day}日`;
        }
    }

    /**
     * 格式化剩余天数显示
     * @param {number} days - 剩余天数
     * @returns {string} 格式化的天数文本
     */
    formatDaysUntil(days) {
        if (days === 0) return '今天';
        if (days === 1) return '明天';
        if (days <= 7) return `${days}天后`;
        if (days <= 30) return `${days}天后`;
        return `${Math.ceil(days / 30)}个月后`;
    }

    /**
     * 获取生日重要程度
     * @param {Object} contact - 联系人信息
     * @returns {string} 重要程度等级
     */
    getBirthdayImportance(contact) {
        const age = this.calculateAge(contact);
        const intimacy = contact.intimacy || 3;
        
        // 重要年龄：整十年龄、18岁、成年等
        const importantAges = [18, 20, 30, 40, 50, 60, 70, 80, 90, 100];
        const isImportantAge = age && importantAges.includes(age);
        
        if (isImportantAge && intimacy >= 4) return 'critical';
        if (intimacy >= 4) return 'high';
        if (isImportantAge || intimacy >= 3) return 'medium';
        return 'low';
    }
}

// 创建全局生日管理器实例
window.birthdayManager = new BirthdayManager();

// 工具函数
window.BirthdayUtils = {
    /**
     * 生成生日卡片HTML
     * @param {Object} contact - 联系人信息
     * @param {Object} options - 选项
     * @returns {string} HTML字符串
     */
    generateBirthdayCardHTML(contact, options = {}) {
        const isToday = window.birthdayManager.isTodayBirthday(contact);
        const daysUntil = window.birthdayManager.getDaysUntilBirthday(contact);
        const age = window.birthdayManager.calculateAge(contact);
        const birthdayText = window.birthdayManager.formatBirthdayDisplay(contact);
        const daysText = window.birthdayManager.formatDaysUntil(daysUntil);
        
        const cardClass = isToday ? 'birthday-card today' : 'upcoming-card';
        const avatarClass = isToday ? 'birthday-avatar today' : 'upcoming-avatar';
        
        return `
            <div class="${cardClass}" data-contact-id="${contact.id}">
                <div class="${avatarClass}">${contact.avatar}</div>
                <div class="birthday-info">
                    <div class="birthday-name">${contact.name}</div>
                    <div class="birthday-meta">
                        <span class="birthday-date">${birthdayText}</span>
                        <span class="contact-relation">${contact.relation}</span>
                        ${age ? `<span class="contact-age">${age}岁</span>` : ''}
                    </div>
                    ${isToday ? '' : `<div class="upcoming-days">还有 <span class="days-count">${daysUntil}</span> 天</div>`}
                </div>
                ${options.showActions ? `
                    <div class="birthday-actions">
                        <button class="btn-secondary" onclick="generateBlessingForContact('${contact.id}')">
                            💝 生成祝福
                        </button>
                        ${isToday ? `<button class="btn-primary" onclick="sendBlessingToContact('${contact.id}')">🎂 发送祝福</button>` : ''}
                    </div>
                ` : ''}
            </div>
        `;
    },

    /**
     * 生成日历单元格HTML
     * @param {Object} dayData - 日期数据
     * @returns {string} HTML字符串
     */
    generateCalendarDayHTML(dayData) {
        let classes = 'calendar-day';
        if (!dayData.isCurrentMonth) classes += ' other-month';
        if (dayData.isToday) classes += ' today';
        if (dayData.birthdays.length > 0) classes += ' has-birthday';
        
        const birthdayIndicators = dayData.birthdays.map(birthday => 
            `<div class="birthday-indicator" title="${birthday.name}的生日"></div>`
        ).join('');
        
        return `
            <div class="${classes}" data-date="${dayData.date}">
                <div class="day-number">${dayData.date}</div>
                ${birthdayIndicators}
            </div>
        `;
    },

    /**
     * 检查并发送生日提醒
     */
    checkAndSendReminders() {
        const reminders = window.birthdayManager.checkReminders();
        
        reminders.forEach(contact => {
            const reminderMsg = window.birthdayManager.generateReminderMessage(contact);
            
            // 发送浏览器通知
            window.birthdayManager.sendNotification(reminderMsg);
            
            // 显示应用内通知
            if (window.showToast) {
                window.showToast(reminderMsg.message, reminderMsg.type === 'birthday-today' ? 'success' : 'info');
            }
        });
    },

    /**
     * 初始化生日提醒检查
     */
    initReminderCheck() {
        // 页面加载时检查一次
        this.checkAndSendReminders();
        
        // 每小时检查一次
        setInterval(() => {
            this.checkAndSendReminders();
        }, 60 * 60 * 1000);
        
        // 每天午夜检查一次（更新日期）
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 1, 0, 0); // 0点1分
        
        const msUntilTomorrow = tomorrow.getTime() - now.getTime();
        setTimeout(() => {
            window.birthdayManager.updateCurrentTime();
            this.checkAndSendReminders();
            
            // 然后每24小时检查一次
            setInterval(() => {
                window.birthdayManager.updateCurrentTime();
                this.checkAndSendReminders();
            }, 24 * 60 * 60 * 1000);
        }, msUntilTomorrow);
    }
};