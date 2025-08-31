/**
 * 农历转换工具模块
 * 提供公历与农历的相互转换功能
 */

class LunarCalendar {
    constructor() {
        // 农历月份天数表 (1900-2100)
        this.lunarMonthDays = [
            0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
            0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
            0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
            0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
            0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
            0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5d0, 0x14573, 0x052d0, 0x0a9a8, 0x0e950, 0x06aa0,
            0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
            0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b5a0, 0x195a6,
            0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
            0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
            0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
            0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
            0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
            0x05aa0, 0x076a3, 0x096d0, 0x04bd7, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
            0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
            0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
            0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
            0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
            0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
            0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
            0x0d520, 0x0dda0
        ];

        // 农历月份名称
        this.lunarMonths = [
            '正月', '二月', '三月', '四月', '五月', '六月',
            '七月', '八月', '九月', '十月', '冬月', '腊月'
        ];

        // 农历日期名称
        this.lunarDays = [
            '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
            '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
            '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
        ];

        // 天干地支
        this.heavenlyStems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
        this.earthlyBranches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
        this.zodiacAnimals = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

        // 农历基准日期 (1900年1月31日为正月初一)
        this.lunarBaseDate = new Date(1900, 0, 31);
        this.lunarBaseYear = 1900;
    }

    /**
     * 获取指定年份的闰月
     * @param {number} year - 农历年份
     * @returns {number} 闰月月份，0表示无闰月
     */
    getLeapMonth(year) {
        const yearData = this.lunarMonthDays[year - this.lunarBaseYear];
        return yearData & 0xf;
    }

    /**
     * 获取指定年份闰月的天数
     * @param {number} year - 农历年份
     * @returns {number} 闰月天数
     */
    getLeapMonthDays(year) {
        if (this.getLeapMonth(year)) {
            const yearData = this.lunarMonthDays[year - this.lunarBaseYear];
            return (yearData & 0x10000) ? 30 : 29;
        }
        return 0;
    }

    /**
     * 获取指定年份指定月份的天数
     * @param {number} year - 农历年份
     * @param {number} month - 农历月份
     * @returns {number} 月份天数
     */
    getMonthDays(year, month) {
        const yearData = this.lunarMonthDays[year - this.lunarBaseYear];
        return (yearData & (0x10000 >> month)) ? 30 : 29;
    }

    /**
     * 获取指定年份的总天数
     * @param {number} year - 农历年份
     * @returns {number} 年份总天数
     */
    getYearDays(year) {
        let days = 348;
        for (let i = 0x8000; i > 0x8; i >>= 1) {
            const yearData = this.lunarMonthDays[year - this.lunarBaseYear];
            days += (yearData & i) ? 1 : 0;
        }
        return days + this.getLeapMonthDays(year);
    }

    /**
     * 公历转农历
     * @param {Date|string} date - 公历日期
     * @returns {Object} 农历日期对象
     */
    solarToLunar(date) {
        if (typeof date === 'string') {
            date = new Date(date);
        }

        let year = this.lunarBaseYear;
        let month = 1;
        let day = 1;
        let leap = false;

        // 计算距离基准日期的天数
        const diffDays = Math.floor((date.getTime() - this.lunarBaseDate.getTime()) / (24 * 60 * 60 * 1000));
        
        if (diffDays < 0) {
            throw new Error('日期超出支持范围');
        }

        let remainDays = diffDays;

        // 计算年份
        while (remainDays > 0) {
            const yearDays = this.getYearDays(year);
            if (remainDays >= yearDays) {
                remainDays -= yearDays;
                year++;
            } else {
                break;
            }
        }

        // 计算月份和日期
        const leapMonth = this.getLeapMonth(year);
        let isLeapMonth = false;

        for (let i = 1; i <= 12 && remainDays > 0; i++) {
            let monthDays;
            
            if (leapMonth > 0 && i === (leapMonth + 1) && !isLeapMonth) {
                // 闰月
                i--;
                isLeapMonth = true;
                monthDays = this.getLeapMonthDays(year);
            } else {
                monthDays = this.getMonthDays(year, i);
            }

            if (remainDays >= monthDays) {
                remainDays -= monthDays;
                if (isLeapMonth) {
                    isLeapMonth = false;
                }
            } else {
                month = i;
                day = remainDays + 1;
                leap = isLeapMonth;
                break;
            }
        }

        return {
            year,
            month,
            day,
            leap,
            monthName: (leap ? '闰' : '') + this.lunarMonths[month - 1],
            dayName: this.lunarDays[day - 1],
            yearName: this.getYearName(year),
            zodiac: this.getZodiac(year),
            toString: function() {
                return `${this.yearName}年${this.monthName}${this.dayName}`;
            },
            toShortString: function() {
                return `${this.monthName}${this.dayName}`;
            }
        };
    }

