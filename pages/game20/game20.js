// pages/game20/game20.js
Page({
  data: {
    grid: [],        // 二维数组，每格 {num, color, removed}
    ROWS: 5,
    COLS: 8,
    selected: null,  // {r, c}
    score: 0,
    moves: 0,
    gameOver: false,
    win: false,
  },

  onLoad() {
    this.initGame();
  },

  saveRecord(score, moves) {
    const records = wx.getStorageSync('gameRecords') || [];
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    records.unshift({ score, moves, date: dateStr });
    if (records.length > 20) records.pop();
    wx.setStorageSync('gameRecords', records);
  },

  initGame() {
    const { ROWS, COLS } = this.data;
    const total = ROWS * COLS;
    const pairs = total / 2;
    const numbers = [];

    for (let i = 0; i < pairs; i++) {
      const num = Math.floor(Math.random() * 19) + 1;
      numbers.push(num, num);
    }

    // 随机打乱
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    const colors = ['#e53935', '#f5a623', '#7ed321', '#1e88e5', '#9c27b0', '#ff7043', '#00bcd4', '#795548'];
    const grid = [];
    let idx = 0;
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        row.push({
          num: numbers[idx],
          color: colors[Math.floor(Math.random() * colors.length)],
          removed: false,
        });
        idx++;
      }
      grid.push(row);
    }

    this.setData({
      grid,
      selected: null,
      score: 0,
      moves: 0,
      gameOver: false,
      win: false,
    });
  },

  onCellTap(e) {
    if (this.data.gameOver) return;
    const { r, c } = e.currentTarget.dataset;
    const cell = this.data.grid[r][c];
    if (cell.removed) return;

    const { selected } = this.data;
    if (!selected) {
      // 第一次选中
      this.setData({ selected: { r, c } });
    } else if (selected.r === r && selected.c === c) {
      // 点击同一格，取消选中
      this.setData({ selected: null });
    } else {
      // 第二次选中，检查是否为20
      const first = this.data.grid[selected.r][selected.c];
      if (first.num + cell.num === 20) {
        // 匹配成功，消除
        const grid = this.data.grid;
        grid[selected.r][selected.c].removed = true;
        grid[r][c].removed = true;
        const score = this.data.score + 10;
        const moves = this.data.moves + 1;
        const newSelected = null;
        // 检查是否全部消除
        const allRemoved = grid.flat().every(g => g.removed);
        this.setData({
          grid,
          selected: newSelected,
          score,
          moves,
          gameOver: allRemoved,
          win: allRemoved,
        });
        if (allRemoved) this.saveRecord(score, moves);
      } else {
        // 不匹配，选中新格
        this.setData({ selected: { r, c }, moves: this.data.moves + 1 });
      }
    }
  },

  onReset() {
    this.initGame();
  },

  onHint() {
    if (this.data.gameOver) return;
    const grid = this.data.grid;
    const { ROWS, COLS } = this.data;
    for (let r1 = 0; r1 < ROWS; r1++) {
      for (let c1 = 0; c1 < COLS; c1++) {
        if (grid[r1][c1].removed) continue;
        for (let r2 = 0; r2 < ROWS; r2++) {
          for (let c2 = 0; c2 < COLS; c2++) {
            if (r1 === r2 && c1 === c2) continue;
            if (grid[r2][c2].removed) continue;
            if (grid[r1][c1].num + grid[r2][c2].num === 20) {
              this.setData({ selected: { r: r1, c: c1 } });
              return;
            }
          }
        }
      }
    }
  },
});
