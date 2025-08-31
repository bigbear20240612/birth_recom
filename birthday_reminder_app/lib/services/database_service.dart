import 'dart:async';
import 'dart:io';
import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import 'package:path_provider/path_provider.dart';
import '../models/contact.dart';
import '../models/greeting.dart';

class DatabaseService {
  static final DatabaseService _instance = DatabaseService._internal();
  factory DatabaseService() => _instance;
  DatabaseService._internal();

  static Database? _database;

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    Directory documentsDirectory = await getApplicationDocumentsDirectory();
    String path = join(documentsDirectory.path, 'birthday_reminder.db');
    
    return await openDatabase(
      path,
      version: 1,
      onCreate: _createTables,
      onUpgrade: _onUpgrade,
    );
  }

  Future<void> _createTables(Database db, int version) async {
    // 创建联系人表
    await db.execute('''
      CREATE TABLE contacts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        relation TEXT NOT NULL,
        birthday TEXT NOT NULL,
        isLunar INTEGER NOT NULL DEFAULT 0,
        gender TEXT,
        tags TEXT,
        notes TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    ''');

    // 创建祝福语表
    await db.execute('''
      CREATE TABLE greetings (
        id TEXT PRIMARY KEY,
        contactId TEXT NOT NULL,
        contactName TEXT NOT NULL,
        content TEXT NOT NULL,
        template TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY (contactId) REFERENCES contacts (id) ON DELETE CASCADE
      )
    ''');

    // 创建索引
    await db.execute('CREATE INDEX idx_contacts_name ON contacts(name)');
    await db.execute('CREATE INDEX idx_contacts_relation ON contacts(relation)');
    await db.execute('CREATE INDEX idx_contacts_birthday ON contacts(birthday)');
    await db.execute('CREATE INDEX idx_greetings_contactId ON greetings(contactId)');
  }

  Future<void> _onUpgrade(Database db, int oldVersion, int newVersion) async {
    // 处理数据库升级
    if (oldVersion < 2) {
      // 未来版本的升级逻辑
    }
  }

  // 联系人CRUD操作

  /// 插入或更新联系人
  Future<int> insertOrUpdateContact(Contact contact) async {
    final db = await database;
    return await db.insert(
      'contacts',
      contact.toJson(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  /// 获取所有联系人
  Future<List<Contact>> getAllContacts() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'contacts',
      orderBy: 'name ASC',
    );
    return List.generate(maps.length, (i) => Contact.fromJson(maps[i]));
  }

  /// 根据ID获取联系人
  Future<Contact?> getContactById(String id) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'contacts',
      where: 'id = ?',
      whereArgs: [id],
    );
    if (maps.isNotEmpty) {
      return Contact.fromJson(maps.first);
    }
    return null;
  }

  /// 搜索联系人
  Future<List<Contact>> searchContacts(String query) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'contacts',
      where: 'name LIKE ? OR notes LIKE ? OR tags LIKE ?',
      whereArgs: ['%$query%', '%$query%', '%$query%'],
      orderBy: 'name ASC',
    );
    return List.generate(maps.length, (i) => Contact.fromJson(maps[i]));
  }

  /// 按关系筛选联系人
  Future<List<Contact>> getContactsByRelation(String relation) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'contacts',
      where: 'relation = ?',
      whereArgs: [relation],
      orderBy: 'name ASC',
    );
    return List.generate(maps.length, (i) => Contact.fromJson(maps[i]));
  }

  /// 删除联系人
  Future<int> deleteContact(String id) async {
    final db = await database;
    return await db.delete(
      'contacts',
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  /// 获取联系人统计信息
  Future<Map<String, int>> getContactsStats() async {
    final db = await database;
    
    // 总数
    final totalResult = await db.rawQuery('SELECT COUNT(*) as count FROM contacts');
    final total = totalResult.first['count'] as int;
    
    // 按关系分类统计
    final relationResult = await db.rawQuery('''
      SELECT relation, COUNT(*) as count 
      FROM contacts 
      GROUP BY relation
    ''');
    
    Map<String, int> stats = {
      'total': total,
      'family': 0,
      'friend': 0,
      'colleague': 0,
      'other': 0,
    };
    
    for (var row in relationResult) {
      final relation = row['relation'] as String;
      final count = row['count'] as int;
      stats[relation] = count;
    }
    
    return stats;
  }

  // 祝福语CRUD操作

  /// 保存祝福语
  Future<int> saveGreeting(Greeting greeting) async {
    final db = await database;
    return await db.insert(
      'greetings',
      greeting.toJson(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  /// 获取联系人的历史祝福语
  Future<List<Greeting>> getGreetingsByContactId(String contactId) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'greetings',
      where: 'contactId = ?',
      whereArgs: [contactId],
      orderBy: 'createdAt DESC',
    );
    return List.generate(maps.length, (i) => Greeting.fromJson(maps[i]));
  }

  /// 获取最近的祝福语
  Future<List<Greeting>> getRecentGreetings({int limit = 20}) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'greetings',
      orderBy: 'createdAt DESC',
      limit: limit,
    );
    return List.generate(maps.length, (i) => Greeting.fromJson(maps[i]));
  }

  /// 删除祝福语
  Future<int> deleteGreeting(String id) async {
    final db = await database;
    return await db.delete(
      'greetings',
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // 数据备份和恢复

  /// 导出所有数据
  Future<Map<String, dynamic>> exportData() async {
    final contacts = await getAllContacts();
    final greetings = await getRecentGreetings(limit: 1000);
    
    return {
      'version': '1.0',
      'exportDate': DateTime.now().toIso8601String(),
      'contacts': contacts.map((c) => c.toJson()).toList(),
      'greetings': greetings.map((g) => g.toJson()).toList(),
    };
  }

  /// 导入数据
  Future<bool> importData(Map<String, dynamic> data) async {
    try {
      final db = await database;
      
      await db.transaction((txn) async {
        // 清空现有数据（可选）
        // await txn.delete('contacts');
        // await txn.delete('greetings');
        
        // 导入联系人
        if (data['contacts'] != null) {
          for (var contactData in data['contacts']) {
            final contact = Contact.fromJson(contactData);
            await txn.insert(
              'contacts',
              contact.toJson(),
              conflictAlgorithm: ConflictAlgorithm.replace,
            );
          }
        }
        
        // 导入祝福语
        if (data['greetings'] != null) {
          for (var greetingData in data['greetings']) {
            final greeting = Greeting.fromJson(greetingData);
            await txn.insert(
              'greetings',
              greeting.toJson(),
              conflictAlgorithm: ConflictAlgorithm.replace,
            );
          }
        }
      });
      
      return true;
    } catch (e) {
      print('数据导入失败: $e');
      return false;
    }
  }

  /// 清空所有数据
  Future<bool> clearAllData() async {
    try {
      final db = await database;
      await db.transaction((txn) async {
        await txn.delete('contacts');
        await txn.delete('greetings');
      });
      return true;
    } catch (e) {
      print('清空数据失败: $e');
      return false;
    }
  }

  /// 关闭数据库
  Future<void> close() async {
    final db = await database;
    await db.close();
  }
}