// 生日祝福生成器
class GreetingsGenerator {
  constructor() {
    this.templates = {
      warm: {
        name: '温馨祝福',
        templates: [
          '亲爱的{name}，在这个特别的日子里，愿你的生活像今天一样充满阳光和欢笑！生日快乐！🎂',
          '{name}，愿你的生日充满无穷的快乐，愿你今天的回忆温馨，愿你今天的梦想甜美，愿你这一年称心如意！',
          '祝{name}生日快乐！愿你永远拥有一颗年轻的心，愿快乐与你常相伴，幸福与你共度每一天！🎈',
          '在这个美好的日子里，祝{name}生日快乐！愿你的每一天都像生日一样精彩，每一刻都充满惊喜！',
          '{name}，今天是属于你的日子！愿所有的快乐、所有的幸福、所有的温馨、所有的好运都围绕在你身边！'
        ]
      },
      funny: {
        name: '幽默风趣',
        templates: [
          '{name}，恭喜你又成功地在地球上生存了一年！这可真是一项了不起的成就呢！生日快乐！😄',
          '听说今天是{name}的生日，那我必须得说：你真是太有眼光了，选了这么好的日子出生！🎉',
          '{name}，生日快乐！虽然你又老了一岁，但是智慧也增长了一岁，这笔买卖还是很划算的！',
          '祝{name}生日快乐！愿你永远保持现在的年轻貌美，如果不行的话，那就保持现在的幽默感吧！😉',
          '{name}，今天你是寿星，我们都要围着你转！但是明天你就得回到现实，继续当普通人啦！哈哈！'
        ]
      },
      formal: {
        name: '正式祝福',
        templates: [
          '值此{name}生日之际，谨致以最诚挚的祝福。愿您身体健康，工作顺利，生活美满，前程似锦！',
          '恭祝{name}生日快乐！愿您在新的一年里事业蒸蒸日上，身体健康，阖家幸福！',
          '在{name}生日这个特殊的日子里，送上最真诚的祝愿：愿您青春常在，笑口常开，事事顺心！',
          '祝{name}生日快乐！愿您的人生道路越走越宽广，愿您的未来越来越辉煌！',
          '恭贺{name}生辰！愿您福如东海长流水，寿比南山不老松，身体健康，万事如意！'
        ]
      },
      creative: {
        name: '创意祝福',
        templates: [
          '{name}，如果生日是一首歌，那你就是最美的旋律；如果生日是一幅画，那你就是最亮的色彩！🎨',
          '亲爱的{name}，你的生日就像夜空中最亮的星，照亮了我们所有人的心田！✨',
          '{name}，愿你的生日像彩虹一样绚烂，像花朵一样芬芳，像阳光一样温暖！🌈',
          '在这个{name}的特别日子里，让我们用笑声做蛋糕，用快乐点蜡烛，用祝福许心愿！',
          '{name}，你就是我们生命中的小太阳，今天这个太阳特别亮！愿你永远发光发热！☀️'
        ]
      }
    };

    this.relationModifiers = {
      family: ['家人', '亲人', '亲爱的'],
      friend: ['好朋友', '朋友', '伙伴'],
      colleague: ['同事', '伙伴', '朋友'],
      other: ['朋友']
    };
  }

  // 生成个性化祝福语
  generateGreeting(contact, templateType = 'warm') {
    if (!contact || !contact.name) {
      return '请选择要祝福的联系人';
    }

    const template = this.templates[templateType];
    if (!template) {
      return '无效的模板类型';
    }

    // 随机选择一个模板
    const randomTemplate = template.templates[Math.floor(Math.random() * template.templates.length)];
    
    // 替换占位符
    let greeting = randomTemplate.replace(/\{name\}/g, contact.name);
    
    // 根据关系添加修饰
    const relationModifier = this.getRelationModifier(contact.relation);
    if (relationModifier && Math.random() < 0.3) {
      greeting = greeting.replace(contact.name, `${relationModifier}${contact.name}`);
    }

    // 根据年龄添加特殊祝福
    const age = this.calculateAge(contact);
    if (age > 0) {
      const ageGreeting = this.getAgeSpecificGreeting(age, templateType);
      if (ageGreeting && Math.random() < 0.4) {
        greeting += ` ${ageGreeting}`;
      }
    }

    // 根据性别调整
    if (contact.gender) {
      greeting = this.adjustForGender(greeting, contact.gender);
    }

    return greeting;
  }

  // 获取关系修饰词
  getRelationModifier(relation) {
    const modifiers = this.relationModifiers[relation] || this.relationModifiers.other;
    return modifiers[Math.floor(Math.random() * modifiers.length)];
  }

