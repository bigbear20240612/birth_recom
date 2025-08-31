// 祝福语模型
class Greeting {
  final String id;
  final String contactId;
  final String contactName;
  final String content;
  final GreetingTemplate template;
  final DateTime createdAt;

  Greeting({
    required this.id,
    required this.contactId,
    required this.contactName,
    required this.content,
    required this.template,
    required this.createdAt,
  });

  factory Greeting.fromJson(Map<String, dynamic> json) {
    return Greeting(
      id: json['id'] as String,
      contactId: json['contactId'] as String,
      contactName: json['contactName'] as String,
      content: json['content'] as String,
      template: GreetingTemplate.fromString(json['template'] as String),
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'contactId': contactId,
      'contactName': contactName,
      'content': content,
      'template': template.name,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}

// 祝福语模板枚举
enum GreetingTemplate {
  warm('温馨祝福'),
  funny('幽默风趣'),
  formal('正式祝福'),
  creative('创意祝福');

  const GreetingTemplate(this.displayName);
  final String displayName;

  static GreetingTemplate fromString(String value) {
    return GreetingTemplate.values.firstWhere(
      (template) => template.name == value,
      orElse: () => GreetingTemplate.warm,
    );
  }
}

// 祝福语生成配置
class GreetingConfig {
  final GreetingTemplate template;
  final bool includeAge;
  final bool includeRelation;
  final String? customPrefix;
  final String? customSuffix;

  GreetingConfig({
    required this.template,
    this.includeAge = true,
    this.includeRelation = true,
    this.customPrefix,
    this.customSuffix,
  });
}