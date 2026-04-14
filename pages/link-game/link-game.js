// pages/link-game/link-game.js
const LEVEL_CONFIG = [
  { rows: 4, cols: 4, target: 10, label: '凑10', shuffles: 5 },
  { rows: 4, cols: 6, target: 20, label: '凑20', shuffles: 4 },
  { rows: 6, cols: 6, target: 100, label: '凑100', shuffles: 3 },
];

Page({
  data: {
    gameState: 'start',
    selectedLevel: 0,
    score: 0,
    remain: 0,
    shuffleLeft: 5,
    displayBoard: [],
    hintText: '',
    progressWidth: 100,
    canvasWidth: 0,
    canvasHeight: 0,
    target: 10,
  },

  _board: [],
  _rows: 0,
  _cols: 0,
  _total: 0,
  _target: 10,
  _selected: null,
  _hintTimer: null,
  _lineCtx: null,
  _cellPx: 58,

  selectLevel(e) {
    const level = Number(e.currentTarget.dataset.level);
    this.setData({ selectedLevel: level });
  },

  goBackPage() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack({ delta: 1 });
      return;
    }
    wx.reLaunch({ url: '/pages/explore/explore' });
  },

  backToStart() {
    this._clearHintTimer();
    this.setData({ gameState: 'start', hintText: '' });
  },

  startGame() {
    this._clearHintTimer();
    const lvl = LEVEL_CONFIG[this.data.selectedLevel];
    this._rows = lvl.rows + 2;
    this._cols = lvl.cols + 2;
    this._total = lvl.rows * lvl.cols;
    this._target = lvl.target;
    this._selected = null;

    this._initBoard(lvl);
    this._shuffleBoard();

    const sysInfo = wx.getSystemInfoSync();
    const ratio = sysInfo.windowWidth / 750;
    this._cellPx = Math.round(116 * ratio);

    const boardPx = {
      w: lvl.cols * this._cellPx + Math.round(32 * ratio),
      h: lvl.rows * this._cellPx + Math.round(32 * ratio),
    };

    this.setData({
      gameState: 'playing',
      score: 0,
      remain: this._total,
      shuffleLeft: lvl.shuffles,
      hintText: '',
      progressWidth: 100,
      canvasWidth: boardPx.w,
      canvasHeight: boardPx.h,
      target: lvl.target,
      displayBoard: this._buildDisplayBoard(),
    });

    wx.nextTick(() => {
      this._initCanvas(boardPx.w, boardPx.h);
    });
  },

  _initBoard(lvl) {
    const rows = this._rows;
    const cols = this._cols;
    const target = lvl.target;
    const innerCount = lvl.rows * lvl.cols;

    const items = [];
    for (let i = 0; i < innerCount / 2; i++) {
      const a = this._rand(1, target - 1);
      const b = target - a;
      items.push(a, b);
    }

    this._board = [];
    let itemIdx = 0;
    for (let r = 0; r < rows; r++) {
      this._board.push([]);
      for (let c = 0; c < cols; c++) {
        const isBorder = (r === 0 || r === rows - 1 || c === 0 || c === cols - 1);
        if (isBorder) {
          this._board[r].push({ row: r, col: c, isEmpty: true, isBorder: true, num: 0 });
        } else {
          this._board[r].push({
            row: r,
            col: c,
            isEmpty: false,
            isBorder: false,
            num: items[itemIdx++],
            selected: false,
            matched: false,
          });
        }
      }
    }
  },

  _shuffleBoard() {
    const rows = this._rows;
    const cols = this._cols;
    const count = (rows - 2) * (cols - 2);
    for (let i = 0; i < count * 8; i++) {
      const r1 = this._rand(1, rows - 2);
      const c1 = this._rand(1, cols - 2);
      const r2 = this._rand(1, rows - 2);
      const c2 = this._rand(1, cols - 2);
      const a = this._board[r1][c1];
      const b = this._board[r2][c2];
      const tmp = a.num;
      a.num = b.num;
      b.num = tmp;
      const tmpE = a.isEmpty;
      a.isEmpty = b.isEmpty;
      b.isEmpty = tmpE;
    }
  },

  shuffleBoard() {
    if (this.data.shuffleLeft <= 0) {
      this._showHint('没有重排次数了 😢');
      return;
    }
    this._shuffleBoard();
    this.setData({
      shuffleLeft: this.data.shuffleLeft - 1,
      displayBoard: this._buildDisplayBoard(),
    });
    wx.vibrateShort({ type: 'light' });
  },

  showHint() {
    const pair = this._findAnyMatch();
    if (!pair) {
      this._showHint('没有可消的了，试试重排 🔀');
      return;
    }
    const board = this._board;
    board[pair[0].row][pair[0].col].selected = true;
    board[pair[1].row][pair[1].col].selected = true;
    this.setData({ displayBoard: this._buildDisplayBoard() });

    setTimeout(() => {
      board[pair[0].row][pair[0].col].selected = false;
      board[pair[1].row][pair[1].col].selected = false;
      this.setData({ displayBoard: this._buildDisplayBoard() });
    }, 1200);
  },

  onCellTap(e) {
    const { row, col } = e.currentTarget.dataset;
    const r = parseInt(row, 10);
    const c = parseInt(col, 10);
    const cell = this._board[r][c];

    if (cell.isEmpty) return;

    if (!this._selected) {
      cell.selected = true;
      this._selected = { row: r, col: c };
      this.setData({ displayBoard: this._buildDisplayBoard() });
      return;
    }

    if (this._selected.row === r && this._selected.col === c) {
      cell.selected = false;
      this._selected = null;
      this.setData({ displayBoard: this._buildDisplayBoard() });
      return;
    }

    const prev = this._board[this._selected.row][this._selected.col];
    const sumOk = (prev.num + cell.num === this._target);

    if (!sumOk) {
      prev.selected = false;
      cell.selected = true;
      this._selected = { row: r, col: c };
      this._showHint(`${prev.num} + ${cell.num} = ${prev.num + cell.num}，不够 ${this._target} 哦 🤔`);
      this.setData({ displayBoard: this._buildDisplayBoard() });
      return;
    }

    const points = this._canLink(this._selected.col, this._selected.row, c, r);
    if (points) {
      this._doMatch(prev, cell, points);
    } else {
      this._showHint('连不上哦，绕一下 👀');
      prev.selected = false;
      cell.selected = true;
      this._selected = { row: r, col: c };
      this.setData({ displayBoard: this._buildDisplayBoard() });
    }
  },

  _doMatch(a, b, points) {
    wx.vibrateShort({ type: 'medium' });
    this._drawLine(points);

    a.matched = true;
    b.matched = true;
    a.selected = false;
    b.selected = false;
    this._selected = null;
    this.setData({ displayBoard: this._buildDisplayBoard() });

    setTimeout(() => {
      a.isEmpty = true;
      a.matched = false;
      a.num = 0;
      b.isEmpty = true;
      b.matched = false;
      b.num = 0;

      const remain = this.data.remain - 2;
      const score = this.data.score + 10 + (points.length - 2) * 5;
      const progressWidth = Math.round((remain / this._total) * 100);

      this.setData({
        remain,
        score,
        progressWidth,
        displayBoard: this._buildDisplayBoard(),
        hintText: '',
      });

      if (remain === 0) {
        setTimeout(() => this.setData({ gameState: 'win' }), 400);
      }
    }, 400);
  },

  _buildDisplayBoard() {
    const result = [];
    for (let r = 1; r < this._rows - 1; r++) {
      const row = [];
      for (let c = 1; c < this._cols - 1; c++) {
        const cell = this._board[r][c];
        row.push({
          row: r,
          col: c,
          isEmpty: cell.isEmpty,
          num: cell.num,
          selected: cell.selected || false,
          matched: cell.matched || false,
        });
      }
      result.push(row);
    }
    return result;
  },

  _canLink(x1, y1, x2, y2) {
    if (x1 === x2) {
      if (Math.abs(y1 - y2) === 1) return [[x1, y1], [x2, y2]];
      if (this._isColEmpty(x1, y1 < y2 ? y1 : y2, y1 < y2 ? y2 : y1)) return [[x1, y1], [x2, y2]];
      for (let dx = 1; x1 + dx < this._cols; dx++) {
        if (!this._board[y1][x1 + dx].isEmpty) break;
        if (!this._board[y2][x2 + dx].isEmpty) break;
        if (this._isColEmpty(x1 + dx, Math.min(y1, y2), x1 + dx, Math.max(y1, y2))) {
          return [[x1, y1], [x1 + dx, y1], [x1 + dx, y2], [x2, y2]];
        }
      }
      for (let dx = 1; x1 - dx >= 0; dx++) {
        if (!this._board[y1][x1 - dx].isEmpty) break;
        if (!this._board[y2][x2 - dx].isEmpty) break;
        if (this._isColEmpty(x1 - dx, Math.min(y1, y2), x1 - dx, Math.max(y1, y2))) {
          return [[x1, y1], [x1 - dx, y1], [x1 - dx, y2], [x2, y2]];
        }
      }
    }

    if (y1 === y2) {
      if (Math.abs(x1 - x2) === 1) return [[x1, y1], [x2, y2]];
      if (this._isRowEmpty(Math.min(x1, x2), y1, Math.max(x1, x2), y1)) return [[x1, y1], [x2, y2]];
      for (let dy = 1; y1 + dy < this._rows; dy++) {
        if (!this._board[y1 + dy][x1].isEmpty) break;
        if (!this._board[y2 + dy][x2].isEmpty) break;
        if (this._isRowEmpty(Math.min(x1, x2), y1 + dy, Math.max(x1, x2), y1 + dy)) {
          return [[x1, y1], [x1, y1 + dy], [x2, y1 + dy], [x2, y2]];
        }
      }
      for (let dy = 1; y1 - dy >= 0; dy++) {
        if (!this._board[y1 - dy][x1].isEmpty) break;
        if (!this._board[y2 - dy][x2].isEmpty) break;
        if (this._isRowEmpty(Math.min(x1, x2), y1 - dy, Math.max(x1, x2), y1 - dy)) {
          return [[x1, y1], [x1, y1 - dy], [x2, y1 - dy], [x2, y2]];
        }
      }
    }

    if (this._isRowEmpty(Math.min(x1, x2), y1, Math.max(x1, x2), y1) && this._board[y1][x2].isEmpty) {
      if (this._isColEmpty(x2, Math.min(y1, y2), x2, Math.max(y1, y2))) return [[x1, y1], [x2, y1], [x2, y2]];
    }
    if (this._isColEmpty(x1, Math.min(y1, y2), x1, Math.max(y1, y2)) && this._board[y2][x1].isEmpty) {
      if (this._isRowEmpty(Math.min(x1, x2), y2, Math.max(x1, x2), y2)) return [[x1, y1], [x1, y2], [x2, y2]];
    }

    if (x1 !== x2 && y1 !== y2) {
      for (let i = x1 + 1; i < this._cols; i++) {
        if (!this._board[y1][i].isEmpty) break;
        if (
          this._isColEmpty(i, Math.min(y1, y2), i, Math.max(y1, y2))
          && this._isRowEmpty(Math.min(i, x2), y2, Math.max(i, x2), y2)
          && this._board[y2][i].isEmpty
        ) {
          return [[x1, y1], [i, y1], [i, y2], [x2, y2]];
        }
      }
      for (let i = x1 - 1; i >= 0; i--) {
        if (!this._board[y1][i].isEmpty) break;
        if (
          this._isColEmpty(i, Math.min(y1, y2), i, Math.max(y1, y2))
          && this._isRowEmpty(Math.min(i, x2), y2, Math.max(i, x2), y2)
          && this._board[y2][i].isEmpty
        ) {
          return [[x1, y1], [i, y1], [i, y2], [x2, y2]];
        }
      }
      for (let j = y1 + 1; j < this._rows; j++) {
        if (!this._board[j][x1].isEmpty) break;
        if (
          this._isRowEmpty(Math.min(x1, x2), j, Math.max(x1, x2), j)
          && this._isColEmpty(x2, Math.min(j, y2), x2, Math.max(j, y2))
          && this._board[j][x2].isEmpty
        ) {
          return [[x1, y1], [x1, j], [x2, j], [x2, y2]];
        }
      }
      for (let j = y1 - 1; j >= 0; j--) {
        if (!this._board[j][x1].isEmpty) break;
        if (
          this._isRowEmpty(Math.min(x1, x2), j, Math.max(x1, x2), j)
          && this._isColEmpty(x2, Math.min(j, y2), x2, Math.max(j, y2))
          && this._board[j][x2].isEmpty
        ) {
          return [[x1, y1], [x1, j], [x2, j], [x2, y2]];
        }
      }
    }

    return null;
  },

  _isRowEmpty(x1, y, x2) {
    for (let c = x1 + 1; c < x2; c++) {
      if (!this._board[y][c].isEmpty) return false;
    }
    return true;
  },

  _isColEmpty(x, y1, _x2, y2) {
    for (let r = y1 + 1; r < y2; r++) {
      if (!this._board[r][x].isEmpty) return false;
    }
    return true;
  },

  _findAnyMatch() {
    const board = this._board;
    const target = this._target;
    const cells = [];
    for (let r = 1; r < this._rows - 1; r++) {
      for (let c = 1; c < this._cols - 1; c++) {
        if (!board[r][c].isEmpty) cells.push({ row: r, col: c, num: board[r][c].num });
      }
    }
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        if (cells[i].num + cells[j].num === target) {
          const pts = this._canLink(cells[i].col, cells[i].row, cells[j].col, cells[j].row);
          if (pts) return [cells[i], cells[j]];
        }
      }
    }
    return null;
  },

  _initCanvas(w, h) {
    const query = wx.createSelectorQuery();
    query.select('#lineCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getSystemInfoSync().pixelRatio;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
      this._lineCtx = ctx;
      this._lineCanvas = canvas;
      this._lineCanvasW = w;
      this._lineCanvasH = h;
    });
  },

  _drawLine(points) {
    const ctx = this._lineCtx;
    if (!ctx) return;

    const cellPx = this._cellPx;
    const padPx = Math.round(16 * (wx.getSystemInfoSync().windowWidth / 750));
    const toPixel = (x, y) => {
      const px = (x - 1) * cellPx + cellPx / 2 + padPx;
      const py = (y - 1) * cellPx + cellPx / 2 + padPx;
      return [px, py];
    };

    ctx.clearRect(0, 0, this._lineCanvasW, this._lineCanvasH);
    ctx.beginPath();
    ctx.strokeStyle = '#FF4D8D';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.8;
    ctx.setLineDash([10, 5]);

    const [sx, sy] = toPixel(points[0][0], points[0][1]);
    ctx.moveTo(sx, sy);
    for (let i = 1; i < points.length; i++) {
      const [px, py] = toPixel(points[i][0], points[i][1]);
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    setTimeout(() => {
      if (this._lineCtx) {
        ctx.clearRect(0, 0, this._lineCanvasW, this._lineCanvasH);
      }
    }, 450);
  },

  _rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  _showHint(text) {
    this._clearHintTimer();
    this.setData({ hintText: text });
    this._hintTimer = setTimeout(() => {
      this.setData({ hintText: '' });
    }, 2000);
  },

  _clearHintTimer() {
    if (this._hintTimer) {
      clearTimeout(this._hintTimer);
      this._hintTimer = null;
    }
  },

  onUnload() {
    this._clearHintTimer();
  },
});
