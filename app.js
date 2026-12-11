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

  var BADGES = [
    { id: 'first', emoji: '🌱', name: '第一颗种子', desc: '完成第 1 个单词', target: 1, unit: '词', metric: function () { return startedCount(); } },
    { id: 'ten', emoji: '📖', name: '小试牛刀', desc: '累计学习 10 个单词', target: 10, unit: '词', metric: function () { return startedCount(); } },
    { id: 'fifty', emoji: '🗺️', name: '词海初探', desc: '累计学习 50 个单词', target: 50, unit: '词', metric: function () { return startedCount(); } },
    { id: 'hundred', emoji: '🏛️', name: '百词成塔', desc: '累计学习 100 个单词', target: 100, unit: '词', metric: function () { return startedCount(); } },
    { id: 'streak3', emoji: '🔥', name: '火苗不熄', desc: '连续学习 3 天', target: 3, unit: '天', metric: function () { return getStreak(); } },
    { id: 'streak7', emoji: '☀️', name: '一周有光', desc: '连续学习 7 天', target: 7, unit: '天', metric: function () { return getStreak(); } },
    { id: 'streak30', emoji: '👑', name: '月度恒心', desc: '连续学习 30 天', target: 30, unit: '天', metric: function () { return getStreak(); } },
    { id: 'combo10', emoji: '⚡', name: '十连超凡', desc: '单次学习达成 10 连击', target: 10, unit: '连击', metric: function () { return state.profile.bestCombo || 0; } },
    { id: 'master25', emoji: '💎', name: '记忆结晶', desc: '掌握 25 个单词', target: 25, unit: '词', metric: function () { return masteredCount(); } },
    { id: 'perfect', emoji: '🎯', name: '百发百中', desc: '完成一次满分词义闯关', target: 1, unit: '次', metric: function () { return state.profile.perfectQuiz || 0; } },
    { id: 'cet6', emoji: '🚀', name: '六级探险家', desc: '学习 10 个六级词汇', target: 10, unit: '词', metric: function () { return startedCount(6); } },
    { id: 'reviews100', emoji: '🧠', name: '复习达人', desc: '累计完成 100 次单词判断', target: 100, unit: '次', metric: function () { return state.profile.totalReviews || 0; } }
  ];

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
      bestCombo: 0,
      goalHit: false,
      quests: { goal: false, quiz: false, combo: false }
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
        xp: 0,
        totalReviews: 0,
        bestStreak: 0,
        bestCombo: 0,
        quizRuns: 0,
        perfectQuiz: 0
      },
      words: {},
      activity: {},
      badges: {},
      today: createToday()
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
      if (parsed.today && parsed.today.date === todayKey()) {
        loaded.today = Object.assign(createToday(), parsed.today);
        loaded.today.wordIds = Object.assign({}, parsed.today.wordIds || {});
        loaded.today.quests = Object.assign({ goal: false, quiz: false, combo: false }, parsed.today.quests || {});
      } else {
        loaded.today = createToday();
      }
      loaded.profile.goal = [5, 10, 15, 20].indexOf(Number(loaded.profile.goal)) >= 0 ? Number(loaded.profile.goal) : 10;
      loaded.profile.level = Number(loaded.profile.level) === 6 ? 6 : 4;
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
    lastBadges: []
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) { /* storage can be unavailable */ }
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
  function dueWords(level) {
    return WORDS.filter(function (word) {
      if (level && word.lv !== level) return false;
      return isDue(state.words[word.id]);
    }).sort(function (a, b) {
      return (state.words[a.id].due || 0) - (state.words[b.id].due || 0);
    });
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
    if (p.box >= 5) return { key: 'mastered', label: '已掌握' };
    if (isDue(p)) return { key: 'due', label: '待复习' };
    return { key: 'learning', label: '学习中' };
  }
  function markWordToday(id) {
    ensureToday();
    if (!state.today.wordIds[id]) state.today.wordIds[id] = true;
    var key = todayKey();
    if (!state.activity[key]) state.activity[key] = { count: 0, xp: 0 };
    state.activity[key].count += 1;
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
  function getQuestDefs() {
    return [
      { id: 'goal', title: '完成今日目标', desc: '学习 ' + state.profile.goal + ' 个单词', target: state.profile.goal, value: todayCount(), reward: 30 },
      { id: 'quiz', title: '完成一次挑战', desc: '词义闯关或拼写挑战均可', target: 1, value: (state.today.quizDone || 0) + (state.today.spellDone || 0), reward: 20 },
      { id: 'combo', title: '达成 5 连击', desc: '连续答对或认出 5 个词', target: 5, value: state.today.bestCombo || 0, reward: 15 }
    ];
  }
  function checkQuests() {
    ensureToday();
    var claimed = [];
    getQuestDefs().forEach(function (quest) {
      if (state.today.quests[quest.id]) return;
      if (quest.value < quest.target) return;
      state.today.quests[quest.id] = true;
      gainXP(quest.reward);
      claimed.push(quest);
      if (quest.id === 'goal') {
        state.today.goalHit = true;
        celebrate(110);
        Sound.goal();
        haptic([18, 50, 18, 50, 30]);
        toast('今日目标达成！ +' + quest.reward + ' XP', { icon: '🎯', type: 'badge', duration: 3400 });
      } else {
        Sound.xp();
        haptic([10, 30, 10]);
        toast('任务完成：' + quest.title + ' +' + quest.reward + ' XP', { icon: '✦', type: 'xp', duration: 2800 });
      }
    });
    if (claimed.length) {
      saveState();
      checkBadges();
      renderHome();
    }
    return claimed;
  }
  function checkBadges() {
    var unlocked = [];
    BADGES.forEach(function (badge) {
      if (state.badges[badge.id]) return;
      if (badge.metric() < badge.target) return;
      state.badges[badge.id] = Date.now();
      unlocked.push(badge);
      toast('解锁成就「' + badge.name + '」', { icon: badge.emoji, type: 'badge', duration: 3400 });
      Sound.goal();
      celebrate(36);
      haptic([12, 30, 12, 30, 18]);
    });
    if (unlocked.length) {
      saveState();
      runtime.lastBadges = unlocked;
      renderTop();
    }
    return unlocked;
  }
  function badgeValue(badge) {
    try { return badge.metric(); } catch (err) { return 0; }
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
  }

  function navigate(name, updateHash) {
    var valid = ['home', 'library', 'achievements'];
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
    var target = ['home', 'library', 'achievements'].indexOf(hash) >= 0 ? hash : 'home';
    navigate(target, false);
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
    var due = dueWords(level).length;
    var dueAll = dueWords().length;
    var fresh = WORDS.filter(function (word) { return word.lv === level && !(state.words[word.id] && state.words[word.id].seen > 0); }).length;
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
    $('#dueCount').textContent = dueAll;
    $('#dueNote').textContent = dueAll > 0 ? '按记忆曲线到期' : '今天没有到期单词';
    $('#streakBig').textContent = streak;
    $('#floatStreak').textContent = streak;

    $('#learnModeMeta').textContent = remaining > 0
      ? fresh + ' 个新词待学' + (due ? ' · ' + due + ' 个复习' : '')
      : '再练一组，巩固记忆';
    $('#quizModeMeta').textContent = due ? '优先复习 ' + due + ' 个到期词' : '10 题 · 已学词优先';
    $('#spellModeMeta').textContent = startedCount(level) > 0 ? '从学过的词里抽 8 个' : '8 个词 · 可听发音';

    var startLabel = '开始今日学习';
    if (state.today.goalHit) startLabel = '再练一组';
    else if (count > 0) startLabel = '继续学习 · 还差 ' + remaining + ' 词';
    $('#startLearningLabel').textContent = startLabel;
    var estimate = Math.max(3, Math.ceil((Math.max(remaining, 5) * 0.45) + (due ? 1 : 0)));
    $('#estimatedTime').textContent = '约 ' + estimate + ' 分钟';

    $$('.level-option').forEach(function (button) {
      button.classList.toggle('is-active', Number(button.getAttribute('data-level')) === level);
    });
    $('#heroScope').textContent = level === 4 ? '四级大纲词' : '六级大纲词';

    renderTop();
    renderQuestList();
    renderWeekStrip();
    renderPreviewBadges();
  }

  function renderQuestList() {
    var defs = getQuestDefs();
    var done = 0;
    var html = defs.map(function (quest, index) {
      var complete = !!state.today.quests[quest.id];
      if (complete) done++;
      var pct = Math.min(100, Math.round(quest.value / quest.target * 100));
      return '<div class="quest-item' + (complete ? ' is-done' : '') + '">' +
        '<span class="quest-check">' + (complete ? ICON('check') : (index + 1)) + '</span>' +
        '<div class="quest-copy"><b>' + quest.title + '</b><small>' + quest.desc + '</small>' +
        '<div class="quest-progress"><div class="progress-track"><span style="width:' + pct + '%"></span></div><span>' + Math.min(quest.value, quest.target) + '/' + quest.target + '</span></div></div>' +
        '<span class="quest-reward">+' + quest.reward + ' XP</span></div>';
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
  // Achievements
  // ─────────────────────────────────────────────────────
  function renderAchievements() {
    var level = getLevel();
    var xpNow = levelProgress();
    var mastered = masteredCount();
    var streak = getStreak();
    var earnedCount = Object.keys(state.badges).length;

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

    $('#badgeGrid').innerHTML = BADGES.map(function (badge) {
      var isEarned = !!state.badges[badge.id];
      var value = Math.min(badge.metric(), badge.target);
      var pct = Math.min(100, Math.round(value / badge.target * 100));
      return '<div class="badge-card' + (isEarned ? ' is-earned' : '') + '">' +
        '<span class="badge-emoji">' + badge.emoji + '</span>' +
        '<div class="badge-copy"><b>' + badge.name + '</b><small>' + badge.desc + '</small>' +
        (isEarned
          ? '<div class="badge-progress"><span>已获得</span></div>'
          : '<div class="badge-progress"><div class="progress-track"><span style="width:' + pct + '%"></span></div><span>' + value + '/' + badge.target + '</span></div>') +
        '</div></div>';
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
  function interleave(first, second) {
    var out = [];
    var a = first.slice();
    var b = second.slice();
    while (a.length || b.length) {
      if (a.length) out.push(a.shift());
      if (b.length) out.push(b.shift());
    }
    return out;
  }
  function freshWords(level) {
    return WORDS.filter(function (word) {
      return word.lv === level && !(state.words[word.id] && state.words[word.id].seen > 0);
    });
  }
  function practiceWords(level, exclude) {
    var excluded = {};
    (exclude || []).forEach(function (id) { excluded[id] = true; });
    return WORDS.filter(function (word) {
      if (word.lv !== level || excluded[word.id]) return false;
      var p = state.words[word.id];
      return p && p.seen > 0;
    }).sort(function (a, b) {
      return (state.words[a.id].last || 0) - (state.words[b.id].last || 0);
    });
  }

  function buildLearnQueue() {
    ensureToday();
    var level = state.profile.level;
    var remaining = Math.max(0, state.profile.goal - todayCount());
    var target = Math.min(12, Math.max(remaining, 5));
    var due = dueWords(level);
    var fresh = freshWords(level);
    var allowNew = !state.today.goalHit && fresh.length > 0;
    var reviewCount = Math.min(due.length, Math.max(2, Math.ceil(target * 0.45)));
    var newCount = allowNew ? Math.min(fresh.length, Math.max(0, target - reviewCount)) : 0;
    var selectedDue = shuffle(due).slice(0, reviewCount);
    var selectedFresh = shuffle(fresh).slice(0, newCount);
    var queue = interleave(selectedDue, selectedFresh);
    var used = queue.map(function (word) { return word.id; });
    if (queue.length < target) {
      var filler = practiceWords(level, used);
      queue = queue.concat(filler.slice(0, target - queue.length));
    }
    if (!queue.length) {
      var anySeen = practiceWords(level, []);
      queue = anySeen.slice(0, 5);
    }
    return queue.map(function (word) { return word.id; });
  }

  function startLearn(customQueue) {
    ensureToday();
    var queue = customQueue && customQueue.length ? customQueue.slice() : buildLearnQueue();
    if (!queue.length) {
      toast('这个范围暂时没有单词，换一个备考范围试试。', { icon: '📚' });
      return;
    }
    runtime.learn = {
      queue: queue,
      idx: 0,
      revealed: false,
      locked: false,
      combo: 0,
      correct: 0,
      total: 0,
      xp: 0,
      xpBefore: state.profile.xp,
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
    var nextBox = Math.min(6, (p && p.box ? p.box : 0) + 1);
    $('#knowInterval').textContent = INTERVALS[nextBox] + ' 天后复习';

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

  function applyWordRating(id, rating) {
    var p = getProgress(id, true);
    var first = !p.seen;
    var now = Date.now();
    if (rating === 'again') {
      p.box = 1;
      p.due = now + 10 * MS_MINUTE;
      p.wrong = (p.wrong || 0) + 1;
    } else if (rating === 'fuzzy') {
      p.box = Math.max(1, p.box || 0);
      p.due = now + MS_DAY;
    } else {
      p.box = Math.min(6, (p.box || 0) + 1);
      p.due = now + INTERVALS[p.box] * MS_DAY;
      p.correct = (p.correct || 0) + 1;
    }
    p.seen = (p.seen || 0) + 1;
    p.last = now;
    state.profile.totalReviews = (state.profile.totalReviews || 0) + 1;
    markWordToday(id);
    saveState();
    return { first: first, nextBox: p.box, days: INTERVALS[p.box] || 1 };
  }

  function rateLearn(rating, origin) {
    var session = runtime.learn;
    if (!session || session.locked || !session.revealed) return;
    var word = currentLearnWord();
    if (!word) return;
    session.locked = true;
    var result = applyWordRating(word.id, rating);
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
      correct: session.correct,
      total: session.total,
      time: Date.now() - session.start,
      badgesBefore: session.badgesBefore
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
    var level = state.profile.level;
    var pool = WORDS.filter(function (word) { return word.lv === level; });
    var due = shuffle(dueWords(level)).slice(0, 4);
    var seen = shuffle(pool.filter(function (word) {
      var p = state.words[word.id];
      return p && p.seen > 0 && !isDue(p);
    })).slice(0, 5);
    var fresh = shuffle(pool.filter(function (word) {
      return !state.words[word.id] || !state.words[word.id].seen;
    })).slice(0, 5);
    var chosen = [];
    var used = {};
    due.concat(seen, fresh).forEach(function (word) {
      if (used[word.id] || chosen.length >= QUIZ_LENGTH) return;
      used[word.id] = true;
      chosen.push(word);
    });
    if (chosen.length < QUIZ_LENGTH) {
      shuffle(pool).forEach(function (word) {
        if (used[word.id] || chosen.length >= QUIZ_LENGTH) return;
        used[word.id] = true;
        chosen.push(word);
      });
    }
    chosen = shuffle(chosen).slice(0, QUIZ_LENGTH);
    return chosen.map(function (word) {
      var unique = [];
      shuffle(pool).forEach(function (candidate) {
        if (candidate.id === word.id || candidate.m === word.m) return;
        if (unique.indexOf(candidate.m) < 0) unique.push(candidate.m);
      });
      var distractors = unique.slice(0, 3);
      var options = shuffle([word.m].concat(distractors)).map(function (meaning) {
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
      questions: questions,
      idx: 0,
      correct: 0,
      combo: 0,
      bestCombo: 0,
      xp: 0,
      xpBefore: state.profile.xp,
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
    applyWordRating(question.word.id, isCorrect ? 'know' : 'again');
    var comboBonus = isCorrect ? Math.min(quiz.combo, 5) * 2 : 0;
    var xp = isCorrect ? 12 + comboBonus : 0;
    if (xp) {
      gainXP(xp);
      quiz.xp += xp;
      showXpFloat(xp, button);
    }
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
    if (!quiz) return;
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
      correct: quiz.correct,
      total: quiz.questions.length,
      time: Date.now() - quiz.started,
      badgesBefore: quiz.badgesBefore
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
    var level = state.profile.level;
    var pool = WORDS.filter(function (word) { return word.lv === level; });
    var learned = shuffle(pool.filter(function (word) {
      var p = state.words[word.id];
      return p && p.seen > 0;
    }));
    var fresh = shuffle(pool.filter(function (word) {
      return !state.words[word.id] || !state.words[word.id].seen;
    }));
    return learned.concat(fresh).slice(0, SPELL_LENGTH);
  }

  function beginSpell() {
    ensureToday();
    var questions = buildSpellQuestions();
    if (!questions.length) {
      toast('词库里暂时没有可拼写的单词。', { icon: '📚' });
      return;
    }
    runtime.spell = {
      questions: questions,
      idx: 0,
      correct: 0,
      combo: 0,
      xp: 0,
      xpBefore: state.profile.xp,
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
    applyWordRating(word.id, isCorrect ? 'know' : 'again');
    var feedback = $('#spellFeedback');
    var xp = 0;
    if (isCorrect) {
      spell.correct++;
      spell.combo++;
      var base = Math.max(6, 15 - spell.hints * 4);
      var comboBonus = Math.min(spell.combo, 4) * 2;
      xp = base + comboBonus;
      gainXP(xp);
      spell.xp += xp;
      feedback.className = 'spell-feedback is-correct';
      feedback.textContent = '拼写正确，+ ' + xp + ' XP' + (spell.hints ? '（已扣除提示消耗）' : '');
      $('#spellCheckBtn').textContent = '已检查';
      Sound.correct();
      haptic(10);
      showXpFloat(xp, input);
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
    if (!spell) return;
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
    gainXP(8);
    saveState();
    checkQuests();
    checkBadges();
    var data = {
      xp: Math.max(spell.xp, state.profile.xp - spell.xpBefore),
      correct: spell.correct,
      total: spell.questions.length,
      time: Date.now() - spell.started,
      badgesBefore: spell.badgesBefore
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
      sub = '认识了 ' + data.correct + ' 个词，其余的会在合适的时候再出现。';
    } else if (kind === 'quiz') {
      sub = '答对 ' + data.correct + ' / ' + data.total + ' 题，答错的词已经放进复习队列。';
    } else {
      sub = '拼对 ' + data.correct + ' / ' + data.total + ' 个词，手写记忆比眼熟更牢。';
    }

    $('#summaryKicker').textContent = kicker;
    $('#summaryTitle').textContent = title;
    $('#summarySub').textContent = sub;
    $('#summaryXp').textContent = '+' + data.xp;
    $('#summaryCorrect').textContent = data.correct + '/' + data.total;
    $('#summaryTime').textContent = formatClock(data.time || 0);
    $('#summaryContinue').innerHTML = (kind === 'learn' ? '再练一组' : kind === 'quiz' ? '再闯一关' : '再拼一组') + ' ' + ICON('refresh');
    $('#summaryHome').textContent = '回到首页';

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
        return '<div class="summary-badge-line"><span>' + badge.emoji + '</span>解锁成就「' + badge.name + '」</div>';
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
    if (todayCount() < goal) state.today.goalHit = false;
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
    $('#navEngineTabs').addEventListener('click', function (event) {
      var button = event.target.closest('button[data-engine]');
      if (button) setNavEngine(button.getAttribute('data-engine'));
    });
    $('#navSearchForm').addEventListener('submit', function (event) {
      event.preventDefault();
      submitNavSearch();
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
    window.addEventListener('beforeunload', saveState);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        if (state.today.date !== todayKey()) {
          ensureToday();
          if (runtime.view === 'home') renderHome();
        }
      }
    });
    window.setInterval(function () {
      if (state.today.date !== todayKey() && !runtime.learn && !runtime.quiz && !runtime.spell) {
        ensureToday();
        if (runtime.view === 'home') renderHome();
        if (runtime.view === 'achievements') renderAchievements();
      }
    }, 60000);
  }


  // ─────────────────────────────────────────────────────
  // Hidden developer navigation center
  // ─────────────────────────────────────────────────────
  function renderNavLinks() {
    var grid = $('#navGrid');
    if (!grid) return;
    grid.innerHTML = NAV_LINKS.map(function (item) {
      return '<a class="nav-tile" href="' + item.url + '" target="_blank" rel="noopener noreferrer" aria-label="打开 ' + item.name + '">' +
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
        openNavCenter();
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
    bindDevAccess();
    renderSettings();
    var initial = (location.hash || '').replace('#', '');
    if (['home', 'library', 'achievements'].indexOf(initial) < 0) initial = 'home';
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