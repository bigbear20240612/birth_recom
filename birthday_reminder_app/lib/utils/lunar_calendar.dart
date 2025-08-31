/// 农历转换工具类
/// 支持1900-2100年的农历与公历相互转换
class LunarCalendar {
  static final LunarCalendar _instance = LunarCalendar._internal();
  factory LunarCalendar() => _instance;
  LunarCalendar._internal();

  // 农历数据表：1900年到2100年
  static const List<int> _lunarData = [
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

  static const List<String> _chineseMonths = [
    '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '腊'
  ];

  static const List<String> _chineseDays = [
    '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
  ];

  /// 判断是否为闰年
  bool _isLeapYear(int year) {
    return (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
  }

  /// 获取农历某年某月的天数
  int _getLunarMonthDays(int year, int month) {
    if (year < 1900 || year > 2100) return 0;
    final yearData = _lunarData[year - 1900];
    return (yearData & (0x10000 >> month)) != 0 ? 30 : 29;
  }

  /// 获取农历某年闰月的月份
  int _getLeapMonth(int year) {
    if (year < 1900 || year > 2100) return 0;
    return _lunarData[year - 1900] & 0xf;
  }

  /// 获取农历某年闰月的天数
  int _getLeapDays(int year) {
    if (_getLeapMonth(year) == 0) return 0;
    final yearData = _lunarData[year - 1900];
    return (yearData & 0x10000) != 0 ? 30 : 29;
  }

  /// 获取农历某年的总天数
  int _getLunarYearDays(int year) {
    int sum = 348; // 12个月，每月29天
    for (int i = 0x8000; i > 0x8; i >>= 1) {
      sum += (_lunarData[year - 1900] & i) != 0 ? 1 : 0;
    }
    return sum + _getLeapDays(year);
  }

  /// 将农历日期转换为公历日期
  DateTime? lunarToSolar(int lunarYear, int lunarMonth, int lunarDay, {bool isLeapMonth = false}) {
    if (lunarYear < 1900 || lunarYear > 2100) {
      return null;
    }

    int totalDays = 0;

    // 计算从1900年1月31日（农历1900年正月初一）到指定农历日期的天数
    for (int year = 1900; year < lunarYear; year++) {
      totalDays += _getLunarYearDays(year);
    }

    int leapMonth = _getLeapMonth(lunarYear);

    for (int month = 1; month < lunarMonth; month++) {
      totalDays += _getLunarMonthDays(lunarYear, month);
      if (month == leapMonth) {
        totalDays += _getLeapDays(lunarYear);
      }
    }

    if (isLeapMonth && lunarMonth == leapMonth) {
      totalDays += _getLunarMonthDays(lunarYear, lunarMonth);
    }

    totalDays += lunarDay - 1;

    // 1900年1月31日是农历1900年正月初一
    final baseDate = DateTime(1900, 1, 31);
    return baseDate.add(Duration(days: totalDays));
  }

  /// 将公历日期转换为农历日期
  LunarDate? solarToLunar(DateTime solarDate) {
    final baseDate = DateTime(1900, 1, 31);
    
    if (solarDate.isBefore(baseDate)) {
      return null;
    }

    int offset = solarDate.difference(baseDate).inDays;
    
    int lunarYear = 1900;
    int yearDays = _getLunarYearDays(lunarYear);
    
    while (lunarYear < 2100 && offset >= yearDays) {
      offset -= yearDays;
      lunarYear++;
      yearDays = _getLunarYearDays(lunarYear);
    }

    int leapMonth = _getLeapMonth(lunarYear);
    int lunarMonth = 1;
    bool isLeapMonth = false;
    
    while (lunarMonth <= 12 && offset >= 0) {
      int monthDays = _getLunarMonthDays(lunarYear, lunarMonth);
      
      if (lunarMonth == leapMonth && !isLeapMonth) {
        // 处理闰月
        if (offset >= monthDays) {
          offset -= monthDays;
          monthDays = _getLeapDays(lunarYear);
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

    int lunarDay = offset + 1;

    return LunarDate(
      year: lunarYear,
      month: lunarMonth,
      day: lunarDay,
      isLeapMonth: isLeapMonth,
    );
  }

  /// 格式化农历日期显示
  String formatLunarDate(LunarDate lunarDate) {
    String monthStr = lunarDate.isLeapMonth 
        ? '闰${_chineseMonths[lunarDate.month - 1]}'
        : _chineseMonths[lunarDate.month - 1];
    String dayStr = _chineseDays[lunarDate.day - 1];
    
    return '${lunarDate.year}年${monthStr}月$dayStr';
  }

  /// 计算下一个农历生日的公历日期
  DateTime? getNextLunarBirthday(int lunarBirthMonth, int lunarBirthDay, {int? currentYear}) {
    currentYear ??= DateTime.now().year;
    
    try {
      // 先尝试当前年份
      DateTime? solar = lunarToSolar(currentYear, lunarBirthMonth, lunarBirthDay);
      if (solar != null) {
        final today = DateTime.now();
        final birthdayThisYear = DateTime(solar.year, solar.month, solar.day);
        
        if (!birthdayThisYear.isBefore(today)) {
          return birthdayThisYear;
        }
      }

      // 如果已经过了，计算明年的
      solar = lunarToSolar(currentYear + 1, lunarBirthMonth, lunarBirthDay);
      if (solar != null) {
        return DateTime(solar.year, solar.month, solar.day);
      }
      
      return null;
    } catch (e) {
      print('计算农历生日出错: $e');
      return null;
    }
  }

  /// 计算年龄（农历）
  int calculateLunarAge(int lunarBirthYear, int lunarBirthMonth, int lunarBirthDay, {int? currentYear}) {
    currentYear ??= DateTime.now().year;
    
    try {
      final currentLunar = solarToLunar(DateTime.now());
      if (currentLunar == null) return 0;
      
      int age = currentLunar.year - lunarBirthYear;
      
      // 如果还没到生日，年龄减1
      if (currentLunar.month < lunarBirthMonth || 
          (currentLunar.month == lunarBirthMonth && currentLunar.day < lunarBirthDay)) {
        age--;
      }
      
      return age > 0 ? age : 0;
    } catch (e) {
      print('计算农历年龄出错: $e');
      return 0;
    }
  }
}

/// 农历日期类
class LunarDate {
  final int year;
  final int month;
  final int day;
  final bool isLeapMonth;

  LunarDate({
    required this.year,
    required this.month,
    required this.day,
    this.isLeapMonth = false,
  });

  @override
  String toString() {
    return 'LunarDate{year: $year, month: $month, day: $day, isLeapMonth: $isLeapMonth}';
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is LunarDate &&
          runtimeType == other.runtimeType &&
          year == other.year &&
          month == other.month &&
          day == other.day &&
          isLeapMonth == other.isLeapMonth;

  @override
  int get hashCode =>
      year.hashCode ^ month.hashCode ^ day.hashCode ^ isLeapMonth.hashCode;
}