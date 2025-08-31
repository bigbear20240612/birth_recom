class Contact {
  final String id;
  final String name;
  final String relation;
  final DateTime birthday;
  final bool isLunar;
  final String? gender;
  final List<String> tags;
  final String? notes;
  final DateTime createdAt;
  final DateTime updatedAt;

  Contact({
    required this.id,
    required this.name,
    required this.relation,
    required this.birthday,
    this.isLunar = false,
    this.gender,
    this.tags = const [],
    this.notes,
    required this.createdAt,
    required this.updatedAt,
  });

  // 从JSON创建Contact对象
  factory Contact.fromJson(Map<String, dynamic> json) {
    return Contact(
      id: json['id'] as String,
      name: json['name'] as String,
      relation: json['relation'] as String,
      birthday: DateTime.parse(json['birthday'] as String),
      isLunar: json['isLunar'] as bool? ?? false,
      gender: json['gender'] as String?,
      tags: (json['tags'] as String?)?.split(',').where((tag) => tag.isNotEmpty).toList() ?? [],
      notes: json['notes'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );
  }

  // 转换为JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'relation': relation,
      'birthday': birthday.toIso8601String(),
      'isLunar': isLunar,
      'gender': gender,
      'tags': tags.join(','),
      'notes': notes,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  // 复制并修改
  Contact copyWith({
    String? id,
    String? name,
    String? relation,
    DateTime? birthday,
    bool? isLunar,
    String? gender,
    List<String>? tags,
    String? notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Contact(
      id: id ?? this.id,
      name: name ?? this.name,
      relation: relation ?? this.relation,
      birthday: birthday ?? this.birthday,
      isLunar: isLunar ?? this.isLunar,
      gender: gender ?? this.gender,
      tags: tags ?? this.tags,
      notes: notes ?? this.notes,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is Contact &&
          runtimeType == other.runtimeType &&
          id == other.id;

  @override
  int get hashCode => id.hashCode;

  @override
  String toString() {
    return 'Contact{id: $id, name: $name, relation: $relation, birthday: $birthday, isLunar: $isLunar}';
  }
}

// 关系类型枚举
enum ContactRelation {
  family('家人'),
  friend('朋友'),
  colleague('同事'),
  other('其他');

  const ContactRelation(this.displayName);
  final String displayName;

  static ContactRelation fromString(String value) {
    return ContactRelation.values.firstWhere(
      (relation) => relation.name == value,
      orElse: () => ContactRelation.other,
    );
  }
}

// 生日信息类
class BirthdayInfo {
  final Contact contact;
  final DateTime nextBirthday;
  final int daysUntil;
  final int age;

  BirthdayInfo({
    required this.contact,
    required this.nextBirthday,
    required this.daysUntil,
    required this.age,
  });

  bool get isToday => daysUntil == 0;
  bool get isUpcoming => daysUntil > 0 && daysUntil <= 30;

  @override
  String toString() {
    return 'BirthdayInfo{contact: ${contact.name}, daysUntil: $daysUntil, age: $age}';
  }
}