    /**
     * 农历转公历
     * @param {number} year - 农历年份
     * @param {number} month - 农历月份
     * @param {number} day - 农历日期
     * @param {boolean} leap - 是否闰月
     * @returns {Date} 公历日期
     */
    lunarToSolar(year, month, day, leap = false) {
        if (year < this.lunarBaseYear || year > 2100) {
            throw new Error('年份超出支持范围 (1900-2100)');
        }

        let totalDays = 0;

        // 计算从基准年到目标年的总天数
        for (let y = this.lunarBaseYear; y < year; y++) {
            totalDays += this.getYearDays(y);
        }

        // 计算目标年从正月到目标月的天数
        const leapMonth = this.getLeapMonth(year);
        
        for (let m = 1; m < month; m++) {
            totalDays += this.getMonthDays(year, m);
            
            // 如果有闰月且在目标月之前
            if (leapMonth > 0 && m === leapMonth) {
                totalDays += this.getLeapMonthDays(year);
            }
        }

        // 如果目标月是闰月
        if (leap && leapMonth === month) {
            totalDays += this.getMonthDays(year, month);
        }

        // 加上目标日期
        totalDays += day - 1;

        // 计算最终日期
        const resultDate = new Date(this.lunarBaseDate.getTime() + totalDays * 24 * 60 * 60 * 1000);
        return resultDate;
    }

    /**
     * 获取农历年份的天干地支表示
     * @param {number} year - 农历年份
     * @returns {string} 天干地支年名
     */
    getYearName(year) {
        const stemIndex = (year - 4) % 10;
        const branchIndex = (year - 4) % 12;
        return this.heavenlyStems[stemIndex] + this.earthlyBranches[branchIndex];
    }

    /**
     * 获取生肖
     * @param {number} year - 农历年份
     * @returns {string} 生肖
     */
    getZodiac(year) {
        return this.zodiacAnimals[(year - 4) % 12];
    }

    /**
     * 判断是否为农历闰年
     * @param {number} year - 农历年份
     * @returns {boolean} 是否为闰年
     */
    isLeapYear(year) {
        return this.getLeapMonth(year) > 0;
    }

    /**
     * 获取今天的农历日期
     * @returns {Object} 今天的农历日期对象
     */
    getTodayLunar() {
        return this.solarToLunar(new Date());
    }

    /**
     * 格式化农历日期为字符串
     * @param {number} year - 农历年份
     * @param {number} month - 农历月份
     * @param {number} day - 农历日期
     * @param {boolean} leap - 是否闰月
     * @returns {string} 格式化的农历日期字符串
     */
    formatLunar(year, month, day, leap = false) {
        const monthName = (leap ? '闰' : '') + this.lunarMonths[month - 1];
        const dayName = this.lunarDays[day - 1];
        const yearName = this.getYearName(year);
        const zodiac = this.getZodiac(year);
        
        return {
            full: `${yearName}年${monthName}${dayName}`,
            short: `${monthName}${dayName}`,
            year: yearName,
            month: monthName,
            day: dayName,
            zodiac: zodiac
        };
    }

