// pages/parents/parents.js
const GROWTH_TIPS = [
  { label: '本周进步最大', icon: '📈', field: 'math', color: '#2E7D32', tip: '数感能力提升了 15%' },
  { label: '建议加强', icon: '🎯', field: 'space', color: '#7B1FA2', tip: '空间想象力可以多练习' },
  { label: '继续保持', icon: '🧩', field: 'logic', color: '#FFD700', tip: '逻辑思维稳定，继续保持' },
];

const LABELS = ['数感', '平面', '空间', '逻辑', '表达'];

Page({
  data: {
    radarPoints: [],
    radarLabels: [],
    growthTips: GROWTH_TIPS,
    leaderboard: [],
    encouragements: [],
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  calcRadar() {
    const scores = wx.getStorageSync('gameScores') || {};
    const gameMap = { game20: 'math', count: 'math', compare: 'math', shape: 'plane', symmetry: 'plane', cube: 'space', fold: 'space', pattern: 'logic', order: 'logic' };
    const raw = { math: 0, plane: 0, space: 0, logic: 0, expression: 0 };
    Object.entries(scores).forEach(([id, score]) => {
      const field = gameMap[id];
      if (field) raw[field] = Math.min(100, raw[field] + score * 2);
    });
    const keys = ['math', 'plane', 'space', 'logic', 'expression'];
    keys.forEach(k => { if (raw[k] === 0) raw[k] = 30 + Math.floor(Math.random() * 20); });

    const cx = 50, cy = 50, r = 36;
    const points = keys.map((k, i) => {
      const angle = (i / keys.length) * 2 * Math.PI - Math.PI / 2;
      const val = (raw[k] || 0) / 100;
      return {
        x: (cx + r * val * Math.cos(angle)).toFixed(1),
        y: (cy + r * val * Math.sin(angle)).toFixed(1),
      };
    });
    const labels = keys.map((k, i) => {
      const angle = (i / keys.length) * 2 * Math.PI - Math.PI / 2;
      const dist = r + 10;
      return {
        lx: (cx + dist * Math.cos(angle)).toFixed(1),
        ly: (cy + dist * Math.sin(angle)).toFixed(1),
        text: LABELS[i],
      };
    });
    return { points, labels };
  },

  loadData() {
    const records = wx.getStorageSync('gameRecords') || [];
    const totalScore = records.reduce((s, r) => s + r.score, 0);
    const { points, labels } = this.calcRadar();

    const encouragements = records.slice(0, 3).map((r, i) => {
      const msgs = ['你真是个数学小天才！💯', '太厉害了，思维越来越敏捷！🚀', '坚持练习，你是最棒的！🌟'];
      return { text: msgs[i] || msgs[0], date: r.date };
    });

    const board = [
      { rank: 1, name: '小明', score: 1250, self: false },
      { rank: 2, name: '天天', score: 1180, self: false },
      { rank: 3, name: '豆豆', score: 1050, self: false },
      { rank: 4, name: '我', score: totalScore, self: true },
    ].sort((a, b) => b.score - a.score).map((u, i) => ({ ...u, rank: i + 1 }));

    this.setData({ radarPoints: points, radarLabels: labels, encouragements, leaderboard: board });
  },

  onShare() {
    wx.showShareMenu({ withShareTicket: true });
  },
});
