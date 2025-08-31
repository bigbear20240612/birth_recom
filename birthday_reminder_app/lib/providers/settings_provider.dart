import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class SettingsProvider extends ChangeNotifier {
  int _reminderDays = 1;
  bool _notificationsEnabled = true;
  bool _soundEnabled = true;
  String _defaultGreetingTemplate = 'warm';

  // Getters
  int get reminderDays => _reminderDays;
  bool get notificationsEnabled => _notificationsEnabled;
  bool get soundEnabled => _soundEnabled;
  String get defaultGreetingTemplate => _defaultGreetingTemplate;

  SettingsProvider() {
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    final prefs = await SharedPreferences.getInstance();
    _reminderDays = prefs.getInt('reminderDays') ?? 1;
    _notificationsEnabled = prefs.getBool('notificationsEnabled') ?? true;
    _soundEnabled = prefs.getBool('soundEnabled') ?? true;
    _defaultGreetingTemplate = prefs.getString('defaultGreetingTemplate') ?? 'warm';
    notifyListeners();
  }

  Future<void> setReminderDays(int days) async {
    _reminderDays = days;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('reminderDays', days);
    notifyListeners();
  }

  Future<void> setNotificationsEnabled(bool enabled) async {
    _notificationsEnabled = enabled;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('notificationsEnabled', enabled);
    notifyListeners();
  }

  Future<void> setSoundEnabled(bool enabled) async {
    _soundEnabled = enabled;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('soundEnabled', enabled);
    notifyListeners();
  }

  Future<void> setDefaultGreetingTemplate(String template) async {
    _defaultGreetingTemplate = template;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('defaultGreetingTemplate', template);
    notifyListeners();
  }

  Map<String, dynamic> exportSettings() {
    return {
      'reminderDays': _reminderDays,
      'notificationsEnabled': _notificationsEnabled,
      'soundEnabled': _soundEnabled,
      'defaultGreetingTemplate': _defaultGreetingTemplate,
    };
  }

  Future<void> importSettings(Map<String, dynamic> settings) async {
    final prefs = await SharedPreferences.getInstance();
    
    if (settings.containsKey('reminderDays')) {
      _reminderDays = settings['reminderDays'] as int;
      await prefs.setInt('reminderDays', _reminderDays);
    }
    
    if (settings.containsKey('notificationsEnabled')) {
      _notificationsEnabled = settings['notificationsEnabled'] as bool;
      await prefs.setBool('notificationsEnabled', _notificationsEnabled);
    }
    
    if (settings.containsKey('soundEnabled')) {
      _soundEnabled = settings['soundEnabled'] as bool;
      await prefs.setBool('soundEnabled', _soundEnabled);
    }
    
    if (settings.containsKey('defaultGreetingTemplate')) {
      _defaultGreetingTemplate = settings['defaultGreetingTemplate'] as String;
      await prefs.setString('defaultGreetingTemplate', _defaultGreetingTemplate);
    }
    
    notifyListeners();
  }
}