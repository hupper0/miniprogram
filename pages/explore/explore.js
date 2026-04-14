// pages/explore/explore.js
const FEATURED = [
  {
    id: 'game20',
    name: '凑20挑战',
    tag: '极速心算训练',
    bg: 'linear-gradient(135deg, #FF6B6B 0%, #FF4757 100%)',
  },
  {
    id: 'cube',
    name: '正方形数块',
    tag: '多维空间探索',
    bg: 'linear-gradient(135deg, #4ECDC4 0%, #1E88E5 100%)',
  },
  {
    id: 'count',
    name: '数数训练',
    tag: '数感基础巩固',
    bg: 'linear-gradient(135deg, #56C596 0%, #3DB87A 100%)',
  },
  {
    id: 'pattern',
    name: '找规律',
    tag: '逻辑推理风暴',
    bg: 'linear-gradient(135deg, #FDCB6E 0%, #F39C12 100%)',
  },
];

const MODULES = [
  { id: 'math', icon: '/assets/game_icons/module1.png' },
  { id: 'plane', icon: '/assets/game_icons/module2.png' },
  { id: 'space', icon: '/assets/game_icons/module3.png' },
  { id: 'logic', icon: '/assets/game_icons/module4.png' },
];

Page({
  data: {
    featured: FEATURED,
    modules: MODULES,
  },

  onLoad() {
    this.loadScores();
  },

  onShow() {
    this.loadScores();
  },

  loadScores() {
    const scores = wx.getStorageSync('gameScores') || {};
    const featured = FEATURED.map(g => ({ ...g, score: scores[g.id] || 0 }));
    const modules = MODULES.map(m => ({
      ...m,
      games: [],
    }));
    this.setData({ featured, modules });
  },

  goGame(e) {
    const id = e.currentTarget.dataset.id;
    if (id === 'count') {
      wx.navigateTo({ url: '/pages/link-game/link-game' });
      return;
    }
    wx.navigateTo({ url: `/pages/game/game?id=${id}` });
  },

  onModuleTap(e) {
    const { id } = e.currentTarget.dataset;
    const module = this.data.modules.find(m => m.id === id);
    if (!module) return;
    wx.showToast({
      title: module.name + '模块',
      icon: 'none',
    });
  },
});
