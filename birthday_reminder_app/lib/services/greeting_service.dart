import 'dart:math';
import '../models/contact.dart';
import '../models/greeting.dart';
import '../utils/lunar_calendar.dart';
import 'database_service.dart';
import 'birthday_service.dart';

class GreetingService {
  static final GreetingService _instance = GreetingService._internal();
  factory GreetingService() => _instance;
  GreetingService._internal();

  final DatabaseService _databaseService = DatabaseService();
  final BirthdayService _birthdayService = BirthdayService();
  final Random _random = Random();

  // 祝福语模板
  static const Map<GreetingTemplate, List<String>> _greetingTemplates = {
    GreetingTemplate.warm: [
      '亲爱的{name}，在这个特别的日子里，愿你的生活像今天一样充满阳光和欢笑！生日快乐！🎂',
      '{name}，愿你的生日充满无穷的快乐，愿你今天的回忆温馨，愿你今天的梦想甜美，愿你这一年称心如意！',
      '祝{name}生日快乐！愿你永远拥有一颗年轻的心，愿快乐与你常相伴，幸福与你共度每一天！🎈',
      '在这个美好的日子里，祝{name}生日快乐！愿你的每一天都像生日一样精彩，每一刻都充满惊喜！',
      '{name}，今天是属于你的日子！愿所有的快乐、所有的幸福、所有的温馨、所有的好运都围绕在你身边！',
    ],
    GreetingTemplate.funny: [
      '{name}，恭喜你又成功地在地球上生存了一年！这可真是一项了不起的成就呢！生日快乐！😄',
      '听说今天是{name}的生日，那我必须得说：你真是太有眼光了，选了这么好的日子出生！🎉',
      '{name}，生日快乐！虽然你又老了一岁，但是智慧也增长了一岁，这笔买卖还是很划算的！',
      '祝{name}生日快乐！愿你永远保持现在的年轻貌美，如果不行的话，那就保持现在的幽默感吧！😉',
      '{name}，今天你是寿星，我们都要围着你转！但是明天你就得回到现实，继续当普通人啦！哈哈！',
    ],
    GreetingTemplate.formal: [
      '值此{name}生日之际，谨致以最诚挚的祝福。愿您身体健康，工作顺利，生活美满，前程似锦！',
      '恭祝{name}生日快乐！愿您在新的一年里事业蒸蒸日上，身体健康，阖家幸福！',
      '在{name}生日这个特殊的日子里，送上最真诚的祝愿：愿您青春常在，笑口常开，事事顺心！',
      '祝{name}生日快乐！愿您的人生道路越走越宽广，愿您的未来越来越辉煌！',
      '恭贺{name}生辰！愿您福如东海长流水，寿比南山不老松，身体健康，万事如意！',
    ],
    GreetingTemplate.creative: [
      '{name}，如果生日是一首歌，那你就是最美的旋律；如果生日是一幅画，那你就是最亮的色彩！🎨',
      '亲爱的{name}，你的生日就像夜空中最亮的星，照亮了我们所有人的心田！✨',
      '{name}，愿你的生日像彩虹一样绚烂，像花朵一样芬芳，像阳光一样温暖！🌈',
      '在这个{name}的特别日子里，让我们用笑声做蛋糕，用快乐点蜡烛，用祝福许心愿！',
      '{name}，你就是我们生命中的小太阳，今天这个太阳特别亮！愿你永远发光发热！☀️',
    ],
  };

  // 关系修饰词
  static const Map<String, List<String>> _relationModifiers = {
    'family': ['家人', '亲人', '亲爱的'],
    'friend': ['好朋友', '朋友', '伙伴'],
    'colleague': ['同事', '伙伴', '朋友'],
    'other': ['朋友'],
  };