    /**
     * 计算两个日期之间的农历月数差
     * @param {Object} startLunar - 开始农历日期
     * @param {Object} endLunar - 结束农历日期
     * @returns {number} 月数差
     */
    getMonthDiff(startLunar, endLunar) {
        let months = 0;
        
        if (endLunar.year > startLunar.year) {
            months = (endLunar.year - startLunar.year) * 12;
        }
        
        months += endLunar.month - startLunar.month;
        
        if (endLunar.day < startLunar.day) {
            months--;
        }
        
        return months;
    }

    /**
     * 获取指定年份的所有节气日期
     * @param {number} year - 公历年份
     * @returns {Array} 节气日期数组
     */
    getSolarTerms(year) {
        // 简化的二十四节气计算（基于平均值）
        const solarTerms = [
            { name: '立春', date: this.getSolarTermDate(year, 2, 4) },
            { name: '雨水', date: this.getSolarTermDate(year, 2, 19) },
            { name: '惊蛰', date: this.getSolarTermDate(year, 3, 6) },
            { name: '春分', date: this.getSolarTermDate(year, 3, 21) },
            { name: '清明', date: this.getSolarTermDate(year, 4, 5) },
            { name: '谷雨', date: this.getSolarTermDate(year, 4, 20) },
            { name: '立夏', date: this.getSolarTermDate(year, 5, 6) },
            { name: '小满', date: this.getSolarTermDate(year, 5, 21) },
            { name: '芒种', date: this.getSolarTermDate(year, 6, 6) },
            { name: '夏至', date: this.getSolarTermDate(year, 6, 22) },
            { name: '小暑', date: this.getSolarTermDate(year, 7, 7) },
            { name: '大暑', date: this.getSolarTermDate(year, 7, 23) },
            { name: '立秋', date: this.getSolarTermDate(year, 8, 8) },
            { name: '处暑', date: this.getSolarTermDate(year, 8, 23) },
            { name: '白露', date: this.getSolarTermDate(year, 9, 8) },
            { name: '秋分', date: this.getSolarTermDate(year, 9, 23) },
            { name: '寒露', date: this.getSolarTermDate(year, 10, 8) },
            { name: '霜降', date: this.getSolarTermDate(year, 10, 24) },
            { name: '立冬', date: this.getSolarTermDate(year, 11, 7) },
            { name: '小雪', date: this.getSolarTermDate(year, 11, 22) },
            { name: '大雪', date: this.getSolarTermDate(year, 12, 7) },
            { name: '冬至', date: this.getSolarTermDate(year, 12, 22) },
            { name: '小寒', date: this.getSolarTermDate(year, 1, 6) },
            { name: '大寒', date: this.getSolarTermDate(year, 1, 20) }
        ];
        
        return solarTerms;
    }

    /**
     * 获取节气日期（简化计算）
     * @param {number} year - 年份
     * @param {number} month - 月份
     * @param {number} day - 日期
     * @returns {Date} 节气日期
     */
    getSolarTermDate(year, month, day) {
        // 这里使用平均日期，实际应用中可以使用更精确的算法
        return new Date(year, month - 1, day);
    }

    /**
     * 检查日期是否为农历节日
     * @param {number} month - 农历月份
     * @param {number} day - 农历日期
     * @returns {string|null} 节日名称，无节日返回null
     */
    getLunarFestival(month, day) {
        const festivals = {
            '1-1': '春节',
            '1-15': '元宵节',
            '2-2': '龙头节',
            '5-5': '端午节',
            '7-7': '七夕节',
            '7-15': '中元节',
            '8-15': '中秋节',
            '9-9': '重阳节',
            '12-8': '腊八节',
            '12-23': '小年',
            '12-30': '除夕'
        };
        
        const key = `${month}-${day}`;
        return festivals[key] || null;
    }
}

// 创建全局实例
window.lunarCalendar = new LunarCalendar();

