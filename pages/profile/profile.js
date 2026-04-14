// pages/profile/profile.js
Page({
  data: {
    userInfo: {
      avatar: '',
      nickname: '未登录',
      desc: '点击登录',
    },
    isLoggedIn: false,
    stats: {
      notes: 0,
      todos: 0,
    },
    gameRecords: [],
    menus: [
      { icon: '📝', label: '我的笔记', value: 'notes' },
      { icon: '📋', label: '我的待办', value: 'todos' },
      { icon: '🎮', label: '凑20游戏', value: 'game' },
      { icon: '⚙️', label: '设置', value: 'settings' },
    ],
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const userInfo = wx.getStorageSync('userInfo') || {
      avatar: '',
      nickname: '未登录',
      desc: '点击登录',
    };
    const notes = wx.getStorageSync('notes') || [];
    const todos = wx.getStorageSync('todos') || [];
    const gameRecords = wx.getStorageSync('gameRecords') || [];
    this.setData({
      userInfo,
      isLoggedIn: !!userInfo.avatar,
      stats: {
        notes: notes.length,
        todos: todos.length,
      },
      gameRecords,
    });
  },

  onLogin() {
    wx.showToast({ title: '登录功能开发中', icon: 'none' });
  },

  onMenuTap(e) {
    const { value } = e.currentTarget.dataset;
    const urlMap = {
      notes: '/pages/notes/notes',
      todos: '/pages/todo/todo',
      game: '/pages/game/game?id=game20',
    };
    if (urlMap[value]) {
      wx.reLaunch({ url: urlMap[value] });
    } else {
      wx.showToast({ title: '功能开发中', icon: 'none' });
    }
  },

  onDeleteRecord(e) {
    const { index } = e.currentTarget.dataset;
    const gameRecords = wx.getStorageSync('gameRecords') || [];
    gameRecords.splice(index, 1);
    wx.setStorageSync('gameRecords', gameRecords);
    this.setData({ gameRecords });
  },

  onClearRecords() {
    wx.showModal({
      title: '清空记录',
      content: '确定清空所有游戏记录？',
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync('gameRecords', []);
          this.setData({ gameRecords: [] });
        }
      },
    });
  },
});
