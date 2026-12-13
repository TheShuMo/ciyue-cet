(function () {
  'use strict';

  // ─────────────────────────────────────────────────────
  // Constants
  // ─────────────────────────────────────────────────────
  var WORDS = window.CET_WORDS || [];
  var WORD_BY_ID = {};
  WORDS.forEach(function (word) { WORD_BY_ID[word.id] = word; });

  var STORAGE_KEY = 'ciyue-cet-v1';
  var MS_MINUTE = 60 * 1000;
  var MS_DAY = 24 * 60 * 60 * 1000;
  var XP_PER_LEVEL = 150;
  var QUIZ_LENGTH = 10;
  var SPELL_LENGTH = 8;
  var TOTAL = WORDS.length;
  var INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14, 6: 30 };
  var POMODORO_MODES = {
    focus: { seconds: 25 * 60, label: '专注', hint: '25 分钟专注，结束后准备 5 分钟短休。' },
    short: { seconds: 5 * 60, label: '短休', hint: '离开屏幕，放松眼睛和肩颈。' },
    long: { seconds: 15 * 60, label: '长休', hint: '完成四个番茄，给自己一段完整休息。' }
  };
  var LEVEL_TITLES = [
    '初来乍到', '单词萌新', '渐入佳境', '词汇探索者',
    '记忆攀登者', '四六级猎手', '词海掌舵人', '语言收藏家',
    '记忆大师', '词汇传说'
  ];
  var WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var WEEK_CHARS = ['日', '一', '二', '三', '四', '五', '六'];
  var REDUCED_MOTION = false;
  try {
    REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (err) { /* noop */ }

  var NAV_ENGINES = {
    bing: { label: 'Bing', url: 'https://www.bing.com/search?q=', placeholder: '用 Bing 搜索网页…' },
    baidu: { label: '百度', url: 'https://www.baidu.com/s?wd=', placeholder: '用百度搜索网页…' },
    bilibili: { label: 'B 站', url: 'https://search.bilibili.com/all?keyword=', placeholder: '搜索 B 站视频…' }
  };
  var NAV_LINKS = [
    { name: '哔哩哔哩', short: '哔', note: '视频 · 学习', url: 'https://www.bilibili.com/', color: '#fb7299' },
    { name: 'Bing', short: 'B', note: '搜索 · 国际', url: 'https://www.bing.com/', color: '#0c8ce9' },
    { name: '百度', short: '百', note: '搜索 · 中文', url: 'https://www.baidu.com/', color: '#2932e1' },
    { name: '知乎', short: '知', note: '问答 · 社区', url: 'https://www.zhihu.com/', color: '#0084ff' },
    { name: 'GitHub', short: 'GH', note: '代码 · 项目', url: 'https://github.com/', color: '#24292f' },
    { name: 'YouTube', short: '▶', note: '视频 · 国际', url: 'https://www.youtube.com/', color: '#ff0033' },
    { name: '豆瓣', short: '豆', note: '书影音', url: 'https://www.douban.com/', color: '#2e963d' },
    { name: '微博', short: '微', note: '热点 · 社区', url: 'https://weibo.com/', color: '#e6162d' },
    { name: '中国大学MOOC', short: 'MOOC', note: '课程 · 学习', url: 'https://www.icourse163.org/', color: '#2c8c4a' },
    { name: '网易公开课', short: '公开', note: '课程 · 视频', url: 'https://open.163.com/', color: '#d9483b' },
    { name: 'DeepSeek', short: 'DS', note: 'AI 助手', url: 'https://chat.deepseek.com/', color: '#4d6bfe' },
    { name: '有道翻译', short: '译', note: '翻译 · 工具', url: 'https://fanyi.youdao.com/', color: '#cc4038' }
  ];


  var AVATARS = [
    { id: 'quan01', name: 'QuAn 01', role: '干员', rarity: 5, price: 0, code: 'QUAN-01', img: 'assets/avatars/q01.jpg' },
    { id: 'quan02', name: 'QuAn 02', role: '干员', rarity: 5, price: 60, code: 'QUAN-02', img: 'assets/avatars/q02.jpg' },
    { id: 'quan03', name: 'QuAn 03', role: '干员', rarity: 5, price: 80, code: 'QUAN-03', img: 'assets/avatars/q03.jpg' },
    { id: 'quan04', name: 'QuAn 04', role: '干员', rarity: 5, price: 80, code: 'QUAN-04', img: 'assets/avatars/q04.jpg' },
    { id: 'quan05', name: 'QuAn 05', role: '干员', rarity: 6, price: 120, code: 'QUAN-05', img: 'assets/avatars/q05.jpg' },
    { id: 'quan06', name: 'QuAn 06', role: '干员', rarity: 5, price: 120, code: 'QUAN-06', img: 'assets/avatars/q06.jpg' },
    { id: 'quan07', name: 'QuAn 07', role: '干员', rarity: 5, price: 140, code: 'QUAN-07', img: 'assets/avatars/q07.jpg' },
    { id: 'quan08', name: 'QuAn 08', role: '干员', rarity: 6, price: 160, code: 'QUAN-08', img: 'assets/avatars/q08.jpg' },
    { id: 'quan09', name: 'QuAn 09', role: '干员', rarity: 6, price: 180, code: 'QUAN-09', img: 'assets/avatars/q09.jpg' },
    { id: 'quan10', name: 'QuAn 10', role: '干员', rarity: 5, price: 200, code: 'QUAN-10', img: 'assets/avatars/q10.jpg' },
    { id: 'quan11', name: 'QuAn 11', role: '干员', rarity: 6, price: 220, code: 'QUAN-11', img: 'assets/avatars/q11.jpg' },
    { id: 'quan12', name: 'QuAn 12', role: '干员', rarity: 6, price: 240, code: 'QUAN-12', img: 'assets/avatars/q12.jpg' }
  ];
  window.ARK_AVATARS.forEach(function (item) {
    AVATARS.push({
      id: 'ark' + item.key, name: item.name, rarity: item.rank || 6,
      role: item.rank ? '精英二' : '皮肤', group: String(item.rank),
      price: {4: 80, 5: 120, 6: 180, 0: 240}[item.rank],
      code: item.rank ? 'E2' : 'SKIN', img: 'assets/avatars/ark/' + item.key + '.png'
    });
  });
  var shopLimit = 24;
  var avatarSeq = 0;

  function getAvatarById(id) {
    for (var i = 0; i < AVATARS.length; i++) if (AVATARS[i].id === id) return AVATARS[i];
    return AVATARS[0];
  }
  function equippedAvatar() { return getAvatarById(state.profile.avatar || 'quan01'); }

  function renderAvatarSVG(av, decorative) {
    if (av.img) {
      return '<img class="avatar-img" src="' + av.img + '" alt="' + (decorative ? '' : av.role + '：' + av.name) + '" draggable="false" loading="lazy" decoding="async"' + (decorative ? ' aria-hidden="true"' : '') + '>';
    }
    var uid = 'av' + (++avatarSeq);
    var ink = '#20263d';
    var bgId = uid + 'bg';
    var hairId = uid + 'hair';
    var feature = av.feature;
    var style = av.style;
    var back = '';
    var front = '';

    if (feature === 'halo') {
      back += '<ellipse cx="100" cy="30" rx="31" ry="8" fill="none" stroke="' + av.accent + '" stroke-width="4" opacity=".9"/>' +
        '<ellipse cx="100" cy="30" rx="31" ry="8" fill="none" stroke="#fff9ed" stroke-width="1.5" opacity=".55"/>';
    }
    if (feature === 'cat' || feature === 'wolf') {
      var earY = feature === 'wolf' ? 26 : 29;
      back += '<path d="M61 65 L49 ' + earY + ' L88 47 Z" fill="' + av.hair + '" stroke="' + ink + '" stroke-width="3.4" stroke-linejoin="round"/>' +
        '<path d="M139 65 L151 ' + earY + ' L112 47 Z" fill="' + av.hair + '" stroke="' + ink + '" stroke-width="3.4" stroke-linejoin="round"/>' +
        '<path d="M61 59 L55 ' + (earY + 10) + ' L78 49 Z" fill="' + av.accent + '" opacity=".65"/>' +
        '<path d="M139 59 L145 ' + (earY + 10) + ' L122 49 Z" fill="' + av.accent + '" opacity=".65"/>';
      if (feature === 'wolf') {
        back += '<path d="M57 59 L48 49 L62 49 Z" fill="' + av.hair2 + '" opacity=".7"/><path d="M143 59 L152 49 L138 49 Z" fill="' + av.hair2 + '" opacity=".7"/>';
      }
    }
    if (feature === 'horns') {
      back += '<path d="M68 58 C55 43 56 24 67 15 C69 32 77 43 83 52 Z" fill="' + av.accent + '" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M132 58 C145 43 144 24 133 15 C131 32 123 43 117 52 Z" fill="' + av.accent + '" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M68 52 C61 39 61 29 68 22" fill="none" stroke="#fff9ed" stroke-width="1.4" opacity=".45"/>' +
        '<path d="M132 52 C139 39 139 29 132 22" fill="none" stroke="#fff9ed" stroke-width="1.4" opacity=".45"/>';
    }
    if (feature === 'hood') {
      back += '<path d="M49 132 C44 78 66 50 100 50 C134 50 156 78 151 132 L132 117 C132 84 120 68 100 68 C80 68 68 84 68 117 Z" fill="' + av.jacket + '" stroke="' + ink + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M67 113 C68 88 78 75 100 75 C122 75 132 88 133 113" fill="none" stroke="' + av.accent + '" stroke-width="1.6" opacity=".45"/>';
    }
    if (feature === 'antenna') {
      back += '<path d="M142 58 L157 40" fill="none" stroke="' + av.accent + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="159" cy="37" r="4.5" fill="' + av.accent + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<circle cx="159" cy="37" r="1.8" fill="#fff9ed"/>';
    }

    if (feature === 'visor') {
      front += '<path d="M62 91 H138 L133 112 H67 Z" fill="' + av.accent + '" opacity=".18" stroke="' + av.accent + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M73 103 H127" stroke="' + av.accent + '" stroke-width="2" opacity=".85"/>' +
        '<circle cx="82" cy="103" r="2.4" fill="' + av.accent + '"/><circle cx="118" cy="103" r="2.4" fill="' + av.accent + '"/>';
    }
    if (feature === 'mask') {
      front += '<path d="M76 117 C85 124 115 124 124 117 L120 136 C112 142 88 142 80 136 Z" fill="' + av.jacket + '" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M88 130 H112 M92 136 H108" stroke="' + av.accent + '" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>';
    }
    if (feature === 'beret') {
      front += '<path d="M60 63 C72 41 95 32 113 37 C126 41 136 50 141 63 C115 57 85 57 60 63 Z" fill="' + av.accent + '" stroke="' + ink + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M100 39 L96 28" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="95" cy="26" r="3.2" fill="' + av.accent + '" stroke="' + ink + '" stroke-width="2"/>';
    }

    var hairBack;
    if (style === 'long') {
      hairBack = '<path d="M58 145 C52 96 62 51 100 51 C138 51 148 96 142 145 C134 132 132 114 131 103 C128 122 120 133 110 140 C99 146 82 143 74 134 C66 124 65 112 69 100 C67 116 65 130 58 145 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>';
    } else if (style === 'short') {
      hairBack = '<path d="M62 100 C57 66 76 46 100 46 C124 46 143 66 138 100 C132 87 126 78 116 73 C102 79 86 79 72 73 C66 82 62 90 62 100 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>';
    } else if (style === 'side') {
      hairBack = '<path d="M59 123 C54 84 65 48 101 48 C132 48 146 70 144 100 C140 124 133 139 124 147 C132 128 133 111 130 98 C123 104 113 107 100 107 C83 107 70 103 62 95 C64 108 64 118 59 123 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>';
    } else {
      hairBack = '<path d="M61 110 C56 72 74 49 100 49 C126 49 144 72 139 110 C134 96 130 86 124 79 C108 84 88 84 72 79 C66 88 63 98 61 110 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>';
    }

    var fringe;
    if (style === 'long') {
      fringe = '<path d="M65 86 C69 61 82 48 101 48 C117 48 130 58 136 76 C124 73 114 66 108 57 C102 69 86 79 65 86 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M66 82 C64 105 65 124 70 139" fill="none" stroke="' + av.hair2 + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M134 82 C136 105 135 124 130 139" fill="none" stroke="' + av.hair2 + '" stroke-width="7" stroke-linecap="round"/>';
    } else if (style === 'short') {
      fringe = '<path d="M65 84 C72 59 88 47 107 50 C122 52 132 63 136 82 C124 80 114 74 108 67 C100 77 85 83 65 84 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M73 63 C82 55 93 53 103 56" fill="none" stroke="' + av.hair2 + '" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
    } else if (style === 'side') {
      fringe = '<path d="M64 85 C70 60 85 47 106 48 C123 49 134 61 138 79 C121 77 109 71 102 61 C96 73 82 82 64 85 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="2.8" stroke-linejoin="round"/>';
    } else {
      fringe = '<path d="M65 86 C70 61 83 48 100 48 C117 48 131 61 136 84 C123 80 113 73 107 64 C101 76 86 84 65 86 Z" fill="url(#' + hairId + ')" stroke="' + ink + '" stroke-width="2.8" stroke-linejoin="round"/>';
    }

    var body = '<path d="M26 200 C31 170 51 153 77 146 L100 163 L123 146 C149 153 169 170 174 200 Z" fill="' + av.jacket + '" stroke="' + ink + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M78 147 L100 166 L122 147" fill="none" stroke="' + av.accent + '" stroke-width="2.2" opacity=".8"/>' +
      '<path d="M100 169 V196" stroke="' + av.accent + '" stroke-width="1.5" opacity=".35"/>' +
      '<path d="M55 188 L66 162 M145 188 L134 162" stroke="' + av.accent + '" stroke-width="1.5" opacity=".22"/>' +
      '<path d="M88 132 H112 V150 C104 155 96 155 88 150 Z" fill="' + av.skin + '" stroke="' + ink + '" stroke-width="2.6"/>';

    var face = '<ellipse cx="100" cy="101" rx="37" ry="43" fill="' + av.skin + '" stroke="' + ink + '" stroke-width="3.2"/>' +
      '<ellipse cx="64" cy="106" rx="6" ry="10" fill="' + av.skin + '" stroke="' + ink + '" stroke-width="2.2"/>' +
      '<ellipse cx="136" cy="106" rx="6" ry="10" fill="' + av.skin + '" stroke="' + ink + '" stroke-width="2.2"/>';

    var eyes = '<g>' +
      '<path d="M70 91 C76 87 86 87 92 91" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M108 91 C114 87 124 87 130 91" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
      '<ellipse cx="81" cy="105" rx="9.2" ry="8.2" fill="#fffdf8" stroke="' + ink + '" stroke-width="2"/>' +
      '<ellipse cx="119" cy="105" rx="9.2" ry="8.2" fill="#fffdf8" stroke="' + ink + '" stroke-width="2"/>' +
      '<circle cx="83" cy="106" r="4.6" fill="' + av.eye + '"/><circle cx="121" cy="106" r="4.6" fill="' + av.eye + '"/>' +
      '<circle cx="83.5" cy="106.5" r="2.2" fill="' + ink + '"/><circle cx="121.5" cy="106.5" r="2.2" fill="' + ink + '"/>' +
      '<circle cx="81.5" cy="103.2" r="1.6" fill="#fff"/><circle cx="119.5" cy="103.2" r="1.6" fill="#fff"/>' +
      '<ellipse cx="69" cy="116" rx="6" ry="3" fill="' + av.accent + '" opacity=".26"/><ellipse cx="131" cy="116" rx="6" ry="3" fill="' + av.accent + '" opacity=".26"/>' +
      '<path d="M96 126 C99 129 103 129 106 126" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M99 118 L101 121" fill="none" stroke="' + ink + '" stroke-width="1.4" opacity=".35" stroke-linecap="round"/>' +
      '</g>';

    var deco = '<path d="M0 158 L200 73 V200 H0 Z" fill="' + av.accent + '" opacity=".08"/>' +
      '<path d="M0 38 H200 M0 164 H200" stroke="' + av.accent + '" stroke-width="1" opacity=".12"/>' +
      '<circle cx="167" cy="45" r="23" fill="none" stroke="' + av.accent + '" opacity=".22"/>' +
      '<circle cx="167" cy="45" r="10" fill="none" stroke="' + av.accent + '" opacity=".2"/>' +
      '<path d="M13 17 H24 M13 17 V28 M187 183 H176 M187 183 V172" fill="none" stroke="' + av.accent + '" stroke-width="2" opacity=".5"/>' +
      '<path d="M171 81 l2.4 6.3 6.3 2.4 -6.3 2.4 -2.4 6.3 -2.4-6.3 -6.3-2.4 6.3-2.4 2.4-6.3z" fill="' + av.accent + '" opacity=".55"/>';

    return '<svg class="avatar-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"' + (decorative ? ' aria-hidden="true"' : ' role="img" aria-label="干员头像：' + av.name + '"') + '>' +
      '<defs>' +
      '<linearGradient id="' + bgId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + av.bg1 + '"/><stop offset="1" stop-color="' + av.bg2 + '"/></linearGradient>' +
      '<linearGradient id="' + hairId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + av.hair + '"/><stop offset="1" stop-color="' + av.hair2 + '"/></linearGradient>' +
      '</defs>' +
      '<rect width="200" height="200" fill="url(#' + bgId + ')"/>' + deco + back +
      body + hairBack + face + fringe + eyes + front +
      '</svg>';
  }

  function medal(id, group, emoji, name, desc, metric, target, reward) {
    return { id: id, group: group, emoji: emoji, name: name, desc: desc, metric: metric, target: target, reward: reward };
  }
  var BADGES = [
    medal('first', '词汇', '🌱', '第一颗种子', '学习第 1 个词', 'started', 1, 5),
    medal('ten', '词汇', '📖', '小试牛刀', '累计学习 10 词', 'started', 10, 10),
    medal('fifty', '词汇', '🗺️', '词海初探', '累计学习 50 词', 'started', 50, 20),
    medal('hundred', '词汇', '🏛️', '百词成塔', '累计学习 100 词', 'started', 100, 30),
    medal('words500', '词汇', '📚', '五百词里程碑', '累计学习 500 词', 'started', 500, 60),
    medal('words1000', '词汇', '🏔️', '千词之巅', '累计学习 1,000 词', 'started', 1000, 100),
    medal('cet6', '词汇', '🚀', '六级探险家', '学习 10 个六级词', 'six', 10, 15),
    medal('master25', '词汇', '💎', '记忆结晶', '掌握 25 词', 'mastered', 25, 40),
    medal('master100', '词汇', '🏆', '融会贯通', '掌握 100 词', 'mastered', 100, 80),
    medal('streak3', '坚持', '🔥', '火苗不熄', '连续学习 3 天', 'streak', 3, 15),
    medal('streak7', '坚持', '☀️', '一周有光', '连续学习 7 天', 'streak', 7, 30),
    medal('streak30', '坚持', '👑', '月度恒心', '连续学习 30 天', 'streak', 30, 100),
    medal('checkin7', '坚持', '📅', '准时赴约', '连续打卡 7 天', 'checkin', 7, 20),
    medal('days100', '坚持', '🌳', '积少成多', '累计学习 100 天', 'days', 100, 120),
    medal('combo10', '挑战', '⚡', '十连超凡', '单局达成 10 连击', 'combo', 10, 10),
    medal('perfect', '挑战', '🎯', '百发百中', '词义闯关满分 1 次', 'perfect', 1, 20),
    medal('reviews100', '挑战', '🧠', '复习达人', '累计判断 100 次', 'reviews', 100, 20),
    medal('quiz10', '挑战', '🏁', '闯关健将', '完成 10 次词义闯关', 'quiz', 10, 25),
    medal('spell10', '挑战', '✍️', '笔下生花', '完成 10 次拼写挑战', 'spell', 10, 30),
    medal('perfectSpell', '挑战', '🎓', '独立拼写', '无提示拼写满分 1 次', 'perfectSpell', 1, 30),
    medal('shop1', '收藏', '🎨', '首次兑换', '兑换 1 款头像', 'owned', 1, 10),
    medal('shop10', '收藏', '🖼️', '私人画廊', '兑换 10 款头像', 'owned', 10, 30),
    medal('shop50', '收藏', '🎖️', '收藏达人', '兑换 50 款头像', 'owned', 50, 80),
    medal('shop100', '收藏', '🏅', '百款典藏', '兑换 100 款头像', 'owned', 100, 120)
  ];

  function badgeMetrics() {
    var p = state.profile;
    var metrics = {
      started: 0, six: 0, mastered: 0, streak: Math.max(p.bestStreak, getStreak()),
      checkin: p.checkin.streak, days: Object.values(state.activity).filter(function (d) { return d.count > 0; }).length,
      reviews: p.totalReviews, combo: p.bestCombo, perfect: p.perfectQuiz, quiz: p.quizRuns,
      spell: p.spellRuns, perfectSpell: p.perfectSpell, owned: new Set(p.ownedAvatars).size - 1
    };
    Object.keys(state.words).forEach(function (id) {
      var word = WORD_BY_ID[id], progress = state.words[id];
      if (!word || !progress || !progress.seen) return;
      metrics.started++;
      if (word.lv === 6) metrics.six++;
      if (progress.box >= 5) metrics.mastered++;
    });
    return metrics;
  }
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };
  var ICON = function (name, cls) {
    return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  };

  // ─────────────────────────────────────────────────────
  // Local date helpers
  // ─────────────────────────────────────────────────────
  function pad2(number) { return String(number).padStart(2, '0'); }
  function dateKey(date) {
    var d = date || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function todayKey() { return dateKey(new Date()); }
  function startOfNoon(date) {
    var d = new Date(date.getTime());
    d.setHours(12, 0, 0, 0);
    return d;
  }
  function addDays(date, amount) {
    var d = startOfNoon(date);
    d.setDate(d.getDate() + amount);
    return d;
  }
  function formatHeroDate() {
    var d = new Date();
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + WEEKDAYS[d.getDay()];
  }
  function greeting() {
    var hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 11) return '早上好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    return '晚上好';
  }
  function formatClock(ms) {
    var total = Math.max(0, Math.round(ms / 1000));
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return minutes + ':' + pad2(seconds);
  }
  function relativeDue(timestamp) {
    if (!timestamp) return '待安排';
    var diff = timestamp - Date.now();
    if (diff <= 0) return '现在到期';
    if (diff < MS_MINUTE * 60) return Math.max(1, Math.round(diff / MS_MINUTE)) + ' 分钟后';
    if (diff < MS_DAY) return Math.max(1, Math.round(diff / (MS_MINUTE * 60))) + ' 小时后';
    return Math.max(1, Math.round(diff / MS_DAY)) + ' 天后';
  }

  // ─────────────────────────────────────────────────────
  // State
  // ─────────────────────────────────────────────────────
  function createToday() {
    return {
      date: todayKey(),
      wordIds: {},
      xp: 0,
      quizDone: 0,
      spellDone: 0,
      coins: 0,
      income: { study: 0, checkin: 0, quest: 0, badge: 0, dev: 0, legacy: 0 },
      wordRewards: {},
      spent: 0,
      bestCombo: 0,
      goalHit: false,
      quests: { goal: false, quiz: false, combo: false }
    };
  }
  function createPomodoro() {
    return {
      date: todayKey(), mode: 'focus', remaining: POMODORO_MODES.focus.seconds,
      running: false, endAt: 0, todayCount: 0, totalCount: 0
    };
  }
  function defaultState() {
    return {
      version: 1,
      profile: {
        goal: 10,
        level: 4,
        sound: true,
        haptic: true,
        performance: true,
        coins: 0,
        totalCoinsEarned: 0,
        ownedAvatars: ['quan01'],
        avatar: 'quan01',
        checkin: { lastDate: '', streak: 0 },
        xp: 0,
        totalReviews: 0,
        bestStreak: 0,
        bestCombo: 0,
        quizRuns: 0,
        spellRuns: 0,
        perfectSpell: 0,
        perfectQuiz: 0
      },
      words: {},
      activity: {},
      badges: {},
      paidBadges: {},
      today: createToday(),
      pomodoro: createPomodoro()
    };
  }
  function loadState() {
    var base = defaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      var loaded = Object.assign({}, base, parsed);
      loaded.profile = Object.assign({}, base.profile, parsed.profile || {});
      loaded.words = parsed.words && typeof parsed.words === 'object' ? parsed.words : {};
      loaded.activity = parsed.activity && typeof parsed.activity === 'object' ? parsed.activity : {};
      loaded.badges = parsed.badges && typeof parsed.badges === 'object' ? parsed.badges : {};
      loaded.paidBadges = Object.assign({}, parsed.paidBadges || {});
      loaded.pomodoro = Object.assign(createPomodoro(), parsed.pomodoro || {});
      if (!POMODORO_MODES[loaded.pomodoro.mode]) loaded.pomodoro.mode = 'focus';
      loaded.pomodoro.remaining = Math.max(0, Number(loaded.pomodoro.remaining) || 0);
      loaded.pomodoro.endAt = Math.max(0, Number(loaded.pomodoro.endAt) || 0);
      loaded.pomodoro.todayCount = Math.max(0, Number(loaded.pomodoro.todayCount) || 0);
      loaded.pomodoro.totalCount = Math.max(0, Number(loaded.pomodoro.totalCount) || 0);
      if (loaded.pomodoro.date !== todayKey()) {
        loaded.pomodoro.date = todayKey();
        loaded.pomodoro.todayCount = 0;
      }
      if (loaded.pomodoro.running && !loaded.pomodoro.endAt) loaded.pomodoro.running = false;
      if (parsed.today && parsed.today.date === todayKey()) {
        loaded.today = Object.assign(createToday(), parsed.today);
        if (!parsed.today.income) loaded.today.income.legacy = loaded.today.coins;
        loaded.today.income = Object.assign(createToday().income, parsed.today.income || {});
        loaded.today.wordIds = Object.assign({}, parsed.today.wordIds || {});
        loaded.today.quests = Object.assign({ goal: false, quiz: false, combo: false }, parsed.today.quests || {});
      } else {
        loaded.today = createToday();
      }
      loaded.profile.goal = [5, 10, 15, 20].indexOf(Number(loaded.profile.goal)) >= 0 ? Number(loaded.profile.goal) : 10;
      loaded.profile.level = Number(loaded.profile.level) === 6 ? 6 : 4;
      loaded.profile.coins = Math.max(0, Number(loaded.profile.coins) || 0);
      loaded.profile.totalCoinsEarned = Math.max(0, Number(loaded.profile.totalCoinsEarned) || 0);
      if (!Array.isArray(loaded.profile.ownedAvatars)) loaded.profile.ownedAvatars = ['quan01'];
      loaded.profile.ownedAvatars = loaded.profile.ownedAvatars.filter(function (id) {
        return AVATARS.some(function (avatar) { return avatar.id === id; });
      });
      if (loaded.profile.ownedAvatars.indexOf('quan01') < 0) loaded.profile.ownedAvatars.unshift('quan01');
      if (typeof loaded.profile.avatar !== 'string' || loaded.profile.ownedAvatars.indexOf(loaded.profile.avatar) < 0) loaded.profile.avatar = 'quan01';
      if (!loaded.profile.checkin || typeof loaded.profile.checkin !== 'object') loaded.profile.checkin = { lastDate: '', streak: 0 };
      loaded.profile.checkin.lastDate = loaded.profile.checkin.lastDate || '';
      loaded.profile.checkin.streak = Math.max(0, Number(loaded.profile.checkin.streak) || 0);
      return loaded;
    } catch (err) {
      return base;
    }
  }

  var state = loadState();
  var runtime = {
    view: 'home',
    activeSheet: null,
    sheetTrigger: null,
    learn: null,
    quiz: null,
    spell: null,
    summary: null,
    drag: null,
    suppressClick: false,
    gridFilter: 'all',
    query: '',
    libraryLimit: 60,
    currentWordId: null,
    navEngine: 'bing',
    devArmed: false,
    devTaps: 0,
    devLongPressed: false,
    devLongPressTimer: null,
    devDisarmTimer: null,
    devTapTimer: null,
    suppressBrandClick: false,
    badgeGroup: '全部'
  };

  // A single answer can update the schedule, rewards and several achievements.
  var savePending = false;
  var saveFailed = false;
  function saveState() {
    if (savePending) return;
    savePending = true;
    queueMicrotask(function () {
      savePending = false;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        saveFailed = false;
      } catch (err) {
        if (!saveFailed) toast('无法保存进度，请检查浏览器存储空间和权限。');
        saveFailed = true;
      }
      if (runtime.summary) $('.summary-foot').textContent = saveFailed ? '进度未保存，请检查浏览器存储' : '学习记录已自动保存';
    });
  }
  function ensureToday() {
    if (!state.today || state.today.date !== todayKey()) {
      state.today = createToday();
      saveState();
    }
  }
  function performanceEnabled() { return !!state.profile.performance; }
  function applyPerformanceMode() {
    var enabled = performanceEnabled();
    document.documentElement.classList.toggle('perf-mode', enabled);
    if (enabled) {
      confettiParticles = [];
      if (confettiRaf) {
        window.cancelAnimationFrame(confettiRaf);
        confettiRaf = null;
      }
      if (confettiCtx) confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }
  function getProgress(id, create) {
    if (!state.words[id] && create) {
      state.words[id] = { box: 0, due: 0, seen: 0, correct: 0, wrong: 0, last: 0 };
    }
    return state.words[id] || null;
  }
  function isDue(progress) {
    return !!progress && progress.box > 0 && Number(progress.due || 0) <= Date.now();
  }
  function startedCount(level) {
    var count = 0;
    WORDS.forEach(function (word) {
      if (level && word.lv !== level) return;
      var p = state.words[word.id];
      if (p && p.seen > 0) count++;
    });
    return count;
  }
  function masteredCount() {
    return Object.keys(state.words).filter(function (id) {
      return WORD_BY_ID[id] && state.words[id] && state.words[id].box >= 5;
    }).length;
  }
  function todayCount() { return Object.keys(state.today.wordIds).filter(function (id) { return !!WORD_BY_ID[id]; }).length; }
  function getLevel(xp) {
    return Math.floor((typeof xp === 'number' ? xp : state.profile.xp) / XP_PER_LEVEL) + 1;
  }
  function levelTitle(level) {
    return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] || '词汇传说';
  }
  function levelProgress() {
    return state.profile.xp % XP_PER_LEVEL;
  }
  function getStreak() {
    var activity = state.activity || {};
    var d = startOfNoon(new Date());
    if (!activity[dateKey(d)] || !activity[dateKey(d)].count) {
      d = addDays(d, -1);
    }
    var streak = 0;
    for (var i = 0; i < 4000; i++) {
      var key = dateKey(d);
      if (!activity[key] || !activity[key].count) break;
      streak++;
      d = addDays(d, -1);
    }
    return streak;
  }
  function updateBestStreak() {
    var streak = getStreak();
    if (streak > (state.profile.bestStreak || 0)) state.profile.bestStreak = streak;
  }
  function wordStatus(word) {
    var p = state.words[word.id];
    if (!p || !p.seen) return { key: 'new', label: '未学习' };
    if (isDue(p)) return { key: 'due', label: '待复习' };
    if (p.box >= 5) return { key: 'mastered', label: '已掌握' };
    return { key: 'learning', label: '学习中' };
  }
  function markWordToday(id) {
    ensureToday();
    if (state.today.wordIds[id]) return;
    state.today.wordIds[id] = true;
    var key = todayKey();
    if (!state.activity[key]) state.activity[key] = { count: 0, xp: 0 };
    state.activity[key].count = todayCount();
    updateBestStreak();
    saveState();
  }
  function gainXP(amount) {
    ensureToday();
    var value = Math.max(0, Math.round(amount || 0));
    if (!value) return 0;
    var before = getLevel();
    state.profile.xp += value;
    state.today.xp += value;
    var key = todayKey();
    if (!state.activity[key]) state.activity[key] = { count: 0, xp: 0 };
    state.activity[key].xp += value;
    var after = getLevel();
    saveState();
    if (after > before) {
      window.setTimeout(function () {
        toast('升级到 Lv.' + after + ' · ' + levelTitle(after), { icon: '⚡', type: 'badge', duration: 3600 });
        Sound.levelUp();
        haptic([14, 40, 14, 40, 30]);
        celebrate(80);
        renderTop();
        renderHome();
      }, 260);
    }
    return value;
  }

  function checkinStatus() {
    var today = todayKey();
    var last = state.profile.checkin.lastDate || '';
    var yesterday = dateKey(addDays(new Date(), -1));
    var can = last !== today;
    var nextStreak = can ? (last === yesterday ? (state.profile.checkin.streak || 0) + 1 : 1) : (state.profile.checkin.streak || 0);
    var reward = 20 + Math.min(Math.max(nextStreak - 1, 0), 5) * 2;
    var shownStreak = (last === today || last === yesterday) ? (state.profile.checkin.streak || 0) : 0;
    return { can: can, nextStreak: nextStreak, reward: reward, shownStreak: shownStreak, last: last };
  }

  function updateTopAvatar() {
    var holder = $('#topAvatar');
    if (!holder) return;
    var avatar = equippedAvatar();
    if (holder.getAttribute('data-avatar') !== avatar.id) {
      holder.innerHTML = renderAvatarSVG(avatar, true);
      holder.setAttribute('data-avatar', avatar.id);
    }
  }

  function updateWalletUI() {
    var coins = state.profile.coins || 0;
    var formatted = coins.toLocaleString('en-US');
    ['#coinCount', '#homeCoins', '#shopCoins'].forEach(function (selector) {
      var node = $(selector);
      if (node) node.textContent = formatted;
    });
    var coinChip = $('#coinChip');
    if (coinChip) coinChip.setAttribute('aria-label', '金币余额 ' + coins + '，打开头像商店');
    var avatarBtn = $('#topAvatarBtn');
    if (avatarBtn) avatarBtn.setAttribute('aria-label', '头像商店，当前佩戴 ' + equippedAvatar().name);
    var todayCoins = $('#todayCoinsEarned');
    if (todayCoins) todayCoins.textContent = '今日 +' + (state.today.coins || 0) + ' 金币';
    updateTopAvatar();
    var preview = $('#shopEquippedPreview');
    if (preview) {
      var avatar = equippedAvatar();
      if (preview.getAttribute('data-avatar') !== avatar.id) {
        preview.innerHTML = renderAvatarSVG(avatar, true);
        preview.setAttribute('data-avatar', avatar.id);
      }
      var name = $('#shopEquippedName');
      if (name) name.textContent = avatar.name;
    }
  }

  function renderCheckinUI() {
    var s = checkinStatus();
    var labels = [$('#checkinLabel'), $('#shopCheckinLabel')];
    var buttons = [$('#checkinBtn'), $('#shopCheckinBtn')];
    labels.forEach(function (label) {
      if (label) label.textContent = s.can ? '打卡 +' + s.reward : '今日已打卡';
    });
    buttons.forEach(function (button) {
      if (!button) return;
      button.disabled = !s.can;
      button.classList.toggle('is-checkin-done', !s.can);
    });
    var coinChip = $('#coinChip');
    if (coinChip) coinChip.classList.toggle('has-checkin', s.can);
    var shopCheckinBtn = $('#shopCheckinBtn');
    if (shopCheckinBtn) shopCheckinBtn.hidden = !s.can;
    var streak = $('#checkinStreak');
    if (streak) streak.textContent = '连续 ' + s.shownStreak + ' 天';
    var hint;
    if (!s.can) {
      hint = '今天已打卡 · 连续 ' + s.shownStreak + ' 天 · 明天再来。';
    } else if (s.last === dateKey(addDays(new Date(), -1))) {
      hint = '连续 ' + s.shownStreak + ' 天，今天可领 +' + s.reward + ' 金币。';
    } else if (s.shownStreak > 0) {
      hint = '中断 1 天了，今天重新开始，可领 +20 金币。';
    } else {
      hint = '每天来打个卡，金币和连续奖励一起拿。';
    }
    var homeHint = $('#checkinHint');
    if (homeHint) homeHint.textContent = hint;
    var shopTitle = $('#shopCheckinTitle');
    if (shopTitle) shopTitle.textContent = s.can ? '每日打卡' : '今日已打卡';
    var shopHint = $('#shopCheckinHint');
    if (shopHint) shopHint.textContent = s.can ? hint : '今天已打卡 · 连续 ' + s.shownStreak + ' 天，明天继续。';
  }

  function awardWord(id, value, origin) {
    ensureToday();
    var rewards = state.today.wordRewards;
    var previous = rewards[id] || 0;
    if (value <= previous) return 0;
    rewards[id] = value;
    return addCoins(value - previous, 'study', origin);
  }

  function addCoins(amount, source, origin) {
    var value = Math.max(0, Math.round(amount || 0));
    if (!value) return 0;
    ensureToday();
    state.profile.coins = (state.profile.coins || 0) + value;
    state.profile.totalCoinsEarned = (state.profile.totalCoinsEarned || 0) + value;
    state.today.coins = (state.today.coins || 0) + value;
    state.today.income[source] = (state.today.income[source] || 0) + value;
    saveState();
    updateWalletUI();
    if (origin) showCoinFloat(value, origin);
    return value;
  }

  function doCheckin(origin) {
    var s = checkinStatus();
    if (!s.can) {
      toast('今天已经打过卡了，明天再来。', { icon: '✓', duration: 1800 });
      return;
    }
    state.profile.checkin = { lastDate: todayKey(), streak: s.nextStreak };
    saveState();
    addCoins(s.reward, 'checkin', origin);
    checkBadges();
    renderCheckinUI();
    if (runtime.view === 'shop') renderShop();
    haptic([12, 30, 12, 30, 20]);
    Sound.goal();
    celebrate(44);
    toast('打卡成功 · 连续 ' + s.nextStreak + ' 天 +' + s.reward + ' 金币', { icon: '🪙', type: 'badge', duration: 3000 });
  }

  function speak(word, button) {
    if (!('speechSynthesis' in window)) {
      toast('当前浏览器不支持语音朗读', { icon: '🔇' });
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-US';
      utterance.rate = 0.82;
      utterance.pitch = 1.02;
      var voices = window.speechSynthesis.getVoices();
      var preferred = voices.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0];
      if (!preferred) preferred = voices.filter(function (v) { return /^en/i.test(v.lang); })[0];
      if (preferred) utterance.voice = preferred;
      if (button) {
        button.classList.add('is-playing');
        utterance.onend = function () { button.classList.remove('is-playing'); };
        utterance.onerror = function () { button.classList.remove('is-playing'); };
      }
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      if (button) button.classList.remove('is-playing');
    }
  }

  // ─────────────────────────────────────────────────────
  // Sound + haptics
  // ─────────────────────────────────────────────────────
  var Sound = {
    ctx: null,
    ensure: function () {
      if (!state.profile.sound) return null;
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!this.ctx) this.ctx = new Ctx();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return this.ctx;
      } catch (err) { return null; }
    },
    tone: function (freq, duration, type, delay, volume) {
      var ctx = this.ensure();
      if (!ctx) return;
      try {
        var oscillator = ctx.createOscillator();
        var gain = ctx.createGain();
        var start = ctx.currentTime + (delay || 0);
        oscillator.type = type || 'sine';
        oscillator.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(volume || 0.035, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.02);
      } catch (err) { /* noop */ }
    },
    reveal: function () { this.tone(420, 0.09, 'sine', 0, 0.025); },
    correct: function () {
      this.tone(659.25, 0.11, 'sine', 0, 0.035);
      this.tone(880, 0.16, 'sine', 0.075, 0.03);
    },
    wrong: function () {
      this.tone(240, 0.12, 'triangle', 0, 0.028);
      this.tone(180, 0.17, 'triangle', 0.1, 0.024);
    },
    xp: function () {
      this.tone(1046.5, 0.06, 'sine', 0, 0.02);
      this.tone(1318.5, 0.09, 'sine', 0.045, 0.018);
    },
    goal: function () {
      var self = this;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (note, index) {
        self.tone(note, 0.22, 'sine', index * 0.1, 0.036);
      });
    },
    levelUp: function () {
      var self = this;
      [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (note, index) {
        self.tone(note, 0.25, 'sine', index * 0.085, 0.032);
      });
    }
  };
  function haptic(pattern) {
    if (!state.profile.haptic) return;
    try {
      if (navigator.vibrate) navigator.vibrate(pattern || 8);
    } catch (err) { /* noop */ }
  }

  // ─────────────────────────────────────────────────────
  // Toasts, XP float, confetti
  // ─────────────────────────────────────────────────────
  function toast(message, options) {
    if (runtime.summary) return;
    var opts = options || {};
    var stack = $('#toastStack');
    if (!stack) return;
    var item = document.createElement('div');
    item.className = 'toast' + (opts.type ? ' toast-' + opts.type : '');
    var icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.textContent = opts.icon || '✨';
    var copy = document.createElement('span');
    copy.textContent = message;
    item.appendChild(icon);
    item.appendChild(copy);
    stack.appendChild(item);
    while (stack.children.length > 2) stack.removeChild(stack.firstElementChild);
    window.setTimeout(function () {
      item.classList.add('is-leaving');
      window.setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, 280);
    }, opts.duration || 2600);
  }
  function showXpFloat(amount, element) {
    if (!amount) return;
    var node = document.createElement('div');
    node.className = 'xp-float';
    node.textContent = '+' + amount + ' XP';
    var x = window.innerWidth / 2;
    var y = window.innerHeight * 0.45;
    if (element && element.getBoundingClientRect) {
      var rect = element.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 3;
    }
    node.style.left = x + 'px';
    node.style.top = y + 'px';
    document.body.appendChild(node);
    window.setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 900);
  }
  function showCoinFloat(amount, element) {
    if (!amount) return;
    var node = document.createElement('div');
    node.className = 'coin-float';
    node.textContent = '+' + amount + ' 金币';
    var x = window.innerWidth / 2;
    var y = window.innerHeight * 0.48;
    if (element && element.getBoundingClientRect) {
      var rect = element.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 3 + 27;
    }
    node.style.left = x + 'px';
    node.style.top = y + 'px';
    document.body.appendChild(node);
    window.setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 950);
  }

  var confettiParticles = [];
  var confettiRaf = null;
  var confettiCanvas = null;
  var confettiCtx = null;
  function setupConfetti() {
    confettiCanvas = $('#confettiCanvas');
    if (!confettiCanvas) return;
    confettiCtx = confettiCanvas.getContext('2d');
    resizeConfetti();
  }
  function resizeConfetti() {
    if (!confettiCanvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    if (confettiCtx) confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function confettiBurst(x, y, count) {
    if (REDUCED_MOTION || performanceEnabled() || !confettiCtx) return;
    var colors = ['#ff6f59', '#ffc857', '#46d5a4', '#7c6cf6', '#5b9cf8', '#fff6e8'];
    for (var i = 0; i < count; i++) {
      confettiParticles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 9 - 2,
        g: 0.2 + Math.random() * 0.12,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.25,
        life: 70 + Math.random() * 45,
        age: 0,
        shape: Math.random() > 0.45 ? 'rect' : 'circle'
      });
    }
    runConfetti();
  }
  function runConfetti() {
    if (confettiRaf) return;
    var step = function () {
      if (!confettiCtx) { confettiRaf = null; return; }
      confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      confettiParticles = confettiParticles.filter(function (p) { return p.age < p.life; });
      confettiParticles.forEach(function (p) {
        p.age++;
        p.vy += p.g;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        var alpha = Math.max(0, 1 - p.age / p.life);
        confettiCtx.save();
        confettiCtx.globalAlpha = alpha;
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate(p.rot);
        confettiCtx.fillStyle = p.color;
        if (p.shape === 'rect') {
          confettiCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          confettiCtx.beginPath();
          confettiCtx.arc(0, 0, p.size / 2.7, 0, Math.PI * 2);
          confettiCtx.fill();
        }
        confettiCtx.restore();
      });
      if (confettiParticles.length) {
        confettiRaf = window.requestAnimationFrame(step);
      } else {
        confettiRaf = null;
        confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
    confettiRaf = window.requestAnimationFrame(step);
  }
  function celebrate(strength) {
    if (REDUCED_MOTION || performanceEnabled()) return;
    var count = strength || 54;
    confettiBurst(window.innerWidth * 0.22, window.innerHeight * 0.34, Math.round(count * 0.55));
    confettiBurst(window.innerWidth * 0.78, window.innerHeight * 0.3, Math.round(count * 0.55));
    window.setTimeout(function () {
      confettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.58, Math.round(count * 0.4));
    }, 160);
  }



  // ─────────────────────────────────────────────────────
  // Quests + badges
  // ─────────────────────────────────────────────────────
  var QUEST_COINS = { goal: 20, quiz: 10, combo: 5 };
  function getQuestDefs() {
    return [
      { id: 'goal', title: '完成今日目标', desc: '学习 ' + state.profile.goal + ' 个单词', target: state.profile.goal, value: todayCount(), reward: 30 },
      { id: 'quiz', title: '完成一次挑战', desc: '词义闯关或拼写挑战均可', target: 1, value: (state.today.quizDone || 0) + (state.today.spellDone || 0), reward: 20 },
      { id: 'combo', title: '达成 5 连击', desc: '连续答对或认出 5 个词', target: 5, value: state.today.bestCombo || 0, reward: 15 }
    ];
  }
  function checkQuests() {
    ensureToday();
    state.today.goalHit = todayCount() >= state.profile.goal;
    var claimed = [];
    getQuestDefs().forEach(function (quest) {
      if (state.today.quests[quest.id]) return;
      if (quest.value < quest.target) return;
      state.today.quests[quest.id] = true;
      gainXP(quest.reward);
      var coinReward = QUEST_COINS[quest.id];
      addCoins(coinReward, 'quest');
      claimed.push(quest);
      if (quest.id === 'goal') {
        celebrate(110);
        Sound.goal();
        haptic([18, 50, 18, 50, 30]);
        toast('今日目标达成！ +' + quest.reward + ' XP · +' + coinReward + ' 金币', { icon: '🎯', type: 'badge', duration: 3400 });
      } else {
        Sound.xp();
        haptic([10, 30, 10]);
        toast('任务完成：' + quest.title + ' +' + quest.reward + ' XP · +' + coinReward + ' 金币', { icon: '✦', type: 'xp', duration: 2800 });
      }
    });
    if (claimed.length) {
      saveState();
      checkBadges();
      renderHome();
    }
    return claimed;
  }
  function checkBadges(migration) {
    var metrics = badgeMetrics();
    var unlocked = [];
    var total = 0;
    BADGES.forEach(function (badge) {
      if (state.paidBadges[badge.id]) return;
      if (!state.badges[badge.id] && !(metrics[badge.metric] >= badge.target)) return;
      if (!state.badges[badge.id]) state.badges[badge.id] = Date.now();
      state.paidBadges[badge.id] = badge.reward;
      total += badge.reward;
      unlocked.push(badge);
    });
    if (total) {
      addCoins(total, 'badge');
      var title = migration ? '历史成就补发' : unlocked.length === 1 ? '解锁「' + unlocked[0].name + '」' : '解锁 ' + unlocked.length + ' 枚徽章';
      toast(title + ' · +' + total + ' 金币', { icon: unlocked[0].emoji, type: 'badge', duration: 3400 });
      if (!migration) {
        Sound.goal();
        celebrate(36);
        haptic([12, 30, 12, 30, 18]);
      }
    }
    return unlocked;
  }

  // ─────────────────────────────────────────────────────
  // Navigation
  // ─────────────────────────────────────────────────────
  function renderTop() {
    var level = getLevel();
    var streak = getStreak();
    $('#streakCount').textContent = streak;
    $('#levelDot').textContent = 'Lv.' + level;
    $('#levelName').textContent = levelTitle(level);
    $('#levelChip').setAttribute('aria-label', '等级 ' + level + '，' + levelTitle(level) + '，查看成就');
    var todayXp = state.today.xp || 0;
    $('#floatXp').innerHTML = '<b>+' + todayXp + '</b> XP';
    $('#floatStreak').textContent = streak;
    updateWalletUI();
  }

  function navigate(name, updateHash) {
    var valid = ['home', 'library', 'shop', 'achievements'];
    if (valid.indexOf(name) < 0) name = 'home';
    runtime.view = name;
    $$('.view').forEach(function (view) { view.hidden = true; });
    var view = $('#view-' + name);
    if (view) view.hidden = false;
    $$('.tab-item').forEach(function (tab) {
      var active = tab.getAttribute('data-nav') === name;
      tab.classList.toggle('is-active', active);
      if (active) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    if (name === 'home') renderHome();
    if (name === 'library') { runtime.libraryLimit = 60; renderLibrary(); }
    if (name === 'shop') renderShop();
    if (name === 'achievements') renderAchievements();
    if (updateHash !== false) {
      try {
        history.pushState({ view: name }, '', '#' + name);
      } catch (err) {
        location.hash = name;
      }
    }
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }

  function applyRoute() {
    var hash = (location.hash || '').replace('#', '');
    var target = ['home', 'library', 'shop', 'achievements'].indexOf(hash) >= 0 ? hash : 'home';
    navigate(target, false);
  }

  var pomodoroInterval = null;
  function ensurePomodoro() {
    if (!state.pomodoro) state.pomodoro = createPomodoro();
    if (state.pomodoro.date !== todayKey()) {
      state.pomodoro.date = todayKey();
      state.pomodoro.todayCount = 0;
      saveState();
    }
  }

  function pomodoroSeconds() {
    var pomodoro = state.pomodoro;
    if (!pomodoro.running) return pomodoro.remaining;
    return Math.max(0, Math.ceil((pomodoro.endAt - Date.now()) / 1000));
  }

  function formatPomodoroTime(seconds) {
    var value = Math.max(0, Math.round(seconds));
    return pad2(Math.floor(value / 60)) + ':' + pad2(value % 60);
  }

  function renderPomodoro() {
    ensurePomodoro();
    var card = $('#pomodoroCard');
    if (!card) return;
    var pomodoro = state.pomodoro;
    var mode = POMODORO_MODES[pomodoro.mode] || POMODORO_MODES.focus;
    var seconds = pomodoroSeconds();
    var progress = Math.max(0, Math.min(1, 1 - seconds / mode.seconds));
    card.classList.toggle('is-running', pomodoro.running);
    card.classList.toggle('is-break', pomodoro.mode !== 'focus');
    card.classList.toggle('is-long', pomodoro.mode === 'long');
    $('#pomodoroRing').style.setProperty('--pomodoro-angle', (progress * 360).toFixed(1) + 'deg');
    $('#pomodoroTime').textContent = formatPomodoroTime(seconds);
    $('#pomodoroModeLabel').textContent = mode.label;
    $('#pomodoroHint').textContent = mode.hint;
    $('#pomodoroStatus').textContent = pomodoro.running ? '进行中' : seconds === mode.seconds ? '准备开始' : '已暂停';
    $('#pomodoroToggle').textContent = pomodoro.running ? '暂停' : pomodoro.mode === 'focus' ? '开始专注' : '开始休息';
    $('#pomodoroRounds').textContent = '今日完成 ' + pomodoro.todayCount + ' 个番茄';
    $$('[data-pomodoro-mode]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-pomodoro-mode') === pomodoro.mode));
    });
  }

  function stopPomodoroClock() {
    if (pomodoroInterval) window.clearInterval(pomodoroInterval);
    pomodoroInterval = null;
  }

  function startPomodoroClock() {
    stopPomodoroClock();
    pomodoroInterval = window.setInterval(function () {
      if (!state.pomodoro.running) return;
      if (pomodoroSeconds() <= 0) finishPomodoro();
      else renderPomodoro();
    }, 500);
  }

  function togglePomodoro() {
    ensurePomodoro();
    var pomodoro = state.pomodoro;
    if (pomodoro.running) {
      var remaining = pomodoroSeconds();
      if (remaining <= 0) {
        finishPomodoro();
        return;
      }
      pomodoro.remaining = remaining;
      pomodoro.running = false;
      pomodoro.endAt = 0;
      stopPomodoroClock();
    } else {
      if (!pomodoro.remaining) pomodoro.remaining = POMODORO_MODES[pomodoro.mode].seconds;
      pomodoro.running = true;
      pomodoro.endAt = Date.now() + pomodoro.remaining * 1000;
      startPomodoroClock();
    }
    saveState();
    renderPomodoro();
  }

  function setPomodoroMode(mode) {
    if (!POMODORO_MODES[mode]) return;
    ensurePomodoro();
    stopPomodoroClock();
    state.pomodoro.mode = mode;
    state.pomodoro.remaining = POMODORO_MODES[mode].seconds;
    state.pomodoro.running = false;
    state.pomodoro.endAt = 0;
    saveState();
    renderPomodoro();
  }

  function resetPomodoro() {
    stopPomodoroClock();
    state.pomodoro.running = false;
    state.pomodoro.endAt = 0;
    state.pomodoro.remaining = POMODORO_MODES[state.pomodoro.mode].seconds;
    saveState();
    renderPomodoro();
  }

  function finishPomodoro(restored) {
    ensurePomodoro();
    var pomodoro = state.pomodoro;
    var finishedMode = pomodoro.mode;
    stopPomodoroClock();
    pomodoro.running = false;
    pomodoro.endAt = 0;
    var nextMode = 'focus';
    if (finishedMode === 'focus') {
      pomodoro.todayCount++;
      pomodoro.totalCount++;
      nextMode = pomodoro.todayCount % 4 === 0 ? 'long' : 'short';
    }
    pomodoro.mode = nextMode;
    pomodoro.remaining = POMODORO_MODES[nextMode].seconds;
    saveState();
    renderPomodoro();
    if (!restored) {
      if (finishedMode === 'focus') {
        toast('专注完成 · 今天第 ' + pomodoro.todayCount + ' 个番茄，准备' + POMODORO_MODES[nextMode].label, { icon: '🍅', type: 'badge', duration: 4200 });
        celebrate(30);
      } else {
        toast(POMODORO_MODES[finishedMode].label + '结束，准备下一轮专注。', { icon: '⏱️', duration: 3600 });
      }
      Sound.goal();
      haptic([16, 40, 16, 40, 24]);
    }
  }

  function initializePomodoro() {
    ensurePomodoro();
    if (state.pomodoro.running && state.pomodoro.endAt <= Date.now()) finishPomodoro(true);
    else if (state.pomodoro.running) startPomodoroClock();
    renderPomodoro();
  }

  // ─────────────────────────────────────────────────────
  // Home
  // ─────────────────────────────────────────────────────
  function renderHome() {
    ensureToday();
    var level = state.profile.level;
    var goal = state.profile.goal;
    var count = todayCount();
    var remaining = Math.max(0, goal - count);
    state.today.goalHit = remaining === 0;
    var pool = studyPool(level);
    var due = pool.due.length;
    var target = learnSize(remaining, due);
    var reviews = Math.min(due, target);
    var fresh = Math.min(pool.fresh.length, target - reviews);
    var streak = getStreak();
    var lvl = getLevel();
    var mastered = masteredCount();
    var pct = Math.min(100, Math.round(count / goal * 100));

    $('#heroGreeting').textContent = greeting() + '，今日学习';
    $('#heroDate').textContent = formatHeroDate();
    $('#heroProgressCount').textContent = Math.min(count, goal);
    $('#heroGoal').textContent = goal;
    var circumference = 464.96;
    $('#heroOrbit').style.strokeDashoffset = String(circumference * (1 - Math.min(1, count / goal)));
    $('#todayStatus').textContent = state.today.goalHit ? '已达成' : '进行中';
    $('#todayStatus').classList.toggle('is-done', !!state.today.goalHit);
    $('#todayXp').textContent = state.today.xp || 0;
    $('#todayWords').textContent = count;
    $('#todayCombo').textContent = state.today.bestCombo || 0;
    $('#goalDone').textContent = Math.min(count, goal);
    $('#goalTotal').textContent = goal;
    $('#todayProgressBar').style.width = pct + '%';
    $('#goalHint').textContent = remaining > 0
      ? '还差 ' + remaining + ' 个词达成目标'
      : (state.today.goalHit ? '目标已达成，额外练习也计入 XP' : '目标已完成');
    $('#todayTip').textContent = remaining > 0
      ? (count === 0 ? '先学 ' + goal + ' 个词，给今天开个好头。' : '已经学了 ' + count + ' 个词，保持这个节奏。')
      : '今天的单词已经有着落，明天继续。';

    $('#totalXp').textContent = state.profile.xp;
    $('#xpToNext').textContent = '再得 ' + (XP_PER_LEVEL - levelProgress()) + ' XP 升级';
    $('#masteredCount').textContent = mastered;
    $('#masteredTotal').textContent = '/' + TOTAL.toLocaleString('en-US');
    $('#masteredNote').textContent = '已点亮 ' + (mastered / TOTAL * 100).toFixed(1) + '% 词库';
    $('#dueCount').textContent = due;
    $('#dueNote').textContent = 'CET-' + level + (due ? ' · 已到期' : pool.nextDue ? ' · ' + relativeDue(pool.nextDue) : ' · 暂无到期词');
    $('#streakBig').textContent = streak;
    $('#floatStreak').textContent = streak;

    $('#learnModeMeta').textContent = '本组复习 ' + (target - fresh) + ' · 新词 ' + fresh;
    $('#quizModeMeta').textContent = due ? '10 题 · 含 ' + Math.min(due, QUIZ_LENGTH) + ' 个到期词' : '10 题 · 已学词优先';
    $('#spellModeMeta').textContent = due ? '8 词 · 含 ' + Math.min(due, SPELL_LENGTH) + ' 个到期词' : '8 个词 · 已学词优先';

    var startLabel = '开始今日学习';
    if (state.today.goalHit) startLabel = due ? '复习到期词 · ' + reviews + ' 词' : fresh ? '加练新词 · ' + fresh + ' 词' : '巩固已学词';
    else if (count > 0) startLabel = '继续学习 · 还差 ' + remaining + ' 词';
    $('#startLearningLabel').textContent = startLabel;
    var estimate = Math.max(1, Math.ceil(target * 0.45));
    $('#estimatedTime').textContent = '约 ' + estimate + ' 分钟';

    $$('.level-option').forEach(function (button) {
      button.classList.toggle('is-active', Number(button.getAttribute('data-level')) === level);
    });
    $('#heroScope').textContent = level === 4 ? '四级大纲词' : '六级大纲词';

    renderTop();
    renderCheckinUI();
    renderQuestList();
    renderWeekStrip();
    renderPreviewBadges();
    renderPomodoro();
  }

  function renderQuestList() {
    var defs = getQuestDefs();
    var done = 0;
    var html = defs.map(function (quest, index) {
      var complete = quest.value >= quest.target;
      if (complete) done++;
      var pct = Math.min(100, Math.round(quest.value / quest.target * 100));
      return '<div class="quest-item' + (complete ? ' is-done' : '') + '">' +
        '<span class="quest-check">' + (complete ? ICON('check') : (index + 1)) + '</span>' +
        '<div class="quest-copy"><b>' + quest.title + '</b><small>' + quest.desc + '</small>' +
        '<div class="quest-progress"><div class="progress-track"><span style="width:' + pct + '%"></span></div><span>' + Math.min(quest.value, quest.target) + '/' + quest.target + '</span></div></div>' +
        '<span class="quest-reward">' + (state.today.quests[quest.id] ? '已领取' : '+' + quest.reward + ' XP<br>+' + QUEST_COINS[quest.id] + ' 金币') + '</span></div>';
    }).join('');
    $('#questList').innerHTML = html;
    $('#questDoneTag').textContent = done + '/' + defs.length;
  }

  function renderWeekStrip() {
    var activity = state.activity || {};
    var today = startOfNoon(new Date());
    var todayDone = !!(activity[dateKey(today)] && activity[dateKey(today)].count);
    var html = '';
    for (var i = 6; i >= 0; i--) {
      var d = addDays(today, -i);
      var key = dateKey(d);
      var active = !!(activity[key] && activity[key].count);
      var isToday = i === 0;
      html += '<div class="week-day' + (active ? ' is-active' : '') + (isToday ? ' is-today' : '') + '">' +
        '<span>' + WEEK_CHARS[d.getDay()] + '</span>' +
        '<span class="week-dot" title="' + (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + (active ? activity[key].count + ' 次学习' : '还没有学习') + '">' +
        (active ? ICON('flame') : d.getDate()) + '</span></div>';
    }
    $('#weekStrip').innerHTML = html;
    var streak = getStreak();
    var message = '今天学一个词，火苗就亮起来。';
    if (streak >= 30) message = '连续 ' + streak + ' 天，这已经是很难被夺走的习惯了。';
    else if (streak >= 7) message = '连续 ' + streak + ' 天，火苗正旺，明天也来添一把。';
    else if (streak > 0 && todayDone) message = '连续 ' + streak + ' 天了，明天也来续上火苗。';
    else if (streak > 0) message = '昨天燃过火苗，今天再添一把就续上了。';
    else if (startedCount() > 0) message = '重新开始也算数，今天学一个词吧。';
    $('#streakMessage').textContent = message;
  }

  function renderPreviewBadges() {
    var earned = BADGES.filter(function (badge) { return !!state.badges[badge.id]; })
      .sort(function (a, b) { return (state.badges[b.id] || 0) - (state.badges[a.id] || 0); });
    var locked = BADGES.filter(function (badge) { return !state.badges[badge.id]; });
    var ordered = earned.concat(locked).slice(0, 4);
    if (!ordered.length) {
      $('#previewBadges').innerHTML = '<span class="preview-empty">第一枚徽章等你点亮</span>';
      return;
    }
    $('#previewBadges').innerHTML = ordered.map(function (badge) {
      var isEarned = !!state.badges[badge.id];
      return '<span class="preview-badge' + (isEarned ? ' is-earned' : '') + '" title="' + badge.name + '">' + badge.emoji + '</span>';
    }).join('');
  }

  // ─────────────────────────────────────────────────────
  // Library
  // ─────────────────────────────────────────────────────
  function renderLibrary() {
    var filter = runtime.gridFilter;
    var query = runtime.query.trim().toLowerCase();
    var list = WORDS.filter(function (word) {
      if (filter === '4' && word.lv !== 4) return false;
      if (filter === '6' && word.lv !== 6) return false;
      if (filter === 'due' && !isDue(state.words[word.id])) return false;
      if (filter === 'mastered' && (!state.words[word.id] || state.words[word.id].box < 5)) return false;
      if (!query) return true;
      return word.w.toLowerCase().indexOf(query) >= 0 ||
        word.m.toLowerCase().indexOf(query) >= 0 ||
        (word.coll || '').toLowerCase().indexOf(query) >= 0 ||
        (word.pos || '').toLowerCase().indexOf(query) >= 0;
    });

    $('#libraryTotal').textContent = TOTAL.toLocaleString('en-US');
    $('#libraryLearned').textContent = startedCount();
    $('#clearSearch').hidden = !runtime.query;
    $('#libraryEmpty').hidden = list.length > 0;
    $('#wordList').hidden = list.length === 0;

    $$('.filter-chip').forEach(function (chip) {
      var active = chip.getAttribute('data-filter') === filter;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (!list.length) {
      $('#wordList').innerHTML = '';
      $('#libraryMoreWrap').hidden = true;
      $('#libraryResultText').textContent = '0 个单词' + (query ? ' · 搜索 “' + runtime.query.trim() + '”' : '');
      return;
    }

    var limit = Math.min(runtime.libraryLimit, list.length);
    var shown = list.slice(0, limit);
    $('#libraryResultText').textContent = (limit < list.length ? '显示 ' + limit + ' / ' + list.length : list.length + ' 个单词') + (query ? ' · 搜索 “' + runtime.query.trim() + '”' : '');
    $('#wordList').innerHTML = shown.map(function (word) {
      var status = wordStatus(word);
      var levelClass = word.lv === 6 ? ' is-six' : '';
      var statusClass = status.key === 'learning' ? ' is-learning' : status.key === 'mastered' ? ' is-mastered' : status.key === 'due' ? ' is-due' : '';
      return '<div class="word-row" data-word-id="' + word.id + '" data-status="' + status.key + '" role="button" tabindex="0" aria-label="查看 ' + word.w + ' 的单词详情">' +
        '<span class="word-row-level' + levelClass + '">CET-' + word.lv + '</span>' +
        '<div class="word-row-main"><div class="word-row-word"><b>' + word.w + '</b><span>' + (word.p || '点击朗读') + '</span></div>' +
        '<div class="word-row-meaning">' + (word.pos ? word.pos + ' ' : '') + word.m + '</div></div>' +
        '<span class="word-row-status' + statusClass + '"><i class="status-dot"></i>' + status.label + '</span>' +
        '<button class="row-sound" type="button" data-sound="' + word.id + '" aria-label="朗读 ' + word.w + '">' + ICON('volume') + '</button>' +
        '</div>';
    }).join('');
    $('#libraryMoreWrap').hidden = list.length <= limit;
    $('#libraryMoreCount').textContent = '已显示 ' + limit + ' / ' + list.length + ' 个单词';
  }


  // ─────────────────────────────────────────────────────
  // Avatar shop
  // ─────────────────────────────────────────────────────
  function renderShop() {
    ensureToday();
    var today = state.today;
    var income = today.income;
    $('#ledgerTotal').textContent = '收入 +' + today.coins + '　支出 ' + today.spent;
    var rows = [['学习', income.study], ['打卡', income.checkin], ['任务', income.quest], ['成就', income.badge]];
    if (income.dev) rows.push(['开发', income.dev]);
    if (income.legacy) rows.push(['更新前收入', income.legacy]);
    $('#ledgerRows').innerHTML = rows.map(function (row) {
      return '<span>' + row[0] + ' <b>+' + row[1] + '</b></span>';
    }).join('');
    var owned = state.profile.ownedAvatars || ['quan01'];
    var current = equippedAvatar();
    $('#shopCoins').textContent = (state.profile.coins || 0).toLocaleString('en-US');
    $('#shopOwnedCount').textContent = '已拥有 ' + owned.length + ' / ' + AVATARS.length;
    var equippedName = $('#shopEquippedName');
    if (equippedName) equippedName.textContent = current.name;
    renderCheckinUI();
    updateWalletUI();
    var group = $('#avatarGroup').value;
    var query = $('#avatarSearch').value.trim().toLowerCase();
    var matches = AVATARS.filter(function (av) {
      var included = group === 'owned' ? owned.includes(av.id) : !group || group === (av.group || 'quan');
      return included && av.name.toLowerCase().includes(query);
    });
    $('#avatarMore').hidden = matches.length <= shopLimit;
    $('#avatarMore').textContent = '加载更多（' + Math.min(shopLimit, matches.length) + ' / ' + matches.length + '）';
    $('#avatarEmpty').hidden = matches.length > 0;
    $('#avatarGrid').innerHTML = matches.slice(0, shopLimit).map(function (avatar) {
      var isOwned = owned.indexOf(avatar.id) >= 0;
      var isEquipped = current.id === avatar.id;
      var stars = '';
      for (var i = 0; i < avatar.rarity; i++) stars += '★';
      var action;
      if (isEquipped) {
        action = '<button class="avatar-action is-equipped" type="button" disabled>' + ICON('check') + ' 使用中</button>';
      } else if (isOwned) {
        action = '<button class="avatar-action is-owned" type="button" data-avatar-action="' + avatar.id + '">佩戴</button>';
      } else {
        action = '<button class="avatar-action is-buy' + ((state.profile.coins || 0) < avatar.price ? ' is-unaffordable' : '') + '" type="button" data-avatar-action="' + avatar.id + '" aria-label="购买 ' + avatar.name + '，' + avatar.price + ' 金币">' +
          ICON('coin') + ' <span>' + avatar.price + '</span></button>';
      }
      return '<article class="avatar-card' + (isOwned ? ' is-owned' : ' is-locked') + (isEquipped ? ' is-equipped' : '') + '">' +
        '<div class="avatar-art">' + renderAvatarSVG(avatar) +
        '<span class="avatar-rarity">' + stars + '</span>' +
        '<span class="avatar-role">' + avatar.role + '</span>' +
        (isEquipped ? '<span class="avatar-owned-tag">佩戴中</span>' : isOwned ? '<span class="avatar-owned-tag">已拥有</span>' : '') +
        '</div>' +
        '<div class="avatar-meta"><div class="avatar-name"><b>' + avatar.name + '</b><small>' + avatar.code + ' · 明日方舟</small></div>' +
        (isOwned ? '<span class="avatar-owned-label">' + (isEquipped ? '当前头像' : '已收藏') + '</span>' : '<span class="avatar-price-label">售价</span>') +
        '</div>' +
        action +
        '</article>';
    }).join('');
  }

  function handleAvatarAction(id, button) {
    ensureToday();
    var avatar = getAvatarById(id);
    if (avatar.id !== id) return;
    var owned = state.profile.ownedAvatars || [];
    if (owned.indexOf(id) >= 0) {
      state.profile.avatar = id;
      saveState();
      updateWalletUI();
      renderShop();
      Sound.correct();
      haptic(9);
      toast('已佩戴「' + avatar.name + '」', { icon: '✦', duration: 1700 });
      return;
    }
    if ((state.profile.coins || 0) < avatar.price) {
      var shortfall = avatar.price - (state.profile.coins || 0);
      haptic([12, 30, 12]);
      if (button) {
        button.classList.remove('shake');
        void button.offsetWidth;
        button.classList.add('shake');
        window.setTimeout(function () { button.classList.remove('shake'); }, 420);
      }
      toast('还差 ' + shortfall + ' 金币，先去做题或打卡吧。', { icon: '🪙', duration: 2200 });
      return;
    }
    state.profile.coins -= avatar.price;
    state.today.spent += avatar.price;
    state.profile.ownedAvatars.push(id);
    state.profile.avatar = id;
    checkBadges();
    saveState();
    updateWalletUI();
    renderShop();
    Sound.goal();
    haptic([14, 35, 14, 35, 24]);
    celebrate(58);
    toast('已解锁「' + avatar.name + '」并佩戴', { icon: '✦', type: 'badge', duration: 2600 });
  }


  // ─────────────────────────────────────────────────────
  // Achievements
  // ─────────────────────────────────────────────────────
  function renderAchievements() {
    var level = getLevel();
    var xpNow = levelProgress();
    var mastered = masteredCount();
    var streak = getStreak();
    var earnedCount = BADGES.filter(function (b) { return state.badges[b.id]; }).length;

    $('#bigLevel').textContent = 'Lv.' + level;
    $('#bigLevelName').textContent = levelTitle(level);
    $('#levelProgressBar').style.width = Math.round(xpNow / XP_PER_LEVEL * 100) + '%';
    $('#levelXpNow').textContent = xpNow;
    $('#levelXpNeed').textContent = XP_PER_LEVEL;
    $('#achXp').textContent = state.profile.xp;
    $('#achMastered').textContent = mastered;
    $('#achStreak').textContent = streak;
    $('#achReviews').textContent = state.profile.totalReviews || 0;
    $('#badgeCount').textContent = earnedCount + '/' + BADGES.length;

    var metrics = badgeMetrics();
    var visible = BADGES.filter(function (b) { return runtime.badgeGroup === '全部' || runtime.badgeGroup === b.group; });
    $$('[data-medals]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.medals === runtime.badgeGroup));
    });
    var next = visible.filter(function (b) { return !state.badges[b.id]; }).sort(function (a, b) {
      return metrics[b.metric] / b.target - metrics[a.metric] / a.target;
    })[0];
    $('#nextMedal').textContent = next ? '下一枚：' + next.name + ' · ' + next.desc + '（' + metrics[next.metric] + '/' + next.target + '）' : '已集齐 ' + visible.length + ' 枚徽章';
    $('#badgeGrid').innerHTML = visible.map(function (badge) {
      var isEarned = !!state.badges[badge.id];
      var value = Math.min(metrics[badge.metric], badge.target);
      var pct = Math.min(100, Math.round(value / badge.target * 100));
      return '<div class="badge-card' + (isEarned ? ' is-earned' : '') + '">' +
        '<span class="badge-emoji">' + badge.emoji + '</span>' +
        '<div class="badge-copy"><b>' + badge.name + '</b><small>' + badge.desc + '</small>' +
        (isEarned
          ? '<div class="badge-progress"><span>' + dateKey(new Date(state.badges[badge.id])) + '</span></div>'
          : '<div class="badge-progress"><div class="progress-track"><span style="width:' + pct + '%"></span></div><span>' + value + '/' + badge.target + '</span></div>') +
        '<span class="medal-reward">' + (isEarned ? '已领 ' : '+') + badge.reward + ' 金币</span></div></div>';
    }).join('');

    var activity = state.activity || {};
    var today = startOfNoon(new Date());
    var cells = '';
    var activeDays = 0;
    for (var i = 27; i >= 0; i--) {
      var d = addDays(today, -i);
      var key = dateKey(d);
      var count = activity[key] ? activity[key].count : 0;
      if (count > 0) activeDays++;
      var levelClass = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      cells += '<div class="heatmap-cell' + (i === 0 ? ' is-today' : '') + '" data-level="' + levelClass + '" title="' + (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + (count ? count + ' 次学习' : '没有学习') + '"></div>';
    }
    $('#heatmap').innerHTML = cells;
    $('#journeyActiveDays').textContent = activeDays;
    $('#journeyNote').textContent = activeDays === 0
      ? '坚持不需要轰轰烈烈，今天先留下第一个小方格。'
      : '最近 28 天有 ' + activeDays + ' 天留下足迹，每一次打开都算数。';
  }



  // ─────────────────────────────────────────────────────
  // Body lock
  // ─────────────────────────────────────────────────────
  function updateBodyLock() {
    var locked = !$('#learnScreen').hidden || !$('#quizScreen').hidden || !$('#spellScreen').hidden || !$('#summaryScreen').hidden || !$('#navCenter').hidden || !!runtime.activeSheet;
    document.body.classList.toggle('is-locked', locked);
  }

  // ─────────────────────────────────────────────────────
  // Learn session
  // ─────────────────────────────────────────────────────
  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }
  function studyPool(level) {
    var pool = { due: [], fresh: [], practice: [], nextDue: 0 };
    WORDS.forEach(function (word) {
      if (word.lv !== level) return;
      var p = state.words[word.id];
      if (!p || !p.seen) pool.fresh.push(word);
      else if (isDue(p)) pool.due.push(word);
      else {
        pool.practice.push(word);
        if (!pool.nextDue || p.due < pool.nextDue) pool.nextDue = p.due;
      }
    });
    return pool;
  }

  function learnSize(remaining, due) {
    return remaining > 0 ? Math.min(12, remaining) : Math.min(12, due || 5);
  }

  function selectWords(pool, target, challenge) {
    var chosen = pool.due.sort(function (a, b) {
      return state.words[a.id].due - state.words[b.id].due;
    }).slice(0, target);
    var groups = challenge ? [pool.practice, pool.fresh] : [pool.fresh, pool.practice];
    groups.forEach(function (group) {
      if (chosen.length >= target) return;
      var candidates = shuffle(group);
      if (group === pool.practice) {
        candidates.sort(function (a, b) {
          var x = state.words[a.id], y = state.words[b.id];
          return (x.last || 0) - (y.last || 0) || x.box - y.box;
        });
      }
      chosen = chosen.concat(candidates.slice(0, target - chosen.length));
    });
    return chosen;
  }

  function buildLearnQueue() {
    ensureToday();
    var level = state.profile.level;
    var remaining = Math.max(0, state.profile.goal - todayCount());
    var pool = studyPool(level);
    return selectWords(pool, learnSize(remaining, pool.due.length), false).map(function (word) { return word.id; });
  }

  function startLearn(customQueue) {
    ensureToday();
    var queue = customQueue && customQueue.length ? customQueue.slice() : buildLearnQueue();
    if (!queue.length) {
      toast('这个范围暂时没有单词，换一个备考范围试试。', { icon: '📚' });
      return;
    }
    runtime.learn = {
      weak: [],
      queue: queue,
      idx: 0,
      revealed: false,
      locked: false,
      combo: 0,
      correct: 0,
      total: 0,
      xp: 0,
      xpBefore: state.profile.xp,
      coinsBefore: state.profile.coins,
      start: Date.now(),
      timer: null,
      badgesBefore: Object.keys(state.badges)
    };
    hideSessionScreens();
    $('#summaryScreen').hidden = true;
    $('#learnScreen').hidden = false;
    $('#learnScreen').scrollTop = 0;
    updateBodyLock();
    renderLearnCard();
    saveState();
  }

  function currentLearnWord() {
    if (!runtime.learn) return null;
    return WORD_BY_ID[runtime.learn.queue[runtime.learn.idx]] || null;
  }

  function setWordText(element, word) {
    if (!element) return;
    element.textContent = word;
    element.classList.toggle('is-long', word.length >= 13 && word.length < 16);
    element.classList.toggle('is-very-long', word.length >= 16);
  }

  function renderLearnCard() {
    var session = runtime.learn;
    if (!session) return;
    var word = currentLearnWord();
    if (!word) { finishLearn(); return; }
    var p = state.words[word.id];
    var isNew = !p || !p.seen;
    var known = p && p.box > 0;

    $('#learnCounter').textContent = (session.idx + 1) + ' / ' + session.queue.length;
    $('#learnProgressBar').style.width = Math.round((session.idx + 1) / session.queue.length * 100) + '%';
    $('#learnType').textContent = isNew ? '新词' : known ? '复习' : '巩固';
    $('#learnType').classList.toggle('is-review', !isNew);
    $('#cardLevel').textContent = 'CET-' + word.lv;
    $('#cardLevel').classList.toggle('is-six', word.lv === 6);
    setWordText($('#cardWord'), word.w);
    $('#cardPhonetic').textContent = word.p || '点击喇叭听发音';
    $('#cardPos').textContent = word.pos;
    $('#cardPos').hidden = !word.pos;
    $('#cardMeaning').textContent = word.m;
    $('#cardExampleBox').hidden = !word.ex;
    $('#cardExample').textContent = word.ex || '';
    $('#cardExampleCn').textContent = word.cn || '';
    $('#cardDefinitionBox').hidden = !word.def;
    $('#cardDefinition').textContent = word.def || '';
    $('#cardColl').hidden = !word.coll;
    $('#cardColl').innerHTML = word.coll ? '<span>搭配</span>' + word.coll : '';
    if (word.tip) {
      $('#cardTip').hidden = false;
      $('#cardTip i').textContent = word.tip;
    } else {
      $('#cardTip').hidden = true;
    }
    renderIntervals(p);

    var card = $('#wordCard');
    card.classList.remove('is-revealed', 'is-dragging', 'drag-left', 'drag-right', 'is-exit-left', 'is-exit-right', 'is-exit-down');
    card.style.transform = '';
    card.style.opacity = '';
    card.setAttribute('aria-label', '单词 ' + word.w + '，轻点翻面查看释义');
    $('#learnScreen .session-shell').classList.remove('is-revealed');
    $$('.session-hint').forEach(function (hint) { hint.textContent = '轻点卡片查看释义'; });
    session.revealed = false;
    session.locked = false;
    updateLearnCombo();
    $('#revealButton').textContent = '显示释义';

    if (!REDUCED_MOTION && !performanceEnabled() && card.animate) {
      card.animate(
        [{ opacity: 0, transform: 'translateY(16px) scale(0.98)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
        { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
    }
  }

  function updateLearnCombo() {
    if (!runtime.learn) return;
    var combo = runtime.learn.combo;
    var badge = $('#learnCombo');
    $('b', badge).textContent = combo;
    badge.classList.toggle('is-hot', combo >= 3);
  }

  function revealCard() {
    if (!runtime.learn || runtime.learn.revealed) return;
    runtime.learn.revealed = true;
    $('#wordCard').classList.add('is-revealed');
    $('#learnScreen .session-shell').classList.add('is-revealed');
    $('#wordCard').classList.remove('drag-left', 'drag-right');
    $('#wordCard').style.transform = '';
    $('#wordCard').setAttribute('aria-label', '单词释义已显示，选择记得的程度');
    $$('.session-hint').forEach(function (hint) { hint.textContent = '选择记得的程度，或左右滑动'; });
    Sound.reveal();
    haptic(6);
    if (window.innerHeight < 740) {
      window.setTimeout(function () {
        var area = $('#ratingArea');
        if (area) area.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'nearest' });
      }, 260);
    }
  }

  function renderIntervals(p) {
    var now = Date.now();
    $('#knowInterval').textContent = relativeDue(nextReview(p, 'know', now).due) + '复习';
    $('#fuzzyInterval').textContent = relativeDue(nextReview(p, 'fuzzy', now).due) + '巩固';
  }

  function nextReview(progress, rating, now) {
    var p = progress || {};
    var box = p.box || 0;
    var early = p.seen && p.due > now;
    if (rating === 'again') return { box: 1, due: now + 10 * MS_MINUTE, relearning: true };
    if (rating === 'fuzzy') {
      return { box: Math.max(1, Math.min(4, box - 1)),
        due: early ? Math.min(p.due, now + MS_DAY) : now + MS_DAY, relearning: true };
    }
    // Old saves used a ten-minute interval without an explicit relearning flag.
    var retry = p.relearning || (p.relearning == null && box === 1 && p.last && p.due - p.last === 10 * MS_MINUTE);
    if (early) return { box: box, due: p.due, relearning: !!retry };
    var next = retry ? Math.max(1, box) : Math.min(6, box + 1);
    return { box: next, due: now + INTERVALS[next] * MS_DAY, relearning: false };
  }

  function applyWordRating(id, rating, session) {
    if (session && rating !== 'know') session.weak.push(id);
    var p = getProgress(id, true);
    var first = !p.seen;
    var now = Date.now();
    Object.assign(p, nextReview(p, rating, now));
    if (rating === 'again') p.wrong = (p.wrong || 0) + 1;
    if (rating === 'know') p.correct = (p.correct || 0) + 1;
    p.seen = (p.seen || 0) + 1;
    p.last = now;
    state.profile.totalReviews = (state.profile.totalReviews || 0) + 1;
    markWordToday(id);
    saveState();
    return { first: first };
  }

  function rateLearn(rating, origin) {
    var session = runtime.learn;
    if (!session || session.locked || !session.revealed) return;
    var word = currentLearnWord();
    if (!word) return;
    session.locked = true;
    var result = applyWordRating(word.id, rating, session);
    session.total++;
    if (rating === 'know') {
      session.correct++;
      session.combo++;
      if (session.combo > (state.today.bestCombo || 0)) state.today.bestCombo = session.combo;
      if (session.combo > (state.profile.bestCombo || 0)) state.profile.bestCombo = session.combo;
    } else {
      session.combo = 0;
    }
    var base = result.first ? 14 : 9;
    var bonus = rating === 'know' ? 4 : rating === 'fuzzy' ? 2 : 1;
    var comboBonus = rating === 'know' ? Math.min(session.combo, 6) * 2 : 0;
    var xp = base + bonus + comboBonus;
    gainXP(xp);
    session.xp += xp;
    showXpFloat(xp, origin || $('#wordCard'));
    var coinGain = rating === 'know' ? 2 : rating === 'fuzzy' ? 1 : 0;
    if (coinGain) awardWord(word.id, coinGain, origin || $('#wordCard'));
    updateLearnCombo();
    if (rating === 'know') {
      Sound.correct();
      haptic(session.combo >= 5 ? [10, 25, 10, 25, 16] : 9);
    } else if (rating === 'fuzzy') {
      Sound.reveal();
      haptic(7);
    } else {
      Sound.wrong();
      haptic([12, 35, 12]);
    }
    if (rating === 'know' && session.combo > 0 && session.combo % 5 === 0) {
      toast(session.combo + ' 连击！手感正热', { icon: '🔥', type: 'xp', duration: 1900 });
      if (!REDUCED_MOTION) celebrate(26);
    }
    checkQuests();
    checkBadges();
    saveState();

    var card = $('#wordCard');
    var exitClass = rating === 'know' ? 'is-exit-right' : rating === 'again' ? 'is-exit-left' : 'is-exit-down';
    card.style.transform = '';
    card.classList.add(exitClass);
    session.timer = window.setTimeout(function () {
      if (!runtime.learn) return;
      session.idx++;
      session.timer = null;
      if (session.idx >= session.queue.length) finishLearn();
      else renderLearnCard();
    }, 330);
  }

  function finishLearn() {
    var session = runtime.learn;
    if (!session) return;
    if (session.timer) { window.clearTimeout(session.timer); session.timer = null; }
    var data = {
      xp: Math.max(session.xp, state.profile.xp - session.xpBefore),
      coins: Math.max(0, state.profile.coins - session.coinsBefore),
      correct: session.correct,
      total: session.total,
      time: Date.now() - session.start,
      badgesBefore: session.badgesBefore,
      weak: session.weak
    };
    runtime.learn = null;
    $('#learnScreen').hidden = true;
    updateBodyLock();
    renderHome();
    showSummary('learn', data);
  }

  function closeLearn() {
    if (!runtime.learn) return;
    if (runtime.learn.timer) { window.clearTimeout(runtime.learn.timer); runtime.learn.timer = null; }
    var hadProgress = runtime.learn.total > 0;
    runtime.learn = null;
    $('#learnScreen').hidden = true;
    updateBodyLock();
    renderHome();
    saveState();
    if (hadProgress) toast('学习进度已保存，随时回来继续。', { icon: '✓' });
  }

  function bindCardGestures() {
    var card = $('#wordCard');
    card.addEventListener('pointerdown', function (event) {
      if (!runtime.learn || event.button !== 0) return;
      if (event.target.closest('button')) return;
      runtime.drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        dx: 0,
        dy: 0,
        moved: false
      };
      card.classList.add('is-dragging');
      try { card.setPointerCapture(event.pointerId); } catch (err) { /* noop */ }
    });
    card.addEventListener('pointermove', function (event) {
      var drag = runtime.drag;
      if (!drag || drag.id !== event.pointerId) return;
      var dx = event.clientX - drag.x;
      var dy = event.clientY - drag.y;
      drag.dx = dx;
      drag.dy = dy;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) drag.moved = true;
      if (!drag.moved) return;
      card.style.transform = 'translate(' + (dx * 0.82) + 'px,' + (dy * 0.16) + 'px) rotate(' + (dx * 0.028) + 'deg)';
      card.classList.toggle('drag-left', dx < -26);
      card.classList.toggle('drag-right', dx > 26);
    });
    function endDrag(event, cancelled) {
      var drag = runtime.drag;
      if (!drag || drag.id !== event.pointerId) return;
      runtime.drag = null;
      var dx = drag.dx;
      card.classList.remove('is-dragging', 'drag-left', 'drag-right');
      card.style.transform = '';
      try { card.releasePointerCapture(event.pointerId); } catch (err) { /* noop */ }
      if (cancelled) return;
      if (drag.moved && Math.abs(dx) > 78) {
        runtime.suppressClick = true;
        window.setTimeout(function () { runtime.suppressClick = false; }, 80);
        if (!runtime.learn) return;
        if (!runtime.learn.revealed) {
          revealCard();
          toast('先看一眼释义，再判断记没记住。', { icon: '👀', duration: 1700 });
        } else if (dx > 0) {
          rateLearn('know', card);
        } else {
          rateLearn('again', card);
        }
      }
    }
    card.addEventListener('pointerup', function (event) { endDrag(event, false); });
    card.addEventListener('pointercancel', function (event) { endDrag(event, true); });
    card.addEventListener('click', function (event) {
      if (event.target.closest('button')) return;
      if (runtime.suppressClick) { runtime.suppressClick = false; return; }
      if (!runtime.learn) return;
      if (!runtime.learn.revealed) revealCard();
    });
    card.addEventListener('keydown', function (event) {
      if (event.target.closest('button')) return;
      if (!runtime.learn) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!runtime.learn.revealed) revealCard();
      } else if (runtime.learn.revealed && event.key === 'ArrowRight') {
        event.preventDefault(); rateLearn('know', card);
      } else if (runtime.learn.revealed && event.key === 'ArrowLeft') {
        event.preventDefault(); rateLearn('again', card);
      } else if (runtime.learn.revealed && event.key === 'ArrowUp') {
        event.preventDefault(); rateLearn('fuzzy', card);
      }
    });
  }



  // ─────────────────────────────────────────────────────
  // Quiz
  // ─────────────────────────────────────────────────────
  function hideSessionScreens() {
    $('#learnScreen').hidden = true;
    $('#quizScreen').hidden = true;
    $('#spellScreen').hidden = true;
  }
  function openQuiz() {
    ensureToday();
    if (runtime.quiz && runtime.quiz.timer) { window.clearTimeout(runtime.quiz.timer); }
    runtime.quiz = null;
    hideSessionScreens();
    $('#summaryScreen').hidden = true;
    $('#quizIntro').hidden = false;
    $('#quizPlay').hidden = true;
    $('#quizProgressBar').style.width = '0%';
    $('#quizCounter').textContent = '10 题';
    $('#quizCombo').classList.remove('is-hot');
    $('b', $('#quizCombo')).textContent = '0';
    $('#quizScreen').scrollTop = 0;
    $('#quizScreen').hidden = false;
    updateBodyLock();
  }

  function buildQuizQuestions() {
    var pool = studyPool(state.profile.level);
    var chosen = selectWords(pool, QUIZ_LENGTH, true);
    var candidates = shuffle(pool.fresh.concat(pool.due, pool.practice));
    var cursor = 0;
    return chosen.map(function (word) {
      var meanings = new Set([word.m]);
      for (var i = 0; i < candidates.length && meanings.size < 4; i++) {
        meanings.add(candidates[cursor++ % candidates.length].m);
      }
      var options = shuffle(Array.from(meanings)).map(function (meaning) {
        return { text: meaning, correct: meaning === word.m };
      });
      return { word: word, options: options };
    });
  }

  function beginQuiz() {
    ensureToday();
    var questions = buildQuizQuestions();
    if (!questions.length) {
      toast('词库里暂时没有可出题的单词。', { icon: '📚' });
      return;
    }
    runtime.quiz = {
      weak: [],
      questions: questions,
      idx: 0,
      correct: 0,
      combo: 0,
      bestCombo: 0,
      xp: 0,
      xpBefore: state.profile.xp,
      coinsBefore: state.profile.coins,
      answered: false,
      started: Date.now(),
      badgesBefore: Object.keys(state.badges)
    };
    $('#quizIntro').hidden = true;
    $('#quizPlay').hidden = false;
    $('#quizScreen').scrollTop = 0;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    var quiz = runtime.quiz;
    if (!quiz) return;
    var question = quiz.questions[quiz.idx];
    if (!question) { finishQuiz(); return; }
    quiz.answered = false;
    $('#quizCounter').textContent = (quiz.idx + 1) + ' / ' + quiz.questions.length;
    $('#quizProgressBar').style.width = Math.round((quiz.idx + 1) / quiz.questions.length * 100) + '%';
    $('#quizQuestionIndex').textContent = 'QUESTION ' + (quiz.idx + 1);
    setWordText($('#quizWord'), question.word.w);
    $('#quizPhonetic').textContent = question.word.p || '点击喇叭听发音';
    var letters = ['A', 'B', 'C', 'D'];
    $('#quizOptions').innerHTML = question.options.map(function (option, index) {
      return '<button class="quiz-option" type="button" data-option-index="' + index + '">' +
        '<span class="option-key">' + letters[index] + '</span>' +
        '<span>' + option.text + '</span></button>';
    }).join('');
    var feedback = $('#quizFeedback');
    feedback.classList.remove('is-visible', 'is-correct', 'is-wrong');
    $('#quizNextBtn').hidden = true;
    updateQuizCombo();
  }

  function updateQuizCombo() {
    if (!runtime.quiz) return;
    var combo = runtime.quiz.combo;
    var badge = $('#quizCombo');
    $('b', badge).textContent = combo;
    badge.classList.toggle('is-hot', combo >= 3);
  }

  function selectQuizOption(index, button) {
    var quiz = runtime.quiz;
    if (!quiz || quiz.answered) return;
    ensureToday();
    var question = quiz.questions[quiz.idx];
    var option = question.options[index];
    if (!option) return;
    quiz.answered = true;
    var isCorrect = !!option.correct;
    var optionButtons = $$('.quiz-option', $('#quizOptions'));
    optionButtons.forEach(function (btn, i) {
      btn.disabled = true;
      if (question.options[i].correct) btn.classList.add('is-correct');
      else if (i === index) btn.classList.add('is-wrong');
      else btn.classList.add('is-dimmed');
    });
    if (!button) button = optionButtons[index];

    if (isCorrect) {
      quiz.correct++;
      quiz.combo++;
      if (quiz.combo > quiz.bestCombo) quiz.bestCombo = quiz.combo;
      if (quiz.combo > (state.today.bestCombo || 0)) state.today.bestCombo = quiz.combo;
      if (quiz.combo > (state.profile.bestCombo || 0)) state.profile.bestCombo = quiz.combo;
    } else {
      quiz.combo = 0;
    }
    applyWordRating(question.word.id, isCorrect ? 'know' : 'again', quiz);
    var comboBonus = isCorrect ? Math.min(quiz.combo, 5) * 2 : 0;
    var xp = isCorrect ? 12 + comboBonus : 0;
    if (xp) {
      gainXP(xp);
      quiz.xp += xp;
      showXpFloat(xp, button);
    }
    if (isCorrect) awardWord(question.word.id, 3, button);
    updateQuizCombo();
    $('#quizProgressBar').style.width = Math.round((quiz.idx + 1) / quiz.questions.length * 100) + '%';
    var feedback = $('#quizFeedback');
    feedback.classList.add('is-visible');
    feedback.classList.toggle('is-correct', isCorrect);
    feedback.classList.toggle('is-wrong', !isCorrect);
    $('#quizFeedbackIcon').textContent = isCorrect ? '✓' : '×';
    $('#quizFeedbackTitle').textContent = isCorrect ? (quiz.combo >= 3 ? '连击不断，记得很稳。' : '回答正确。') : '差一点点，再记一次。';
    $('#quizFeedbackText').textContent = question.word.w + ' = ' + question.word.pos + ' ' + question.word.m;
    $('#quizFeedbackXp').textContent = isCorrect ? '+' + xp + ' XP' : '下次一定';
    $('#quizNextBtn').hidden = false;

    if (isCorrect) {
      Sound.correct();
      haptic(quiz.combo >= 5 ? [10, 25, 10, 25, 16] : 9);
      if (quiz.combo > 0 && quiz.combo % 5 === 0) {
        toast(quiz.combo + ' 连击！继续保持', { icon: '🔥', type: 'xp', duration: 1800 });
        if (!REDUCED_MOTION) celebrate(22);
      }
    } else {
      Sound.wrong();
      haptic([12, 35, 12]);
    }
    checkQuests();
    checkBadges();
    saveState();
  }

  function advanceQuiz() {
    var quiz = runtime.quiz;
    if (!quiz || !quiz.answered) return;
    if (quiz.idx + 1 >= quiz.questions.length) {
      finishQuiz();
      return;
    }
    quiz.idx++;
    $('#quizScreen').scrollTop = 0;
    renderQuizQuestion();
  }

  function finishQuiz() {
    var quiz = runtime.quiz;
    if (!quiz) return;
    ensureToday();
    state.today.quizDone = (state.today.quizDone || 0) + 1;
    state.profile.quizRuns = (state.profile.quizRuns || 0) + 1;
    if (quiz.correct === quiz.questions.length) state.profile.perfectQuiz = (state.profile.perfectQuiz || 0) + 1;
    gainXP(10);
    saveState();
    checkQuests();
    checkBadges();
    var data = {
      xp: Math.max(quiz.xp, state.profile.xp - quiz.xpBefore),
      coins: Math.max(0, state.profile.coins - quiz.coinsBefore),
      correct: quiz.correct,
      total: quiz.questions.length,
      time: Date.now() - quiz.started,
      badgesBefore: quiz.badgesBefore,
      weak: quiz.weak
    };
    runtime.quiz = null;
    $('#quizScreen').hidden = true;
    updateBodyLock();
    renderHome();
    showSummary('quiz', data);
  }

  function closeQuiz() {
    var hadProgress = runtime.quiz && runtime.quiz.idx > 0;
    runtime.quiz = null;
    $('#quizScreen').hidden = true;
    updateBodyLock();
    renderHome();
    saveState();
    if (hadProgress) toast('已退出闯关，单词进度已经保存。', { icon: '✓' });
  }

  // ─────────────────────────────────────────────────────
  // Spelling
  // ─────────────────────────────────────────────────────
  function openSpell() {
    ensureToday();
    runtime.spell = null;
    hideSessionScreens();
    $('#summaryScreen').hidden = true;
    $('#spellIntro').hidden = false;
    $('#spellPlay').hidden = true;
    $('#spellProgressBar').style.width = '0%';
    $('#spellCounter').textContent = '8 题';
    $('#spellCorrectCount').textContent = '0';
    $('#spellScreen').scrollTop = 0;
    $('#spellScreen').hidden = false;
    updateBodyLock();
  }

  function buildSpellQuestions() {
    return selectWords(studyPool(state.profile.level), SPELL_LENGTH, true);
  }

  function beginSpell() {
    ensureToday();
    var questions = buildSpellQuestions();
    if (!questions.length) {
      toast('词库里暂时没有可拼写的单词。', { icon: '📚' });
      return;
    }
    runtime.spell = {
      weak: [],
      assisted: 0,
      questions: questions,
      idx: 0,
      correct: 0,
      combo: 0,
      xp: 0,
      xpBefore: state.profile.xp,
      coinsBefore: state.profile.coins,
      hints: 0,
      answered: false,
      started: Date.now(),
      badgesBefore: Object.keys(state.badges)
    };
    $('#spellIntro').hidden = true;
    $('#spellPlay').hidden = false;
    $('#spellScreen').scrollTop = 0;
    renderSpellQuestion();
  }

  function renderSpellQuestion() {
    var spell = runtime.spell;
    if (!spell) return;
    var word = spell.questions[spell.idx];
    if (!word) { finishSpell(); return; }
    spell.answered = false;
    spell.hints = 0;
    $('#spellCounter').textContent = (spell.idx + 1) + ' / ' + spell.questions.length;
    $('#spellProgressBar').style.width = Math.round((spell.idx + 1) / spell.questions.length * 100) + '%';
    $('#spellQuestionIndex').textContent = 'WORD ' + (spell.idx + 1);
    $('#spellMeaning').textContent = word.pos + ' ' + word.m;
    $('#spellPhonetic').textContent = word.p || '点击喇叭听发音';
    $('#spellLength').textContent = word.w.length + ' letters';
    var input = $('#spellInput');
    input.value = '';
    input.disabled = false;
    input.classList.remove('is-correct', 'is-wrong');
    input.placeholder = '输入英文单词';
    $('#spellHintBtn').disabled = false;
    $('#spellHintBtn').innerHTML = ICON('sparkles') + ' 提示一个字母 <span class="hint-cost">-4 XP</span>';
    $('#spellCheckBtn').disabled = false;
    $('#spellCheckBtn').textContent = '检查拼写';
    var feedback = $('#spellFeedback');
    feedback.className = 'spell-feedback';
    feedback.textContent = '';
    $('#spellReveal').hidden = true;
    $('#spellAnswer').textContent = '';
    window.setTimeout(function () {
      if (runtime.spell && !runtime.spell.answered) input.focus({ preventScroll: true });
    }, 180);
  }

  function useSpellHint() {
    var spell = runtime.spell;
    if (!spell || spell.answered) return;
    var word = spell.questions[spell.idx];
    if (!word || spell.hints >= 2) return;
    spell.hints++;
    var pattern = word.w.split('').map(function (letter, index) {
      return index < spell.hints ? letter : '_';
    }).join(' ');
    var feedback = $('#spellFeedback');
    feedback.className = 'spell-feedback';
    feedback.textContent = '提示：' + pattern;
    if (spell.hints >= 2) {
      $('#spellHintBtn').disabled = true;
      $('#spellHintBtn').innerHTML = ICON('sparkles') + ' 提示已用完';
    } else {
      $('#spellHintBtn').innerHTML = ICON('sparkles') + ' 再提示一个 <span class="hint-cost">-4 XP</span>';
    }
    haptic(6);
  }

  function checkSpelling() {
    var spell = runtime.spell;
    if (!spell || spell.answered) return;
    var word = spell.questions[spell.idx];
    var input = $('#spellInput');
    var value = input.value.trim().toLowerCase();
    if (!value) {
      input.classList.add('shake');
      window.setTimeout(function () { input.classList.remove('shake'); }, 400);
      input.focus();
      return;
    }
    spell.answered = true;
    var isCorrect = value === word.w.toLowerCase();
    input.disabled = true;
    input.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    var rating = !isCorrect ? 'again' : spell.hints ? 'fuzzy' : 'know';
    applyWordRating(word.id, rating, spell);
    var feedback = $('#spellFeedback');
    var xp = 0;
    if (isCorrect) {
      spell.correct++;
      if (spell.hints) spell.assisted++;
      spell.combo = spell.hints ? 0 : spell.combo + 1;
      var base = Math.max(6, 15 - spell.hints * 4);
      var comboBonus = Math.min(spell.combo, 4) * 2;
      xp = base + comboBonus;
      gainXP(xp);
      spell.xp += xp;
      feedback.className = 'spell-feedback is-correct';
      feedback.textContent = (spell.hints ? '提示后拼对，已加入巩固' : '独立拼对') + '，+' + xp + ' XP';
      $('#spellCheckBtn').textContent = '已检查';
      Sound.correct();
      haptic(10);
      showXpFloat(xp, input);
      awardWord(word.id, spell.hints ? 2 : 4, input);
    } else {
      spell.combo = 0;
      feedback.className = 'spell-feedback is-wrong';
      feedback.textContent = '这次差一点，看清正确拼写再继续。';
      $('#spellCheckBtn').textContent = '已检查';
      Sound.wrong();
      haptic([12, 35, 12]);
    }
    if (spell.combo > (state.today.bestCombo || 0)) state.today.bestCombo = spell.combo;
    if (spell.combo > (state.profile.bestCombo || 0)) state.profile.bestCombo = spell.combo;
    $('#spellCheckBtn').disabled = true;
    $('#spellHintBtn').disabled = true;
    $('#spellCorrectCount').textContent = spell.correct;
    $('#spellReveal').hidden = false;
    $('#spellAnswer').textContent = word.w;
    $('#spellProgressBar').style.width = Math.round((spell.idx + 1) / spell.questions.length * 100) + '%';
    checkQuests();
    checkBadges();
    saveState();
  }

  function nextSpelling() {
    var spell = runtime.spell;
    if (!spell || !spell.answered) return;
    if (spell.idx + 1 >= spell.questions.length) {
      finishSpell();
      return;
    }
    spell.idx++;
    $('#spellScreen').scrollTop = 0;
    renderSpellQuestion();
  }

  function finishSpell() {
    var spell = runtime.spell;
    if (!spell) return;
    ensureToday();
    state.today.spellDone = (state.today.spellDone || 0) + 1;
    state.profile.spellRuns++;
    if (!spell.assisted && spell.correct === spell.questions.length) state.profile.perfectSpell++;
    gainXP(8);
    saveState();
    checkQuests();
    checkBadges();
    var data = {
      xp: Math.max(spell.xp, state.profile.xp - spell.xpBefore),
      coins: Math.max(0, state.profile.coins - spell.coinsBefore),
      correct: spell.correct,
      total: spell.questions.length,
      time: Date.now() - spell.started,
      badgesBefore: spell.badgesBefore,
      weak: spell.weak,
      assisted: spell.assisted
    };
    runtime.spell = null;
    $('#spellScreen').hidden = true;
    updateBodyLock();
    renderHome();
    showSummary('spell', data);
  }

  function closeSpell() {
    var hadProgress = runtime.spell && runtime.spell.idx > 0;
    runtime.spell = null;
    $('#spellScreen').hidden = true;
    updateBodyLock();
    renderHome();
    saveState();
    if (hadProgress) toast('拼写进度已保存。', { icon: '✓' });
  }



  // ─────────────────────────────────────────────────────
  // Summary
  // ─────────────────────────────────────────────────────
  function showSummary(kind, data) {
    hideSessionScreens();
    var toastStack = $('#toastStack');
    if (toastStack) toastStack.innerHTML = '';
    runtime.summary = { kind: kind, data: data };
    var accuracy = data.total ? data.correct / data.total : 0;
    var kicker = kind === 'learn' ? 'LEARN COMPLETE' : kind === 'quiz' ? 'QUIZ COMPLETE' : 'SPELL COMPLETE';
    var title;
    if (accuracy >= 0.9) title = '状态拉满，今天很稳。';
    else if (accuracy >= 0.7) title = '又扎实了一点。';
    else title = '记不住的，正在变成记得住的。';
    var sub;
    if (kind === 'learn') {
      sub = '认识 ' + data.correct + ' 个词' + (data.weak.length ? '，还有 ' + data.weak.length + ' 个待巩固。' : '，本组全部记得。');
    } else if (kind === 'quiz') {
      sub = '答对 ' + data.correct + ' / ' + data.total + ' 题，答错的词已经放进复习队列。';
    } else {
      sub = '独立拼对 ' + (data.correct - data.assisted) + ' 个，提示后拼对 ' + data.assisted + ' 个，拼错 ' + (data.total - data.correct) + ' 个。';
    }

    $('#summaryKicker').textContent = kicker;
    $('#summaryTitle').textContent = title;
    $('#summarySub').textContent = sub;
    $('#summaryXp').textContent = '+' + data.xp;
    $('#summaryCoins').textContent = '+' + (data.coins || 0);
    $('#summaryCorrect').textContent = data.correct + '/' + data.total;
    $('#summaryTime').textContent = formatClock(data.time || 0);
    $('#summaryContinue').innerHTML = (kind === 'learn' ? '再练一组' : kind === 'quiz' ? '再闯一关' : '再拼一组') + ' ' + ICON('refresh');
    $('#summaryHome').textContent = '回到首页';
    $('#summaryRetry').hidden = !data.weak.length;
    $('#summaryRetry').innerHTML = ICON('refresh') + ' 重练薄弱词（' + data.weak.length + '）';
    $('#summaryScreen').scrollTop = 0;

    var goal = state.profile.goal;
    var count = todayCount();
    var pct = Math.min(100, Math.round(count / goal * 100));
    var card = $('#goalCompleteCard');
    card.classList.toggle('is-pending', !state.today.goalHit);
    $('#goalCompletePct').textContent = pct + '%';
    var ringColor = state.today.goalHit ? 'var(--mint-deep)' : 'var(--gold-deep)';
    var ringTrack = state.today.goalHit ? 'rgba(21,150,109,.16)' : 'rgba(201,140,22,.16)';
    $('#goalCompletePct').parentNode.style.background = 'conic-gradient(' + ringColor + ' 0deg, ' + ringColor + ' ' + (pct * 3.6) + 'deg, ' + ringTrack + ' ' + (pct * 3.6) + 'deg)';
    $('#goalCompleteTitle').textContent = state.today.goalHit ? '今日目标达成' : '今日目标 ' + count + '/' + goal;
    $('#goalCompleteText').textContent = state.today.goalHit
      ? '今天学了 ' + count + ' 个词 · 连续 ' + getStreak() + ' 天'
      : '还差 ' + Math.max(0, goal - count) + ' 个词，保持节奏。';

    var before = data.badgesBefore || [];
    var newBadges = BADGES.filter(function (badge) {
      return state.badges[badge.id] && before.indexOf(badge.id) < 0;
    });
    var badgeBox = $('#summaryBadges');
    if (newBadges.length) {
      badgeBox.hidden = false;
      badgeBox.innerHTML = newBadges.map(function (badge) {
        return '<div class="summary-badge-line"><span>' + badge.emoji + '</span>' + badge.name + ' · +' + badge.reward + ' 金币</div>';
      }).join('');
    } else {
      badgeBox.hidden = true;
      badgeBox.innerHTML = '';
    }

    $('#summaryScreen').hidden = false;
    updateBodyLock();
    if (!REDUCED_MOTION && !performanceEnabled() && $('#summaryMascot').animate) {
      $('#summaryMascot').animate(
        [{ transform: 'translateY(6px) scale(.94)' }, { transform: 'translateY(0) scale(1)' }],
        { duration: 500, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
      );
    }
    saveState();
  }

  function closeSummary() {
    $('#summaryScreen').hidden = true;
    runtime.summary = null;
    updateBodyLock();
    renderHome();
    if (runtime.view !== 'home') navigate('home');
  }

  function continueFromSummary() {
    if (!runtime.summary) return;
    var kind = runtime.summary.kind;
    $('#summaryScreen').hidden = true;
    runtime.summary = null;
    updateBodyLock();
    window.setTimeout(function () {
      if (kind === 'learn') startLearn();
      else if (kind === 'quiz') openQuiz();
      else openSpell();
    }, 80);
  }

  // ─────────────────────────────────────────────────────
  // Sheets
  // ─────────────────────────────────────────────────────
  function openSheet(sheet, trigger) {
    if (!sheet) return;
    if (runtime.activeSheet && runtime.activeSheet !== sheet) {
      runtime.activeSheet.classList.remove('is-open');
      runtime.activeSheet.hidden = true;
    }
    runtime.activeSheet = sheet;
    runtime.sheetTrigger = trigger || document.activeElement;
    $('#sheetBackdrop').hidden = false;
    sheet.hidden = false;
    void sheet.offsetWidth;
    window.requestAnimationFrame(function () {
      $('#sheetBackdrop').classList.add('is-open');
      sheet.classList.add('is-open');
    });
    updateBodyLock();
    window.setTimeout(function () {
      var focusable = sheet.querySelector('button, input, [tabindex="0"]');
      if (focusable) focusable.focus({ preventScroll: true });
    }, 90);
  }
  function closeSheet(immediate) {
    var sheet = runtime.activeSheet;
    if (!sheet) return;
    var trigger = runtime.sheetTrigger;
    runtime.activeSheet = null;
    sheet.classList.remove('is-open');
    $('#sheetBackdrop').classList.remove('is-open');
    var finish = function () {
      sheet.hidden = true;
      if (!runtime.activeSheet) $('#sheetBackdrop').hidden = true;
      updateBodyLock();
      if (trigger && typeof trigger.focus === 'function') {
        window.setTimeout(function () { try { trigger.focus({ preventScroll: true }); } catch (err) { /* noop */ } }, 30);
      }
    };
    if (immediate) finish();
    else window.setTimeout(finish, 360);
  }

  function renderSettings() {
    $$('#goalOptions button').forEach(function (button) {
      button.classList.toggle('is-active', Number(button.getAttribute('data-goal')) === state.profile.goal);
    });
    $$('#rangeOptions button').forEach(function (button) {
      button.classList.toggle('is-active', Number(button.getAttribute('data-range')) === state.profile.level);
    });
    var sound = $('#soundToggle');
    sound.classList.toggle('is-on', !!state.profile.sound);
    sound.setAttribute('aria-checked', state.profile.sound ? 'true' : 'false');
    var haptic = $('#hapticToggle');
    haptic.classList.toggle('is-on', !!state.profile.haptic);
    haptic.setAttribute('aria-checked', state.profile.haptic ? 'true' : 'false');
    var perf = $('#performanceToggle');
    if (perf) {
      perf.classList.toggle('is-on', performanceEnabled());
      perf.setAttribute('aria-checked', performanceEnabled() ? 'true' : 'false');
    }
  }

  function openWordSheet(wordId, trigger) {
    var word = WORD_BY_ID[wordId];
    if (!word) return;
    runtime.currentWordId = wordId;
    var p = state.words[wordId];
    var status = wordStatus(word);
    $('#sheetLevel').textContent = 'CET-' + word.lv;
    $('#sheetLevel').classList.toggle('is-six', word.lv === 6);
    setWordText($('#sheetWord'), word.w);
    $('#sheetPhonetic').textContent = word.p || '点击喇叭听发音';
    $('#sheetPos').textContent = word.pos;
    $('#sheetPos').hidden = !word.pos;
    $('#sheetMeaning').textContent = word.m;
    $('#sheetExampleBox').hidden = !word.ex;
    $('#sheetExample').textContent = word.ex || '';
    $('#sheetExampleCn').textContent = word.cn || '';
    $('#sheetDefinitionBox').hidden = !word.def;
    $('#sheetDefinition').textContent = word.def || '';
    $('#sheetColl').textContent = word.coll || '暂无常用搭配';
    if (status.key === 'new') $('#sheetStatus').textContent = '还没学过 · 今天可以认识它';
    else if (status.key === 'mastered') $('#sheetStatus').textContent = '已掌握 · 第 ' + p.box + ' 阶记忆';
    else if (status.key === 'due') $('#sheetStatus').textContent = '待复习 · ' + relativeDue(p.due);
    else $('#sheetStatus').textContent = '学习中 · 下次 ' + relativeDue(p.due);

    var tip = $('#sheetTip');
    if (word.tip) {
      tip.hidden = false;
      $('#sheetTipText').textContent = word.tip;
    } else {
      tip.hidden = true;
    }
    var studyBtn = $('#sheetStudyBtn');
    studyBtn.innerHTML = (p && p.seen ? '现在复习这个词' : '学习这个词') + ' ' + ICON('arrow');
    openSheet($('#wordSheet'), trigger);
  }

  function startSingleWord() {
    var id = runtime.currentWordId;
    closeSheet(true);
    if (id) startLearn([id]);
  }

  // ─────────────────────────────────────────────────────
  // Settings actions
  // ─────────────────────────────────────────────────────
  function setDailyGoal(value) {
    var goal = Number(value);
    if ([5, 10, 15, 20].indexOf(goal) < 0) return;
    state.profile.goal = goal;
    ensureToday();
    state.today.goalHit = todayCount() >= goal;
    saveState();
    renderSettings();
    renderHome();
    checkQuests();
    toast('每日目标已设为 ' + goal + ' 个词', { icon: '🎯', duration: 1900 });
  }
  function setRange(value) {
    var level = Number(value) === 6 ? 6 : 4;
    state.profile.level = level;
    saveState();
    renderSettings();
    renderHome();
    toast('已切换到 CET-' + level + ' 大纲词', { icon: '📚', duration: 1900 });
  }
  function toggleSound() {
    state.profile.sound = !state.profile.sound;
    saveState();
    renderSettings();
    if (state.profile.sound) {
      Sound.correct();
      toast('音效已开启', { icon: '🔊', duration: 1600 });
    } else {
      toast('音效已关闭', { icon: '🔇', duration: 1600 });
    }
  }
  function toggleHaptic() {
    state.profile.haptic = !state.profile.haptic;
    saveState();
    renderSettings();
    if (state.profile.haptic) {
      haptic([10, 25, 10, 25, 10]);
      toast('触感反馈已开启', { icon: '📳', duration: 1600 });
    } else {
      toast('触感反馈已关闭', { icon: '🔕', duration: 1600 });
    }
  }
  function togglePerformance() {
    state.profile.performance = !state.profile.performance;
    saveState();
    applyPerformanceMode();
    renderSettings();
    if (state.profile.performance) {
      toast('性能模式已开启 · 更流畅', { icon: '⚡', duration: 1900 });
    } else {
      toast('性能模式已关闭 · 已恢复完整动效', { icon: '✨', duration: 1900 });
    }
  }



  // ─────────────────────────────────────────────────────
  // Event wiring
  // ─────────────────────────────────────────────────────
  function openSettings(trigger) {
    renderSettings();
    openSheet($('#settingsSheet'), trigger || $('#settingsBtn'));
  }

  function bindEvents() {
    $$('[data-medals]').forEach(function (button) {
      button.addEventListener('click', function () {
        runtime.badgeGroup = button.dataset.medals;
        renderAchievements();
      });
    });
    $$('[data-nav]').forEach(function (element) {
      element.addEventListener('click', function (event) {
        event.preventDefault();
        if (runtime.activeSheet) closeSheet(true);
        navigate(element.getAttribute('data-nav'));
      });
    });
    $$('.level-option').forEach(function (button) {
      button.addEventListener('click', function () { setRange(button.getAttribute('data-level')); });
    });
    $('#settingsBtn').addEventListener('click', function () { openSettings(this); });
    $('#startLearningBtn').addEventListener('click', function () { startLearn(); });
    $('#modeLearn').addEventListener('click', function () { startLearn(); });
    $('#modeQuiz').addEventListener('click', openQuiz);
    $('#modeSpell').addEventListener('click', openSpell);
    $('#pomodoroToggle').addEventListener('click', togglePomodoro);
    $('#pomodoroReset').addEventListener('click', resetPomodoro);
    $$('[data-pomodoro-mode]').forEach(function (button) {
      button.addEventListener('click', function () {
        setPomodoroMode(button.getAttribute('data-pomodoro-mode'));
      });
    });

    $('#learnClose').addEventListener('click', closeLearn);
    $('#revealButton').addEventListener('click', function (event) { event.stopPropagation(); revealCard(); });
    $('#cardSound').addEventListener('click', function (event) {
      event.stopPropagation();
      var word = currentLearnWord();
      if (word) speak(word.w, this);
    });
    $$('.rating-button').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        rateLearn(button.getAttribute('data-rating'), button);
      });
    });

    $('#quizStartBtn').addEventListener('click', beginQuiz);
    $('#quizBackHome').addEventListener('click', closeQuiz);
    $('#quizClose').addEventListener('click', closeQuiz);
    $('#quizNextBtn').addEventListener('click', advanceQuiz);
    $('#quizOptions').addEventListener('click', function (event) {
      var button = event.target.closest('.quiz-option');
      if (!button) return;
      selectQuizOption(Number(button.getAttribute('data-option-index')), button);
    });
    $('#quizSound').addEventListener('click', function () {
      if (!runtime.quiz) return;
      var question = runtime.quiz.questions[runtime.quiz.idx];
      if (question) speak(question.word.w, this);
    });

    $('#spellStartBtn').addEventListener('click', beginSpell);
    $('#spellBackHome').addEventListener('click', closeSpell);
    $('#spellClose').addEventListener('click', closeSpell);
    $('#spellHintBtn').addEventListener('click', useSpellHint);
    $('#spellCheckBtn').addEventListener('click', checkSpelling);
    $('#spellNextBtn').addEventListener('click', nextSpelling);
    $('#spellSound').addEventListener('click', function () {
      if (!runtime.spell) return;
      var word = runtime.spell.questions[runtime.spell.idx];
      if (word) speak(word.w, this);
    });
    $('#spellInput').addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      if (runtime.spell && runtime.spell.answered) nextSpelling();
      else checkSpelling();
    });

    $('#summaryClose').addEventListener('click', closeSummary);
    $('#summaryHome').addEventListener('click', closeSummary);
    $('#summaryContinue').addEventListener('click', continueFromSummary);
    $('#summaryRetry').addEventListener('click', function () {
      if (!runtime.summary || !runtime.summary.data.weak.length) return;
      var ids = runtime.summary.data.weak;
      runtime.summary = null;
      startLearn(ids);
    });

    $$('#goalOptions button').forEach(function (button) {
      button.addEventListener('click', function () { setDailyGoal(button.getAttribute('data-goal')); });
    });
    $$('#rangeOptions button').forEach(function (button) {
      button.addEventListener('click', function () { setRange(button.getAttribute('data-range')); });
    });
    $('#soundToggle').addEventListener('click', toggleSound);
    $('#hapticToggle').addEventListener('click', toggleHaptic);
    $('#performanceToggle').addEventListener('click', togglePerformance);
    $('#sheetBackdrop').addEventListener('click', function () { closeSheet(false); });
    $$('[data-close-sheet]').forEach(function (button) {
      button.addEventListener('click', function () { closeSheet(false); });
    });
    $('#sheetSound').addEventListener('click', function () {
      var word = WORD_BY_ID[runtime.currentWordId];
      if (word) speak(word.w, this);
    });
    $('#sheetStudyBtn').addEventListener('click', startSingleWord);

    $('#navCenterClose').addEventListener('click', closeNavCenter);
    $('#navGrid').addEventListener('click', function (event) {
      var link = event.target.closest('[data-embedded-bilibili]');
      if (!link) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1) return;
      event.preventDefault();
      openEmbeddedBilibili(link.href);
    });
    $('#devCoinForm').addEventListener('submit', function (event) {
      event.preventDefault();
      var input = $('#devCoinAmount');
      grantDeveloperCoins(input.value, input);
      input.value = '';
    });
    $$('[data-dev-coins]').forEach(function (button) {
      button.addEventListener('click', function () {
        grantDeveloperCoins(button.getAttribute('data-dev-coins'), button);
      });
    });
    $('#embeddedBrowserClose').addEventListener('click', closeEmbeddedBilibili);
    $('#embeddedBrowserReload').addEventListener('click', function () {
      var frame = $('#embeddedBrowserFrame');
      $('#embeddedBrowserStatus').hidden = false;
      frame.src = frame.getAttribute('src');
    });
    $('#embeddedBrowserFrame').addEventListener('load', function () {
      if (!$('#embeddedBrowser').hidden && this.src !== 'about:blank') $('#embeddedBrowserStatus').hidden = true;
    });
    $('#navEngineTabs').addEventListener('click', function (event) {
      var button = event.target.closest('button[data-engine]');
      if (button) setNavEngine(button.getAttribute('data-engine'));
    });
    $('#navSearchForm').addEventListener('submit', function (event) {
      event.preventDefault();
      submitNavSearch();
    });

    $('#checkinBtn').addEventListener('click', function () { doCheckin(this); });
    $('#shopCheckinBtn').addEventListener('click', function () { doCheckin(this); });
    function resetShopList() {
      shopLimit = 24;
      renderShop();
    }
    $('#avatarGroup').addEventListener('change', resetShopList);
    $('#avatarSearch').addEventListener('input', resetShopList);
    $('#avatarMore').addEventListener('click', function () {
      shopLimit += 24;
      renderShop();
    });
    $('#avatarGrid').addEventListener('click', function (event) {
      var button = event.target.closest('[data-avatar-action]');
      if (button) handleAvatarAction(button.getAttribute('data-avatar-action'), button);
    });

    $$('#libraryFilters .filter-chip').forEach(function (button) {
      button.addEventListener('click', function () {
        runtime.gridFilter = button.getAttribute('data-filter');
        runtime.libraryLimit = 60;
        renderLibrary();
      });
    });
    $('#wordSearch').addEventListener('input', function () {
      runtime.query = this.value;
      runtime.libraryLimit = 60;
      renderLibrary();
    });
    $('#wordSearch').addEventListener('search', function () {
      runtime.query = this.value;
      runtime.libraryLimit = 60;
      renderLibrary();
    });
    $('#clearSearch').addEventListener('click', function (event) {
      event.preventDefault();
      runtime.query = '';
      runtime.libraryLimit = 60;
      $('#wordSearch').value = '';
      renderLibrary();
      $('#wordSearch').focus();
    });
    $('#resetLibraryFilter').addEventListener('click', function () {
      runtime.gridFilter = 'all';
      runtime.query = '';
      runtime.libraryLimit = 60;
      $('#wordSearch').value = '';
      renderLibrary();
    });
    $('#libraryMoreBtn').addEventListener('click', function () {
      runtime.libraryLimit += 60;
      renderLibrary();
    });
    $('#wordList').addEventListener('click', function (event) {
      var sound = event.target.closest('[data-sound]');
      if (sound) {
        var id = sound.getAttribute('data-sound');
        var word = WORD_BY_ID[id];
        if (word) speak(word.w, sound);
        return;
      }
      var row = event.target.closest('.word-row');
      if (row) openWordSheet(row.getAttribute('data-word-id'), row);
    });
    $('#wordList').addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var row = event.target.closest('.word-row');
      if (!row || event.target.closest('button')) return;
      event.preventDefault();
      openWordSheet(row.getAttribute('data-word-id'), row);
    });

    document.addEventListener('keydown', handleGlobalKeydown);
    window.addEventListener('resize', resizeConfetti);
    window.addEventListener('orientationchange', function () { window.setTimeout(resizeConfetti, 120); });
    window.addEventListener('popstate', applyRoute);
    window.addEventListener('hashchange', applyRoute);
    function refreshSchedule() {
      if (document.hidden) return;
      var newDay = state.today.date !== todayKey();
      ensureToday();
      if (runtime.learn && currentLearnWord()) renderIntervals(state.words[currentLearnWord().id]);
      if (runtime.view === 'home' && !runtime.learn && !runtime.quiz && !runtime.spell) renderHome();
      if (newDay && runtime.view === 'shop') renderShop();
      if (newDay && runtime.view === 'achievements') renderAchievements();
    }
    document.addEventListener('visibilitychange', refreshSchedule);
    window.setInterval(refreshSchedule, 60000);
  }


  // ─────────────────────────────────────────────────────
  // Hidden developer navigation center
  // ─────────────────────────────────────────────────────
  function renderDevTools() {
    var balance = $('#devCoinBalance');
    if (balance) balance.textContent = (state.profile.coins || 0).toLocaleString('en-US');
  }

  function grantDeveloperCoins(amount, origin) {
    var value = Math.round(Number(amount));
    if (!Number.isFinite(value) || value < 1) {
      toast('请输入至少 1 金币。', { icon: '🪙' });
      return;
    }
    if (value > 10000000) {
      toast('单次最多增加 10,000,000 金币。', { icon: '🪙' });
      return;
    }
    addCoins(value, 'dev', origin);
    renderDevTools();
    toast('已增加 ' + value.toLocaleString('en-US') + ' 金币', { icon: '🪙', type: 'badge' });
  }

  function openEmbeddedBilibili(url) {
    var frame = $('#embeddedBrowserFrame');
    var panel = $('#embeddedBrowser');
    var address = url || 'https://www.bilibili.com/';
    panel.hidden = false;
    $('#embeddedBrowserStatus').hidden = false;
    $('#embeddedBrowserAddress').textContent = address.replace(/^https?:\/\//, '').split('?')[0];
    frame.src = address;
    window.setTimeout(function () { $('#embeddedBrowserClose').focus({ preventScroll: true }); }, 60);
  }

  function closeEmbeddedBilibili() {
    var panel = $('#embeddedBrowser');
    if (panel.hidden) return;
    panel.hidden = true;
    $('#embeddedBrowserFrame').src = 'about:blank';
    $('#navCenterClose').focus({ preventScroll: true });
  }

  function renderNavLinks() {
    var grid = $('#navGrid');
    if (!grid) return;
    grid.innerHTML = NAV_LINKS.map(function (item) {
      var embedded = item.name === '哔哩哔哩';
      return '<a class="nav-tile" href="' + item.url + '"' + (embedded
        ? ' data-embedded-bilibili aria-label="在页面内打开哔哩哔哩"'
        : ' target="_blank" rel="noopener noreferrer" aria-label="打开 ' + item.name + '"') + '>' +
        '<span class="nav-tile-icon" style="--tile:' + item.color + '">' + item.short + '</span>' +
        '<span class="nav-tile-copy"><b>' + item.name + '</b><small>' + item.note + '</small></span>' +
        '<span class="nav-tile-arrow">' + ICON('arrow') + '</span></a>';
    }).join('');
  }

  function setNavEngine(engine) {
    if (!NAV_ENGINES[engine]) engine = 'bing';
    runtime.navEngine = engine;
    $$('#navEngineTabs button').forEach(function (button) {
      button.classList.toggle('is-active', button.getAttribute('data-engine') === engine);
    });
    var input = $('#navSearchInput');
    if (input) input.placeholder = NAV_ENGINES[engine].placeholder;
  }

  function openNavCenter() {
    disarmDevAccess();
    if (runtime.activeSheet) closeSheet(true);
    renderNavLinks();
    renderDevTools();
    setNavEngine(runtime.navEngine);
    $('#navCenter').hidden = false;
    $('#navCenter').scrollTop = 0;
    updateBodyLock();
    window.setTimeout(function () {
      var close = $('#navCenterClose');
      if (close) close.focus({ preventScroll: true });
    }, 60);
  }

  function closeNavCenter() {
    if ($('#navCenter').hidden) return;
    closeEmbeddedBilibili();
    $('#navCenter').hidden = true;
    updateBodyLock();
    var brand = $('.brand');
    if (brand) {
      try { brand.focus({ preventScroll: true }); } catch (err) { /* noop */ }
    }
  }

  function submitNavSearch() {
    var input = $('#navSearchInput');
    var query = (input.value || '').trim();
    if (!query) {
      input.focus();
      return;
    }
    var engine = NAV_ENGINES[runtime.navEngine] || NAV_ENGINES.bing;
    if (runtime.navEngine === 'bilibili') {
      openEmbeddedBilibili(engine.url + encodeURIComponent(query));
      input.value = '';
      return;
    }
    window.open(engine.url + encodeURIComponent(query), '_blank', 'noopener,noreferrer');
  }

  function armDevAccess() {
    runtime.devArmed = true;
    runtime.devTaps = 0;
    $('#brandMark').classList.add('is-armed');
    haptic([10, 26, 10]);
    window.clearTimeout(runtime.devDisarmTimer);
    runtime.devDisarmTimer = window.setTimeout(disarmDevAccess, 8000);
  }

  function disarmDevAccess() {
    runtime.devArmed = false;
    runtime.devTaps = 0;
    window.clearTimeout(runtime.devDisarmTimer);
    window.clearTimeout(runtime.devTapTimer);
    runtime.devDisarmTimer = null;
    runtime.devTapTimer = null;
    var mark = $('#brandMark');
    if (mark) mark.classList.remove('is-armed');
  }

  function bindDevAccess() {
    var mark = $('#brandMark');
    var sub = $('#brandSub');
    var brand = $('.brand');
    if (!mark || !sub || !brand) return;
    var gate = $('#devGate');
    var password = $('#devPassword');
    var error = $('#devGateError');
    $('#devCancel').addEventListener('click', function () { gate.close(); });
    gate.addEventListener('close', function () {
      password.value = '';
      error.textContent = '';
    });
    $('#devGateForm').addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!gate.open || password.disabled) return;
      password.disabled = true;
      try {
        var bytes = new TextEncoder().encode(password.value);
        password.value = '';
        var digest = await crypto.subtle.digest('SHA-256', bytes);
        if (!gate.open) return;
        var hash = Array.from(new Uint8Array(digest), function (n) { return n.toString(16).padStart(2, '0'); }).join('');
        if (hash === '384fde3636e6e01e0194d2976d8f26410af3e846e573379cb1a09e2f0752d8cc') {
          gate.close();
          openNavCenter();
        } else {
          error.textContent = '密码错误，请重新输入。';
        }
      } catch (err) {
        error.textContent = '验证不可用，请使用本地文件或 HTTPS 打开。';
      } finally {
        password.disabled = false;
        if (gate.open) password.focus();
      }
    });

    brand.addEventListener('click', function (event) {
      if (runtime.suppressBrandClick) {
        runtime.suppressBrandClick = false;
        if (!event.target.closest || !event.target.closest('#brandSub')) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }
      }
      if (!runtime.devArmed || !event.target.closest || !event.target.closest('#brandSub')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      runtime.devTaps++;
      haptic(5);
      window.clearTimeout(runtime.devTapTimer);
      runtime.devTapTimer = window.setTimeout(function () { runtime.devTaps = 0; }, 1500);
      if (runtime.devTaps >= 3) {
        disarmDevAccess();
        gate.showModal();
      }
    }, true);

    mark.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      runtime.devLongPressed = false;
      window.clearTimeout(runtime.devLongPressTimer);
      runtime.devLongPressTimer = window.setTimeout(function () {
        runtime.devLongPressed = true;
        armDevAccess();
      }, 2600);
    });

    function endPress() {
      window.clearTimeout(runtime.devLongPressTimer);
      runtime.devLongPressTimer = null;
      if (runtime.devLongPressed) {
        runtime.suppressBrandClick = true;
        window.setTimeout(function () { runtime.suppressBrandClick = false; }, 500);
        runtime.devLongPressed = false;
      }
    }

    mark.addEventListener('pointerup', endPress);
    mark.addEventListener('pointercancel', endPress);
    mark.addEventListener('pointerleave', function () {
      window.clearTimeout(runtime.devLongPressTimer);
      runtime.devLongPressTimer = null;
    });
    mark.addEventListener('contextmenu', function (event) { event.preventDefault(); });
    mark.addEventListener('dragstart', function (event) { event.preventDefault(); });
  }

  function handleGlobalKeydown(event) {
    if ($('#devGate').open) return;
    if (!$('#navCenter').hidden) {
      if (event.key === 'Escape') {
        closeNavCenter();
        event.preventDefault();
        return;
      }
      if (event.key === 'Tab') {
        var nav = $('#navCenter');
        var navFocusable = $$('button, input, a[href], [tabindex="0"]', nav).filter(function (el) {
          return !el.disabled && el.offsetParent !== null;
        });
        if (!navFocusable.length) return;
        var nf = navFocusable[0];
        var nl = navFocusable[navFocusable.length - 1];
        if (event.shiftKey && document.activeElement === nf) {
          event.preventDefault();
          nl.focus();
        } else if (!event.shiftKey && document.activeElement === nl) {
          event.preventDefault();
          nf.focus();
        }
      }
      return;
    }
    if (event.key === 'Escape') {
      if (runtime.activeSheet) { closeSheet(false); event.preventDefault(); return; }
      if (!$('#summaryScreen').hidden) { closeSummary(); event.preventDefault(); return; }
      if (!$('#learnScreen').hidden) { closeLearn(); event.preventDefault(); return; }
      if (!$('#quizScreen').hidden) { closeQuiz(); event.preventDefault(); return; }
      if (!$('#spellScreen').hidden) { closeSpell(); event.preventDefault(); return; }
    }
    if (runtime.activeSheet) {
      if (event.key === 'Tab') {
        var sheet = runtime.activeSheet;
        var focusables = $$('button, input, [tabindex="0"]', sheet).filter(function (el) {
          return !el.disabled && el.offsetParent !== null;
        });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }
    var tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target.isContentEditable) return;
    if (!$('#learnScreen').hidden && runtime.learn) {
      if (!runtime.learn.revealed) return;
      if (event.key === '1') { event.preventDefault(); rateLearn('again', $('#wordCard')); }
      else if (event.key === '2') { event.preventDefault(); rateLearn('fuzzy', $('#wordCard')); }
      else if (event.key === '3') { event.preventDefault(); rateLearn('know', $('#wordCard')); }
      return;
    }
    if (!$('#quizScreen').hidden && runtime.quiz && !runtime.quiz.answered) {
      var map = { '1': 0, '2': 1, '3': 2, '4': 3 };
      if (Object.prototype.hasOwnProperty.call(map, event.key)) {
        var buttons = $$('.quiz-option', $('#quizOptions'));
        var button = buttons[map[event.key]];
        if (button) {
          event.preventDefault();
          selectQuizOption(map[event.key], button);
        }
      }
    }
  }

  // ─────────────────────────────────────────────────────
  // Boot
  // ─────────────────────────────────────────────────────
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode is optional */ });
  }

  function boot() {
    applyPerformanceMode();
    setupConfetti();
    bindCardGestures();
    bindEvents();
    initializePomodoro();
    bindDevAccess();
    checkBadges(true);
    renderSettings();
    var initial = (location.hash || '').replace('#', '');
    if (['home', 'library', 'shop', 'achievements'].indexOf(initial) < 0) initial = 'home';
    navigate(initial, false);
    try {
      history.replaceState({ view: initial }, '', '#' + initial);
    } catch (err) { /* noop */ }
    registerServiceWorker();
    window.setTimeout(function () {
      var loader = $('#boot');
      if (loader) {
        loader.classList.add('is-hidden');
        window.setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 700);
      }
    }, 340);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
