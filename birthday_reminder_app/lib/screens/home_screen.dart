import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:table_calendar/table_calendar.dart';
import '../providers/contact_provider.dart';
import '../models/contact.dart';
import '../widgets/birthday_card.dart';
import '../widgets/empty_state.dart';
import '../screens/add_contact_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen>
    with AutomaticKeepAliveClientMixin {
  CalendarFormat _calendarFormat = CalendarFormat.month;
  DateTime _focusedDay = DateTime.now();
  DateTime? _selectedDay;
  List<BirthdayInfo> _selectedDayBirthdays = [];

  @override
  bool get wantKeepAlive => true;

  @override
  void initState() {
    super.initState();
    _selectedDay = DateTime.now();
    _loadSelectedDayBirthdays();
  }

  Future<void> _loadSelectedDayBirthdays() async {
    if (_selectedDay != null) {
      final contactProvider = context.read<ContactProvider>();
      final monthBirthdays = await contactProvider.getMonthBirthdays(
        _selectedDay!.year,
        _selectedDay!.month,
      );
      
      setState(() {
        _selectedDayBirthdays = monthBirthdays
            .where((birthday) => birthday.nextBirthday.day == _selectedDay!.day)
            .toList();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    
    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.background,
      body: RefreshIndicator(
        onRefresh: () => context.read<ContactProvider>().refresh(),
        child: CustomScrollView(
          slivers: [
            _buildAppBar(),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildTodaySection(),
                    const SizedBox(height: 24),
                    _buildUpcomingSection(),
                    const SizedBox(height: 24),
                    _buildCalendarSection(),
                    const SizedBox(height: 16),
                    _buildQuickActionsSection(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAppBar() {
    return SliverAppBar(
      expandedHeight: 120,
      floating: false,
      pinned: true,
      elevation: 0,
      backgroundColor: Theme.of(context).colorScheme.surface,
      flexibleSpace: FlexibleSpaceBar(
        titlePadding: const EdgeInsets.only(left: 16, bottom: 16),
        title: Column(
          mainAxisAlignment: MainAxisAlignment.end,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              '生日提醒助手',
              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                color: Theme.of(context).colorScheme.onSurface,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              _getGreetingText(),
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
              ),
            ),
          ],
        ),
      ),
      actions: [
        IconButton(
          icon: const Icon(Icons.notifications_outlined),
          onPressed: () {
            // TODO: 显示通知设置
          },
        ),
        Consumer<ContactProvider>(
          builder: (context, contactProvider, child) {
            return IconButton(
              icon: Badge(
                isLabelVisible: contactProvider.getTodayBirthdaysCount() > 0,
                label: Text(contactProvider.getTodayBirthdaysCount().toString()),
                child: const Icon(Icons.cake_outlined),
              ),
              onPressed: () {
                // TODO: 显示今日生日详情
              },
            );
          },
        ),
      ],
    );
  }

  Widget _buildTodaySection() {
    return Consumer<ContactProvider>(
      builder: (context, contactProvider, child) {
        final todayBirthdays = contactProvider.todayBirthdays;
        
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.cake,
                  color: Theme.of(context).colorScheme.primary,
                  size: 24,
                ),
                const SizedBox(width: 8),
                Text(
                  '今日生日',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(width: 8),
                if (todayBirthdays.isNotEmpty)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.primary,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      todayBirthdays.length.toString(),
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 16),
            if (todayBirthdays.isEmpty)
              EmptyState(
                icon: Icons.cake_outlined,
                title: '今天没有人过生日',
                subtitle: '享受这个平静的一天吧！',
                height: 120,
              )
            else
              SizedBox(
                height: 180,
                child: ListView.builder(
                  scrollDirection: Axis.horizontal,
                  itemCount: todayBirthdays.length,
                  itemBuilder: (context, index) {
                    return Padding(
                      padding: EdgeInsets.only(
                        right: index < todayBirthdays.length - 1 ? 16 : 0,
                      ),
                      child: BirthdayCard(
                        birthdayInfo: todayBirthdays[index],
                        isToday: true,
                        onTap: () => _onBirthdayCardTap(todayBirthdays[index]),
                      ),
                    );
                  },
                ),
              ),
          ],
        );
      },
    );
  }

  Widget _buildUpcomingSection() {
    return Consumer<ContactProvider>(
      builder: (context, contactProvider, child) {
        final upcomingBirthdays = contactProvider.upcomingBirthdays.take(6).toList();
        
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.upcoming,
                  color: Theme.of(context).colorScheme.primary,
                  size: 24,
                ),
                const SizedBox(width: 8),
                Text(
                  '即将到来',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const Spacer(),
                if (upcomingBirthdays.isNotEmpty)
                  TextButton(
                    onPressed: () {
                      // TODO: 查看更多即将到来的生日
                    },
                    child: const Text('查看更多'),
                  ),
              ],
            ),
            const SizedBox(height: 16),
            if (upcomingBirthdays.isEmpty)
              EmptyState(
                icon: Icons.event_outlined,
                title: '近期没有生日',
                subtitle: '快去添加一些联系人吧！',
                height: 120,
                action: ElevatedButton.icon(
                  onPressed: () => _navigateToAddContact(),
                  icon: const Icon(Icons.add),
                  label: const Text('添加联系人'),
                ),
              )
            else
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  childAspectRatio: 1.6,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                ),
                itemCount: upcomingBirthdays.length,
                itemBuilder: (context, index) {
                  return BirthdayCard(
                    birthdayInfo: upcomingBirthdays[index],
                    isCompact: true,
                    onTap: () => _onBirthdayCardTap(upcomingBirthdays[index]),
                  );
                },
              ),
          ],
        );
      },
    );
  }

  Widget _buildCalendarSection() {
    return Consumer<ContactProvider>(
      builder: (context, contactProvider, child) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.calendar_month,
                  color: Theme.of(context).colorScheme.primary,
                  size: 24,
                ),
                const SizedBox(width: 8),
                Text(
                  '生日日历',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Container(
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.surface,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 10,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: TableCalendar<BirthdayInfo>(
                firstDay: DateTime.now().subtract(const Duration(days: 365)),
                lastDay: DateTime.now().add(const Duration(days: 365)),
                focusedDay: _focusedDay,
                calendarFormat: _calendarFormat,
                selectedDayPredicate: (day) => isSameDay(_selectedDay, day),
                eventLoader: (day) {
                  return _getEventsForDay(day, contactProvider);
                },
                startingDayOfWeek: StartingDayOfWeek.sunday,
                onDaySelected: (selectedDay, focusedDay) {
                  setState(() {
                    _selectedDay = selectedDay;
                    _focusedDay = focusedDay;
                  });
                  _loadSelectedDayBirthdays();
                },
                onFormatChanged: (format) {
                  setState(() {
                    _calendarFormat = format;
                  });
                },
                onPageChanged: (focusedDay) {
                  setState(() {
                    _focusedDay = focusedDay;
                  });
                },
                calendarStyle: CalendarStyle(
                  outsideDaysVisible: false,
                  weekendTextStyle: TextStyle(
                    color: Theme.of(context).colorScheme.error,
                  ),
                  holidayTextStyle: TextStyle(
                    color: Theme.of(context).colorScheme.error,
                  ),
                  markerDecoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.primary,
                    shape: BoxShape.circle,
                  ),
                  selectedDecoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.primary,
                    shape: BoxShape.circle,
                  ),
                  todayDecoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.secondary,
                    shape: BoxShape.circle,
                  ),
                ),
                headerStyle: HeaderStyle(
                  formatButtonVisible: false,
                  titleCentered: true,
                  titleTextStyle: Theme.of(context).textTheme.headlineSmall!,
                ),
              ),
            ),
            if (_selectedDayBirthdays.isNotEmpty) ...[
              const SizedBox(height: 16),
              Text(
                '${_selectedDay!.month}月${_selectedDay!.day}日的生日',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 8),
              ...(_selectedDayBirthdays.map((birthday) => Padding(
                padding: const EdgeInsets.only(bottom: 8.0),
                child: ListTile(
                  leading: CircleAvatar(
                    backgroundColor: Theme.of(context).colorScheme.primary,
                    child: Text(
                      birthday.contact.name[0],
                      style: const TextStyle(color: Colors.white),
                    ),
                  ),
                  title: Text(birthday.contact.name),
                  subtitle: Text('${birthday.age}岁生日'),
                  trailing: IconButton(
                    icon: const Icon(Icons.cake),
                    onPressed: () => _onBirthdayCardTap(birthday),
                  ),
                  onTap: () => _onBirthdayCardTap(birthday),
                ),
              ))),
            ],
          ],
        );
      },
    );
  }

  Widget _buildQuickActionsSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          '快速操作',
          style: Theme.of(context).textTheme.headlineSmall?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(
              child: _buildQuickActionCard(
                icon: Icons.person_add,
                title: '添加联系人',
                subtitle: '记录新的生日',
                onTap: _navigateToAddContact,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildQuickActionCard(
                icon: Icons.file_download,
                title: '导入联系人',
                subtitle: '批量导入数据',
                onTap: () {
                  // TODO: 实现导入功能
                },
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildQuickActionCard({
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    return Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(
                icon,
                color: Theme.of(context).colorScheme.primary,
                size: 32,
              ),
              const SizedBox(height: 8),
              Text(
                title,
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
              Text(
                subtitle,
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
          ),
        ),
      ),
    );
  }

  List<BirthdayInfo> _getEventsForDay(DateTime day, ContactProvider contactProvider) {
    // TODO: 实现获取特定日期的生日事件
    return [];
  }

  String _getGreetingText() {
    final hour = DateTime.now().hour;
    if (hour < 6) {
      return '夜深了，早点休息';
    } else if (hour < 12) {
      return '早上好，新的一天开始了';
    } else if (hour < 18) {
      return '下午好，记得关爱身边的人';
    } else {
      return '晚上好，美好的一天即将结束';
    }
  }

  void _navigateToAddContact() {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => const AddContactScreen(),
      ),
    );
  }

  void _onBirthdayCardTap(BirthdayInfo birthdayInfo) {
    // TODO: 显示生日详情或生成祝福语
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('${birthdayInfo.contact.name}的生日'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('年龄: ${birthdayInfo.age}岁'),
            Text('关系: ${_getRelationText(birthdayInfo.contact.relation)}'),
            if (birthdayInfo.daysUntil > 0)
              Text('还有: ${birthdayInfo.daysUntil}天'),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('关闭'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: 导航到祝福页面
            },
            child: const Text('生成祝福'),
          ),
        ],
      ),
    );
  }

  String _getRelationText(String relation) {
    const relations = {
      'family': '家人',
      'friend': '朋友',
      'colleague': '同事',
      'other': '其他',
    };
    return relations[relation] ?? relation;
  }
}