  // 获取年龄相关祝福
  getAgeSpecificGreeting(age, templateType) {
    const ageGreetings = {
      warm: {
        child: ['愿小天使健康快乐成长！', '愿你像小树一样茁壮成长！'],
        youth: ['青春无敌，未来可期！', '愿你的青春永远闪闪发光！'],
        adult: ['愿你事业有成，家庭幸福！', '人生正当时，愿你越来越精彩！'],
        senior: ['身体健康最重要，愿你长寿如松！', '愿你安享晚年，天天开心！']
      },
      funny: {
        child: ['又长大一岁，是不是感觉自己很厉害？', '恭喜升级成功！'],
        youth: ['年轻真好，可以随便熬夜！', '青春就是你的超能力！'],
        adult: ['虽然不再年轻，但是更加睿智了！', '成熟的魅力挡都挡不住！'],
        senior: ['年纪越大，越像小孩子，这很棒！', '您就是我们的人生导师！']
      },
      formal: {
        child: ['愿小朋友学习进步，快乐成长！'],
        youth: ['愿您前程似锦，未来可期！'],
        adult: ['愿您事业顺利，家庭美满！'],
        senior: ['愿您身体健康，长寿百岁！']
      },
      creative: {
        child: ['你就像一朵小花，每天都在绽放！'],
        youth: ['青春是你最美的装饰品！'],
        adult: ['你就像一杯陈年好酒，越来越有味道！'],
        senior: ['您就是一本活着的智慧书！']
      }
    };

    let ageCategory;
    if (age <= 12) ageCategory = 'child';
    else if (age <= 25) ageCategory = 'youth';
    else if (age <= 60) ageCategory = 'adult';
    else ageCategory = 'senior';

    const categoryGreetings = ageGreetings[templateType]?.[ageCategory];
    if (categoryGreetings && categoryGreetings.length > 0) {
      return categoryGreetings[Math.floor(Math.random() * categoryGreetings.length)];
    }

    return null;
  }

  // 根据性别调整祝福语
  adjustForGender(greeting, gender) {
    if (gender === 'male') {
      greeting = greeting.replace(/美女/g, '帅哥').replace(/女神/g, '男神');
    } else if (gender === 'female') {
      greeting = greeting.replace(/帅哥/g, '美女').replace(/男神/g, '女神');
    }
    return greeting;
  }

  // 计算年龄
  calculateAge(contact) {
    if (!contact.birthday) return 0;
    
    try {
      if (contact.isLunar && window.lunarCalendar) {
        const birthDate = new Date(contact.birthday);
        const lunarBirth = window.lunarCalendar.solarToLunar(
          birthDate.getFullYear(),
          birthDate.getMonth() + 1,
          birthDate.getDate()
        );
        
        return window.lunarCalendar.calculateLunarAge(
          lunarBirth.year,
          lunarBirth.month,
          lunarBirth.day
        );
      } else {
        const birthDate = new Date(contact.birthday);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        
        return Math.max(0, age);
      }
    } catch (error) {
      console.error('计算年龄失败:', error);
      return 0;
    }
  }

  // 生成生日贺卡数据
  generateBirthdayCard(contact, greeting, templateType = 'warm') {
    const age = this.calculateAge(contact);
    
    return {
      recipientName: contact.name,
      relation: contact.relation,
      greeting: greeting,
      templateType: templateType,
      age: age > 0 ? `${age}岁` : '',
      date: new Date().toLocaleDateString('zh-CN'),
      backgroundColor: this.getTemplateColor(templateType),
      textColor: '#FFFFFF'
    };
  }

  // 获取模板颜色
  getTemplateColor(templateType) {
    const colors = {
      warm: '#FF6B6B',
      funny: '#4ECDC4',
      formal: '#45B7D1',
      creative: '#96CEB4'
    };
    return colors[templateType] || colors.warm;
  }

  // 获取所有模板信息
  getTemplateInfo() {
    return Object.keys(this.templates).map(key => ({
      type: key,
      name: this.templates[key].name,
      color: this.getTemplateColor(key)
    }));
  }

  // 自定义祝福语模板
  addCustomTemplate(templateType, template) {
    if (!this.templates[templateType]) {
      this.templates[templateType] = {
        name: '自定义',
        templates: []
      };
    }
    this.templates[templateType].templates.push(template);
  }

  // 保存常用祝福语
  saveFavoriteGreeting(greeting, contact) {
    const favorites = JSON.parse(localStorage.getItem('favorite_greetings') || '[]');
    const favorite = {
      id: Date.now().toString(),
      greeting: greeting,
      contactName: contact.name,
      relation: contact.relation,
      createdAt: new Date().toISOString()
    };
    
    favorites.unshift(favorite);
    // 只保留最近20个
    if (favorites.length > 20) {
      favorites.splice(20);
    }
    
    localStorage.setItem('favorite_greetings', JSON.stringify(favorites));
    return favorite;
  }

  // 获取常用祝福语
  getFavoriteGreetings() {
    return JSON.parse(localStorage.getItem('favorite_greetings') || '[]');
  }
}

// 创建全局实例
window.greetingsGenerator = new GreetingsGenerator();