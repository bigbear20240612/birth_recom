// 农历转换工具
// 支持农历与公历相互转换

class LunarCalendar {
  constructor() {
    // 农历数据表：1900年到2100年
    // 每年数据格式：前12位表示12个月的天数（0=29天, 1=30天），后4位表示闰月月份（0表示无闰月）
    this.lunarData = [
      0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
      0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
      0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
      0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
      0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
      0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
      0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
      0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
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
      0x0d520
    ];

    this.monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    this.chineseNumbers = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
    this.chineseMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '腊'];
  }

  // 判断是否为闰年
  isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  }

  // 获取某年的天数
  getYearDays(year) {
    return this.isLeapYear(year) ? 366 : 365;
  }

  // 获取农历某年某月的天数
  getLunarMonthDays(year, month) {
    if (year < 1900 || year > 2100) return 0;
    const yearData = this.lunarData[year - 1900];
    return (yearData & (0x10000 >> month)) ? 30 : 29;
  }

  // 获取农历某年闰月的月份
  getLeapMonth(year) {
    if (year < 1900 || year > 2100) return 0;
    return this.lunarData[year - 1900] & 0xf;
  }

  // 获取农历某年闰月的天数
  getLeapDays(year) {
    if (this.getLeapMonth(year) === 0) return 0;
    const yearData = this.lunarData[year - 1900];
    return (yearData & 0x10000) ? 30 : 29;
  }

  // 获取农历某年的总天数
  getLunarYearDays(year) {
    let sum = 348; // 12个月，每月29天
    for (let i = 0x8000; i > 0x8; i >>= 1) {
      sum += (this.lunarData[year - 1900] & i) ? 1 : 0;
    }
    return sum + this.getLeapDays(year);
  }

  // 将农历日期转换为公历日期
  lunarToSolar(lunarYear, lunarMonth, lunarDay, isLeapMonth = false) {
    if (lunarYear < 1900 || lunarYear > 2100) {
      throw new Error('年份超出范围');
    }

    let totalDays = 0;
    
    // 计算从1900年1月31日（农历1900年正月初一）到指定农历日期的天数
    for (let year = 1900; year < lunarYear; year++) {
      totalDays += this.getLunarYearDays(year);
    }

    let leapMonth = this.getLeapMonth(lunarYear);
    
    for (let month = 1; month < lunarMonth; month++) {
      totalDays += this.getLunarMonthDays(lunarYear, month);
      if (month === leapMonth) {
        totalDays += this.getLeapDays(lunarYear);
      }
    }

    if (isLeapMonth && lunarMonth === leapMonth) {
      totalDays += this.getLunarMonthDays(lunarYear, lunarMonth);
    }

    totalDays += lunarDay - 1;

    // 1900年1月31日是农历1900年正月初一
    let baseDate = new Date(1900, 0, 31);
    let resultDate = new Date(baseDate.getTime() + totalDays * 24 * 60 * 60 * 1000);

    return {
      year: resultDate.getFullYear(),
      month: resultDate.getMonth() + 1,
      day: resultDate.getDate()
    };
  }

  // 将公历日期转换为农历日期
  solarToLunar(solarYear, solarMonth, solarDay) {
    let baseDate = new Date(1900, 0, 31);
    let targetDate = new Date(solarYear, solarMonth - 1, solarDay);
    
    if (targetDate < baseDate) {
      throw new Error('日期超出范围');
    }

    let offset = Math.floor((targetDate.getTime() - baseDate.getTime()) / (24 * 60 * 60 * 1000));
    
    let lunarYear = 1900;
    let yearDays = this.getLunarYearDays(lunarYear);
    
    while (lunarYear < 2100 && offset >= yearDays) {
      offset -= yearDays;
      lunarYear++;
      yearDays = this.getLunarYearDays(lunarYear);
    }

    let leapMonth = this.getLeapMonth(lunarYear);
    let lunarMonth = 1;
    let isLeapMonth = false;
    
    while (lunarMonth <= 12 && offset >= 0) {
      let monthDays = this.getLunarMonthDays(lunarYear, lunarMonth);
      
      if (lunarMonth === leapMonth && !isLeapMonth) {
        // 处理闰月
        if (offset >= monthDays) {
          offset -= monthDays;
          monthDays = this.getLeapDays(lunarYear);
          if (offset >= monthDays) {
            offset -= monthDays;
            lunarMonth++;
          } else {
            isLeapMonth = true;
            break;
          }
        } else {
          break;
        }
      } else {
        if (offset >= monthDays) {
          offset -= monthDays;
          lunarMonth++;
          isLeapMonth = false;
        } else {
          break;
        }
      }
    }

    let lunarDay = offset + 1;

    return {
      year: lunarYear,
      month: lunarMonth,
      day: lunarDay,
      isLeapMonth: isLeapMonth
    };
  }

  // 格式化农历日期显示
  formatLunarDate(lunarYear, lunarMonth, lunarDay, isLeapMonth = false) {
    let monthStr = isLeapMonth ? `闰${this.chineseMonths[lunarMonth - 1]}` : this.chineseMonths[lunarMonth - 1];
    let dayStr = '';

    if (lunarDay <= 10) {
      dayStr = '初' + this.chineseNumbers[lunarDay];
    } else if (lunarDay < 20) {
      dayStr = '十' + this.chineseNumbers[lunarDay - 10];
    } else if (lunarDay === 20) {
      dayStr = '二十';
    } else if (lunarDay < 30) {
      dayStr = '廿' + this.chineseNumbers[lunarDay - 20];
    } else {
      dayStr = '三十';
    }

    return `${lunarYear}年${monthStr}月${dayStr}`;
  }

  // 计算下一个农历生日的公历日期
  getNextLunarBirthday(lunarBirthMonth, lunarBirthDay, currentYear = null) {
    if (!currentYear) {
      currentYear = new Date().getFullYear();
    }

    try {
      // 先尝试当前年份
      let solar = this.lunarToSolar(currentYear, lunarBirthMonth, lunarBirthDay);
      let birthdayDate = new Date(solar.year, solar.month - 1, solar.day);
      let today = new Date();
      today.setHours(0, 0, 0, 0);

      if (birthdayDate >= today) {
        return solar;
      }

      // 如果已经过了，计算明年的
      solar = this.lunarToSolar(currentYear + 1, lunarBirthMonth, lunarBirthDay);
      return solar;
    } catch (error) {
      console.error('计算农历生日出错:', error);
      return null;
    }
  }

  // 计算年龄（农历）
  calculateLunarAge(lunarBirthYear, lunarBirthMonth, lunarBirthDay, currentYear = null) {
    if (!currentYear) {
      currentYear = new Date().getFullYear();
    }

    try {
      let currentLunar = this.solarToLunar(currentYear, new Date().getMonth() + 1, new Date().getDate());
      let age = currentLunar.year - lunarBirthYear;

      // 如果还没到生日，年龄减1
      if (currentLunar.month < lunarBirthMonth || 
          (currentLunar.month === lunarBirthMonth && currentLunar.day < lunarBirthDay)) {
        age--;
      }

      return Math.max(0, age);
    } catch (error) {
      console.error('计算农历年龄出错:', error);
      return 0;
    }
  }
}

// 创建全局实例
window.lunarCalendar = new LunarCalendar();