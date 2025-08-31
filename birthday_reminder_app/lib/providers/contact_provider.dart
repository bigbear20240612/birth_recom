import 'package:flutter/material.dart';
import '../models/contact.dart';
import '../services/database_service.dart';
import '../services/birthday_service.dart';

class ContactProvider extends ChangeNotifier {
  final DatabaseService _databaseService = DatabaseService();
  final BirthdayService _birthdayService = BirthdayService();

  List<Contact> _contacts = [];
  List<BirthdayInfo> _todayBirthdays = [];
  List<BirthdayInfo> _upcomingBirthdays = [];
  bool _isLoading = false;
  String _searchQuery = '';
  String _selectedRelation = 'all';

  // Getters
  List<Contact> get contacts => _contacts;
  List<BirthdayInfo> get todayBirthdays => _todayBirthdays;
  List<BirthdayInfo> get upcomingBirthdays => _upcomingBirthdays;
  bool get isLoading => _isLoading;
  String get searchQuery => _searchQuery;
  String get selectedRelation => _selectedRelation;

  List<Contact> get filteredContacts {
    List<Contact> filtered = _contacts;
    
    // 按关系筛选
    if (_selectedRelation != 'all') {
      filtered = filtered.where((contact) => contact.relation == _selectedRelation).toList();
    }
    
    // 按搜索关键词筛选
    if (_searchQuery.isNotEmpty) {
      filtered = filtered.where((contact) =>
        contact.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
        contact.relation.toLowerCase().contains(_searchQuery.toLowerCase()) ||
        contact.tags.any((tag) => tag.toLowerCase().contains(_searchQuery.toLowerCase())) ||
        (contact.notes?.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false)
      ).toList();
    }
    
    return filtered;
  }

  ContactProvider() {
    _loadData();
  }

  Future<void> _loadData() async {
    _isLoading = true;
    notifyListeners();
    
    try {
      await loadContacts();
      await loadBirthdays();
    } catch (e) {
      debugPrint('加载数据失败: $e');
    }
    
    _isLoading = false;
    notifyListeners();
  }

  Future<void> loadContacts() async {
    try {
      _contacts = await _databaseService.getAllContacts();
      notifyListeners();
    } catch (e) {
      debugPrint('加载联系人失败: $e');
    }
  }

  Future<void> loadBirthdays() async {
    try {
      _todayBirthdays = await _birthdayService.getTodayBirthdays();
      _upcomingBirthdays = await _birthdayService.getUpcomingBirthdays(days: 30);
      notifyListeners();
    } catch (e) {
      debugPrint('加载生日信息失败: $e');
    }
  }

  Future<bool> addContact(Contact contact) async {
    try {
      await _databaseService.insertOrUpdateContact(contact);
      await loadContacts();
      await loadBirthdays();
      return true;
    } catch (e) {
      debugPrint('添加联系人失败: $e');
      return false;
    }
  }

  Future<bool> updateContact(Contact contact) async {
    try {
      final updatedContact = contact.copyWith(updatedAt: DateTime.now());
      await _databaseService.insertOrUpdateContact(updatedContact);
      await loadContacts();
      await loadBirthdays();
      return true;
    } catch (e) {
      debugPrint('更新联系人失败: $e');
      return false;
    }
  }

  Future<bool> deleteContact(String contactId) async {
    try {
      await _databaseService.deleteContact(contactId);
      await loadContacts();
      await loadBirthdays();
      return true;
    } catch (e) {
      debugPrint('删除联系人失败: $e');
      return false;
    }
  }

  Contact? getContactById(String id) {
    try {
      return _contacts.firstWhere((contact) => contact.id == id);
    } catch (e) {
      return null;
    }
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  void setSelectedRelation(String relation) {
    _selectedRelation = relation;
    notifyListeners();
  }

  Future<List<BirthdayInfo>> getMonthBirthdays(int year, int month) async {
    try {
      final monthBirthdays = await _birthdayService.getMonthBirthdays(year, month);
      final List<BirthdayInfo> allBirthdays = [];
      
      monthBirthdays.forEach((day, birthdays) {
        allBirthdays.addAll(birthdays);
      });
      
      return allBirthdays;
    } catch (e) {
      debugPrint('获取月度生日失败: $e');
      return [];
    }
  }

  Future<Map<String, int>> getContactStats() async {
    try {
      return await _databaseService.getContactsStats();
    } catch (e) {
      debugPrint('获取联系人统计失败: $e');
      return {};
    }
  }

  Future<bool> importContacts(List<Map<String, dynamic>> contactsData) async {
    try {
      for (final contactData in contactsData) {
        final contact = Contact.fromJson(contactData);
        await _databaseService.insertOrUpdateContact(contact);
      }
      
      await loadContacts();
      await loadBirthdays();
      return true;
    } catch (e) {
      debugPrint('导入联系人失败: $e');
      return false;
    }
  }

  Future<List<Map<String, dynamic>>> exportContacts() async {
    try {
      return _contacts.map((contact) => contact.toJson()).toList();
    } catch (e) {
      debugPrint('导出联系人失败: $e');
      return [];
    }
  }

  Future<bool> clearAllContacts() async {
    try {
      for (final contact in _contacts) {
        await _databaseService.deleteContact(contact.id);
      }
      
      await loadContacts();
      await loadBirthdays();
      return true;
    } catch (e) {
      debugPrint('清除所有联系人失败: $e');
      return false;
    }
  }

  void refresh() {
    _loadData();
  }

  List<String> getUniqueRelations() {
    final relations = _contacts.map((contact) => contact.relation).toSet().toList();
    relations.sort();
    return relations;
  }

  List<String> getUniqueTags() {
    final tags = <String>{};
    for (final contact in _contacts) {
      tags.addAll(contact.tags);
    }
    final tagList = tags.toList();
    tagList.sort();
    return tagList;
  }

  int getTodayBirthdaysCount() => _todayBirthdays.length;
  int getUpcomingBirthdaysCount() => _upcomingBirthdays.length;
  int getTotalContactsCount() => _contacts.length;
}