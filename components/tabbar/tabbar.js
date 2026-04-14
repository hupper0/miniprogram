Component({
  properties: {
    current: {
      type: Number,
      value: 0,
    },
  },

  data: {
    tabs: [
      { label: '探险森林', icon: '🌲', path: '/pages/explore/explore' },
      { label: '闯关挑战', icon: '🏆', path: '/pages/challenge/challenge' },
      { label: '家长驿站', icon: '🏠', path: '/pages/parents/parents' },
    ],
  },

  methods: {
    onTab(e) {
      const { index } = e.currentTarget.dataset;
      const path = this.data.tabs[index].path;
      wx.reLaunch({ url: path });
    },
  },
});