  // 年龄特定祝福
  static const Map<GreetingTemplate, Map<String, List<String>>> _ageGreetings = {
    GreetingTemplate.warm: {
      'child': ['愿小天使健康快乐成长！', '愿你像小树一样茁壮成长！'],
      'youth': ['青春无敌，未来可期！', '愿你的青春永远闪闪发光！'],
      'adult': ['愿你事业有成，家庭幸福！', '人生正当时，愿你越来越精彩！'],
      'senior': ['身体健康最重要，愿你长寿如松！', '愿你安享晚年，天天开心！'],
    },
    GreetingTemplate.funny: {
      'child': ['又长大一岁，是不是感觉自己很厉害？', '恭喜升级成功！'],
      'youth': ['年轻真好，可以随便熬夜！', '青春就是你的超能力！'],
      'adult': ['虽然不再年轻，但是更加睿智了！', '成熟的魅力挡都挡不住！'],
      'senior': ['年纪越大，越像小孩子，这很棒！', '您就是我们的人生导师！'],
    },
    GreetingTemplate.formal: {
      'child': ['愿小朋友学习进步，快乐成长！'],
      'youth': ['愿您前程似锦，未来可期！'],
      'adult': ['愿您事业顺利，家庭美满！'],
      'senior': ['愿您身体健康，长寿百岁！'],
    },
    GreetingTemplate.creative: {
      'child': ['你就像一朵小花，每天都在绽放！'],
      'youth': ['青春是你最美的装饰品！'],
      'adult': ['你就像一杯陈年好酒，越来越有味道！'],
      'senior': ['您就是一本活着的智慧书！'],
    },
  };

  /// 生成个性化祝福语
  Future<String> generateGreeting(
    Contact contact,
    GreetingTemplate template, {
    GreetingConfig? config,
  }) async {
    config ??= GreetingConfig(template: template);
    
    try {
      final templates = _greetingTemplates[template] ?? _greetingTemplates[GreetingTemplate.warm]!;
      final baseTemplate = templates[_random.nextInt(templates.length)];
      
      // 替换基本占位符
      String greeting = baseTemplate.replaceAll('{name}', contact.name);
      
      // 添加关系修饰词
      if (config.includeRelation && _random.nextBool()) {
        final relationModifier = _getRelationModifier(contact.relation);
        if (relationModifier.isNotEmpty) {
          greeting = greeting.replaceAll(contact.name, '$relationModifier${contact.name}');
        }
      }
      
      // 添加年龄相关祝福
      if (config.includeAge && _random.nextDouble() < 0.4) {
        final age = await _calculateCurrentAge(contact);
        final ageGreeting = _getAgeSpecificGreeting(age, template);
        if (ageGreeting.isNotEmpty) {
          greeting += ' $ageGreeting';
        }
      }
      
      // 根据性别调整
      greeting = _adjustForGender(greeting, contact.gender);
      
      // 添加自定义前缀和后缀
      if (config.customPrefix?.isNotEmpty == true) {
        greeting = '${config.customPrefix} $greeting';
      }
      if (config.customSuffix?.isNotEmpty == true) {
        greeting = '$greeting ${config.customSuffix}';
      }
      
      return greeting;
    } catch (e) {
      print('生成祝福语失败: $e');
      return '祝${contact.name}生日快乐！🎉';
    }
  }

  /// 批量生成祝福语
  Future<Map<String, String>> generateBatchGreetings(
    List<Contact> contacts,
    GreetingTemplate template,
  ) async {
    final Map<String, String> greetings = {};
    
    for (final contact in contacts) {
      final greeting = await generateGreeting(contact, template);
      greetings[contact.id] = greeting;
    }
    
    return greetings;
  }

  /// 保存祝福语
  Future<bool> saveGreeting(Contact contact, String content, GreetingTemplate template) async {
    try {
      final greeting = Greeting(
        id: _generateId(),
        contactId: contact.id,
        contactName: contact.name,
        content: content,
        template: template,
        createdAt: DateTime.now(),
      );
      
      await _databaseService.saveGreeting(greeting);
      return true;
    } catch (e) {
      print('保存祝福语失败: $e');
      return false;
    }
  }

  /// 获取联系人的历史祝福语
  Future<List<Greeting>> getContactGreetings(String contactId) async {
    return await _databaseService.getGreetingsByContactId(contactId);
  }

  /// 获取最近的祝福语
  Future<List<Greeting>> getRecentGreetings({int limit = 20}) async {
    return await _databaseService.getRecentGreetings(limit: limit);
  }

