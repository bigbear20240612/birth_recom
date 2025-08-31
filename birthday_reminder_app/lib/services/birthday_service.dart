import '../models/contact.dart';
import '../utils/lunar_calendar.dart';
import 'database_service.dart';

class BirthdayService {
  static final BirthdayService _instance = BirthdayService._internal();
  factory BirthdayService() => _instance;
  BirthdayService._internal();

  final DatabaseService _databaseService = DatabaseService();
  final LunarCalendar _lunarCalendar = LunarCalendar();

  /// 获取今日生日
  Future<List<BirthdayInfo>> getTodayBirthdays() async {
    final contacts = await _databaseService.getAllContacts();
    final today = DateTime.now();
    final List<BirthdayInfo> todayBirthdays = [];

    for (final contact in contacts) {
      final birthdayInfo = _calculateBirthdayInfo(contact, today);
      if (birthdayInfo != null && birthdayInfo.isToday) {
        todayBirthdays.add(birthdayInfo);
      }
    }

    // 按年龄排序
    todayBirthdays.sort((a, b) => b.age.compareTo(a.age));
    return todayBirthdays;
  }

  /// 获取即将到来的生日（默认30天内）
  Future<List<BirthdayInfo>> getUpcomingBirthdays({int days = 30}) async {
    final contacts = await _databaseService.getAllContacts();
    final today = DateTime.now();
    final List<BirthdayInfo> upcomingBirthdays = [];

    for (final contact in contacts) {
      final birthdayInfo = _calculateBirthdayInfo(contact, today);
      if (birthdayInfo != null && 
          birthdayInfo.daysUntil > 0 && 
          birthdayInfo.daysUntil <= days) {
        upcomingBirthdays.add(birthdayInfo);
      }
    }

    // 按距离天数排序
    upcomingBirthdays.sort((a, b) => a.daysUntil.compareTo(b.daysUntil));
    return upcomingBirthdays;
  }

  /// 获取指定月份的生日数据
  Future<Map<int, List<BirthdayInfo>>> getMonthBirthdays(int year, int month) async {
    final contacts = await _databaseService.getAllContacts();
    final Map<int, List<BirthdayInfo>> monthBirthdays = {};

    for (final contact in contacts) {
      DateTime? birthdayDate;
      
      if (contact.isLunar) {
        // 农历生日转换
        final lunarBirth = _lunarCalendar.solarToLunar(contact.birthday);
        if (lunarBirth != null) {
          birthdayDate = _lunarCalendar.lunarToSolar(
            year, 
            lunarBirth.month, 
            lunarBirth.day,
            isLeapMonth: lunarBirth.isLeapMonth,
          );
        }
      } else {
        // 公历生日
        birthdayDate = DateTime(year, contact.birthday.month, contact.birthday.day);
      }

      if (birthdayDate != null && birthdayDate.month == month) {
        final day = birthdayDate.day;
        final age = _calculateAge(contact, birthdayDate);
        final birthdayInfo = BirthdayInfo(
          contact: contact,
          nextBirthday: birthdayDate,
          daysUntil: birthdayDate.difference(DateTime.now()).inDays,
          age: age,
        );

        if (!monthBirthdays.containsKey(day)) {
          monthBirthdays[day] = [];
        }
        monthBirthdays[day]!.add(birthdayInfo);
      }
    }

    return monthBirthdays;
  }

  /// 计算生日信息
  BirthdayInfo? _calculateBirthdayInfo(Contact contact, DateTime referenceDate) {
    try {
      DateTime? nextBirthday;
      
      if (contact.isLunar) {
        // 农历生日处理
        final lunarBirth = _lunarCalendar.solarToLunar(contact.birthday);
        if (lunarBirth != null) {
          nextBirthday = _lunarCalendar.getNextLunarBirthday(
            lunarBirth.month,
            lunarBirth.day,
            currentYear: referenceDate.year,
          );
        }
      } else {
        // 公历生日处理
        final currentYear = referenceDate.year;
        nextBirthday = DateTime(
          currentYear,
          contact.birthday.month,
          contact.birthday.day,
        );

        // 如果今年的生日已过，计算明年的
        if (nextBirthday.isBefore(referenceDate)) {
          nextBirthday = DateTime(
            currentYear + 1,
            contact.birthday.month,
            contact.birthday.day,
          );
        }
      }

      if (nextBirthday == null) return null;

      final daysUntil = nextBirthday.difference(
        DateTime(referenceDate.year, referenceDate.month, referenceDate.day)
      ).inDays;

      final age = _calculateAge(contact, nextBirthday);

      return BirthdayInfo(
        contact: contact,
        nextBirthday: nextBirthday,
        daysUntil: daysUntil,
        age: age,
      );
    } catch (e) {
      print('计算生日信息失败: $e');
      return null;
    }
  }