// 工具函数
window.LunarUtils = {
    /**
     * 将公历日期转换为农历显示文本
     * @param {Date|string} date - 公历日期
     * @returns {string} 农历显示文本
     */
    solarToLunarText(date) {
        try {
            const lunar = window.lunarCalendar.solarToLunar(date);
            return lunar.toString();
        } catch (error) {
            console.error('农历转换错误:', error);
            return '转换失败';
        }
    },

    /**
     * 获取农历生日在指定年份的公历日期
     * @param {number} lunarYear - 原农历年份
     * @param {number} lunarMonth - 农历月份
     * @param {number} lunarDay - 农历日期
     * @param {number} targetYear - 目标公历年份
     * @returns {Date|null} 公历日期
     */
    getLunarBirthdayInYear(lunarYear, lunarMonth, lunarDay, targetYear) {
        try {
            // 首先尝试在目标年份找到对应的农历日期
            const lunarInTargetYear = window.lunarCalendar.solarToLunar(new Date(targetYear, 0, 1));
            const targetLunarYear = lunarInTargetYear.year;
            
            // 检查是否有闰月
            const isOriginalLeap = window.lunarCalendar.getLeapMonth(lunarYear) === lunarMonth;
            const targetLeapMonth = window.lunarCalendar.getLeapMonth(targetLunarYear);
            
            let useLeap = false;
            if (isOriginalLeap && targetLeapMonth === lunarMonth) {
                useLeap = true;
            }
            
            return window.lunarCalendar.lunarToSolar(targetLunarYear, lunarMonth, lunarDay, useLeap);
        } catch (error) {
            console.error('农历生日转换错误:', error);
            return null;
        }
    },

    /**
     * 计算到下一个生日还有多少天
     * @param {Object} birthdayInfo - 生日信息 {isLunar, year, month, day}
     * @returns {number} 剩余天数，-1表示今天是生日
     */
    getDaysUntilBirthday(birthdayInfo) {
        const today = new Date();
        const currentYear = today.getFullYear();
        let birthdayThisYear;

        if (birthdayInfo.isLunar) {
            birthdayThisYear = this.getLunarBirthdayInYear(
                birthdayInfo.year, 
                birthdayInfo.month, 
                birthdayInfo.day, 
                currentYear
            );
        } else {
            birthdayThisYear = new Date(currentYear, birthdayInfo.month - 1, birthdayInfo.day);
        }

        if (!birthdayThisYear) return 999; // 转换失败

        // 如果今年生日已过，计算明年的生日
        if (birthdayThisYear < today) {
            if (birthdayInfo.isLunar) {
                birthdayThisYear = this.getLunarBirthdayInYear(
                    birthdayInfo.year, 
                    birthdayInfo.month, 
                    birthdayInfo.day, 
                    currentYear + 1
                );
            } else {
                birthdayThisYear = new Date(currentYear + 1, birthdayInfo.month - 1, birthdayInfo.day);
            }
        }

        if (!birthdayThisYear) return 999;

        // 计算天数差
        const diffTime = birthdayThisYear.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays === 0 ? -1 : diffDays; // -1表示今天是生日
    },

    /**
     * 判断今天是否为某人生日
     * @param {Object} birthdayInfo - 生日信息
     * @returns {boolean} 是否为生日
     */
    isTodayBirthday(birthdayInfo) {
        return this.getDaysUntilBirthday(birthdayInfo) === -1;
    },

    /**
     * 格式化生日显示文本
     * @param {Object} birthdayInfo - 生日信息
     * @returns {string} 格式化的生日文本
     */
    formatBirthdayText(birthdayInfo) {
        if (birthdayInfo.isLunar) {
            const formatted = window.lunarCalendar.formatLunar(
                birthdayInfo.year, 
                birthdayInfo.month, 
                birthdayInfo.day
            );
            return formatted.short + ' (农历)';
        } else {
            return `${birthdayInfo.month}月${birthdayInfo.day}日`;
        }
    }
};