  /// 获取祝福语统计
  Future<GreetingStats> getGreetingStats() async {
    final greetings = await _databaseService.getRecentGreetings(limit: 1000);
    
    final Map<GreetingTemplate, int> templateStats = {};
    final Map<String, int> monthlyStats = {};
    
    for (final template in GreetingTemplate.values) {
      templateStats[template] = 0;
    }
    
    for (final greeting in greetings) {
      // 模板统计
      templateStats[greeting.template] = templateStats[greeting.template]! + 1;
      
      // 月度统计
      final monthKey = '${greeting.createdAt.year}-${greeting.createdAt.month.toString().padLeft(2, '0')}';
      monthlyStats[monthKey] = (monthlyStats[monthKey] ?? 0) + 1;
    }
    
    return GreetingStats(
      totalGreetings: greetings.length,
      templateStats: templateStats,
      monthlyStats: monthlyStats,
    );
  }

  /// 搜索祝福语
  Future<List<Greeting>> searchGreetings(String query) async {
    final allGreetings = await _databaseService.getRecentGreetings(limit: 1000);
    return allGreetings.where((greeting) =>
      greeting.content.contains(query) ||
      greeting.contactName.contains(query)
    ).toList();
  }

  /// 删除祝福语
  Future<bool> deleteGreeting(String greetingId) async {
    try {
      await _databaseService.deleteGreeting(greetingId);
      return true;
    } catch (e) {
      print('删除祝福语失败: $e');
      return false;
    }
  }

  /// 获取关系修饰词
  String _getRelationModifier(String relation) {
    final modifiers = _relationModifiers[relation] ?? _relationModifiers['other']!;
    if (modifiers.isEmpty) return '';
    return modifiers[_random.nextInt(modifiers.length)];
  }

  /// 获取年龄相关祝福
  String _getAgeSpecificGreeting(int age, GreetingTemplate template) {
    String ageCategory;
    if (age <= 12) {
      ageCategory = 'child';
    } else if (age <= 25) {
      ageCategory = 'youth';
    } else if (age <= 60) {
      ageCategory = 'adult';
    } else {
      ageCategory = 'senior';
    }
    
    final categoryGreetings = _ageGreetings[template]?[ageCategory];
    if (categoryGreetings?.isNotEmpty == true) {
      return categoryGreetings![_random.nextInt(categoryGreetings.length)];
    }
    
    return '';
  }

  /// 根据性别调整祝福语
  String _adjustForGender(String greeting, String? gender) {
    if (gender == 'male') {
      return greeting.replaceAll('美女', '帅哥').replaceAll('女神', '男神');
    } else if (gender == 'female') {
      return greeting.replaceAll('帅哥', '美女').replaceAll('男神', '女神');
    }
    return greeting;
  }

  /// 计算当前年龄
  Future<int> _calculateCurrentAge(Contact contact) async {
    try {
      if (contact.isLunar) {
        final lunarCalendar = LunarCalendar();
        final lunarBirth = lunarCalendar.solarToLunar(contact.birthday);
        if (lunarBirth != null) {
          return lunarCalendar.calculateLunarAge(
            lunarBirth.year,
            lunarBirth.month,
            lunarBirth.day,
          );
        }
      } else {
        final today = DateTime.now();
        int age = today.year - contact.birthday.year;
        
        final monthDiff = today.month - contact.birthday.month;
        if (monthDiff < 0 || (monthDiff == 0 && today.day < contact.birthday.day)) {
          age--;
        }
        
        return age > 0 ? age : 0;
      }
    } catch (e) {
      print('计算年龄失败: $e');
    }
    
    return 0;
  }

  /// 生成唯一ID
  String _generateId() {
    return DateTime.now().millisecondsSinceEpoch.toString() + _random.nextInt(1000).toString();
  }

  /// 获取推荐的祝福模板
  GreetingTemplate getRecommendedTemplate(Contact contact) {
    // 根据关系推荐模板
    switch (contact.relation) {
      case 'family':
        return GreetingTemplate.warm;
      case 'friend':
        return GreetingTemplate.funny;
      case 'colleague':
        return GreetingTemplate.formal;
      default:
        return GreetingTemplate.warm;
    }
  }

  /// 预览祝福语（不保存）
  Future<String> previewGreeting(Contact contact, GreetingTemplate template) async {
    return await generateGreeting(contact, template);
  }
}

/// 祝福语统计信息
class GreetingStats {
  final int totalGreetings;
  final Map<GreetingTemplate, int> templateStats;
  final Map<String, int> monthlyStats;

  GreetingStats({
    required this.totalGreetings,
    required this.templateStats,
    required this.monthlyStats,
  });
}