  /// 计算年龄
  int _calculateAge(Contact contact, DateTime birthdayDate) {
    try {
      if (contact.isLunar) {
        final lunarBirth = _lunarCalendar.solarToLunar(contact.birthday);
        if (lunarBirth != null) {
          return _lunarCalendar.calculateLunarAge(
            lunarBirth.year,
            lunarBirth.month,
            lunarBirth.day,
            currentYear: birthdayDate.year,
          );
        }
      } else {
        int age = birthdayDate.year - contact.birthday.year;
        
        // 如果还没到生日，年龄减1
        final thisYearBirthday = DateTime(
          birthdayDate.year,
          contact.birthday.month,
          contact.birthday.day,
        );
        
        if (birthdayDate.isBefore(thisYearBirthday)) {
          age--;
        }
        
        return age > 0 ? age : 0;
      }
    } catch (e) {
      print('计算年龄失败: $e');
    }
    
    return 0;
  }

  /// 获取需要提醒的生日（用于通知）
  Future<List<BirthdayInfo>> getReminderBirthdays(int reminderDays) async {
    final contacts = await _databaseService.getAllContacts();
    final today = DateTime.now();
    final List<BirthdayInfo> reminderBirthdays = [];

    for (final contact in contacts) {
      final birthdayInfo = _calculateBirthdayInfo(contact, today);
      if (birthdayInfo != null && 
          birthdayInfo.daysUntil >= 0 && 
          birthdayInfo.daysUntil <= reminderDays) {
        reminderBirthdays.add(birthdayInfo);
      }
    }

    return reminderBirthdays;
  }

  /// 获取生日统计信息
  Future<BirthdayStats> getBirthdayStats() async {
    final contacts = await _databaseService.getAllContacts();
    final today = DateTime.now();
    
    int todayCount = 0;
    int weekCount = 0;
    int monthCount = 0;
    final Map<String, int> relationStats = {};
    final Map<int, int> monthDistribution = {};

    // 初始化月份分布
    for (int i = 1; i <= 12; i++) {
      monthDistribution[i] = 0;
    }

    for (final contact in contacts) {
      final birthdayInfo = _calculateBirthdayInfo(contact, today);
      if (birthdayInfo != null) {
        // 统计今天、本周、本月生日
        if (birthdayInfo.isToday) {
          todayCount++;
        }
        if (birthdayInfo.daysUntil <= 7) {
          weekCount++;
        }
        if (birthdayInfo.daysUntil <= 30) {
          monthCount++;
        }

        // 统计关系分布
        final relation = contact.relation;
        relationStats[relation] = (relationStats[relation] ?? 0) + 1;

        // 统计月份分布
        final month = contact.birthday.month;
        monthDistribution[month] = monthDistribution[month]! + 1;
      }
    }

    return BirthdayStats(
      totalContacts: contacts.length,
      todayCount: todayCount,
      weekCount: weekCount,
      monthCount: monthCount,
      relationStats: relationStats,
      monthDistribution: monthDistribution,
    );
  }

  /// 搜索生日
  Future<List<BirthdayInfo>> searchBirthdays(String query) async {
    final contacts = await _databaseService.searchContacts(query);
    final today = DateTime.now();
    final List<BirthdayInfo> results = [];

    for (final contact in contacts) {
      final birthdayInfo = _calculateBirthdayInfo(contact, today);
      if (birthdayInfo != null) {
        results.add(birthdayInfo);
      }
    }

    // 按距离天数排序
    results.sort((a, b) => a.daysUntil.compareTo(b.daysUntil));
    return results;
  }

  /// 按关系筛选生日
  Future<List<BirthdayInfo>> getBirthdaysByRelation(String relation) async {
    final contacts = await _databaseService.getContactsByRelation(relation);
    final today = DateTime.now();
    final List<BirthdayInfo> results = [];

    for (final contact in contacts) {
      final birthdayInfo = _calculateBirthdayInfo(contact, today);
      if (birthdayInfo != null) {
        results.add(birthdayInfo);
      }
    }

    // 按距离天数排序
    results.sort((a, b) => a.daysUntil.compareTo(b.daysUntil));
    return results;
  }

  /// 格式化生日显示
  String formatBirthdayDisplay(Contact contact) {
    if (contact.isLunar) {
      final lunarBirth = _lunarCalendar.solarToLunar(contact.birthday);
      if (lunarBirth != null) {
        return '农历${_lunarCalendar.formatLunarDate(lunarBirth)}';
      }
    }
    
    return '${contact.birthday.month}月${contact.birthday.day}日';
  }

  /// 格式化距离天数显示
  String formatDaysUntil(int daysUntil) {
    if (daysUntil == 0) {
      return '今天';
    } else if (daysUntil == 1) {
      return '明天';
    } else if (daysUntil <= 7) {
      return '$daysUntil天后';
    } else if (daysUntil <= 30) {
      return '$daysUntil天后';
    } else {
      return '${(daysUntil / 30).round()}个月后';
    }
  }
}

/// 生日统计信息
class BirthdayStats {
  final int totalContacts;
  final int todayCount;
  final int weekCount;
  final int monthCount;
  final Map<String, int> relationStats;
  final Map<int, int> monthDistribution;

  BirthdayStats({
    required this.totalContacts,
    required this.todayCount,
    required this.weekCount,
    required this.monthCount,
    required this.relationStats,
    required this.monthDistribution,
  });
}