// pages/challenge/challenge.js
const ENCOURAGEMENTS = [
  '太棒了！你已经连续坚持了 {n} 天，继续加油！',
  '你真是个数学小天才，每天都在进步！🌟',
  '坚持就是力量，{n} 天的努力让你更聪明！',
  '数学探险家的道路越走越远，第 {n} 天！',
];

Page({
  data: {
    streak: 0,
    totalGames: 0,
    petLevel: 1,
    petExp: 0,
    todayTasks: [],
    allDone: false,
    unlockedSkin: null,
    encouragement: '',
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const streak = wx.getStorageSync('challengeStreak') || 0;
    const totalGames = wx.getStorageSync('gameRecords')?.length || 0;
    const petExp = wx.getStorageSync('petExp') || 0;
    const petLevel = Math.floor(petExp / 100) + 1;
    const todayTasks = this.getTodayTasks();
    const allDone = todayTasks.every(t => t.done);
    const encouragement = this.getEncouragement(streak);

    let unlockedSkin = null;
    if (streak >= 7) unlockedSkin = '深海主题';

    this.setData({ streak, totalGames, petLevel, petExp, todayTasks, allDone, unlockedSkin, encouragement });
  },

  getTodayTasks() {
    const records = wx.getStorageSync('gameRecords') || [];
    const today = new Date().toDateString();
    const todayRecords = records.filter(r => new Date(r.date).toDateString() === today);
    const taskDefs = [
      { label: '完成1个游戏', icon: '🎮', target: 1, done: 0 },
      { label: '获得50分以上', icon: '⭐', target: 50, done: 0 },
      { label: '闯关挑战3次', icon: '🏆', target: 3, done: 0 },
    ];

    taskDefs[0].done = todayRecords.length;
    taskDefs[1].done = todayRecords.reduce((s, r) => s + r.score, 0);
    taskDefs[2].done = todayRecords.length;

    return taskDefs.map(t => ({
      ...t,
      done: Math.min(t.done, t.target),
      progress: Math.round((Math.min(t.done, t.target) / t.target) * 100),
    }));
  },

  getEncouragement(streak) {
    if (!streak) return '';
    const idx = (streak - 1) % ENCOURAGEMENTS.length;
    return ENCOURAGEMENTS[idx].replace('{n}', streak);
  },

  goGame() {
    wx.navigateTo({ url: '/pages/game/game?id=game20' });
  },

  onShareAppMessage() {},
});
