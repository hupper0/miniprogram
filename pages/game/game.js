// pages/game/game.js
const SHAPES = [
  { name: '圆形', emoji: '⭕', options: ['圆形', '方形', '三角形', '星形'] },
  { name: '方形', emoji: '🟦', options: ['圆形', '方形', '三角形', '星形'] },
  { name: '三角形', emoji: '🔺', options: ['圆形', '方形', '三角形', '星形'] },
  { name: '星形', emoji: '⭐', options: ['圆形', '方形', '三角形', '星形'] },
  { name: '菱形', emoji: '🔷', options: ['圆形', '菱形', '长方形', '椭圆'] },
  { name: '长方形', emoji: '▬', options: ['圆形', '菱形', '长方形', '椭圆'] },
];

const PATTERNS = [
  { seq: [2, 4, 6, 8, '?'], answer: 10, options: [9, 10, 11, 12] },
  { seq: [1, 3, 5, 7, '?'], answer: 9, options: [8, 9, 10, 11] },
  { seq: [3, 6, 9, 12, '?'], answer: 15, options: [14, 15, 16, 18] },
  { seq: [5, 10, 15, 20, '?'], answer: 25, options: [22, 24, 25, 30] },
  { seq: [1, 1, 2, 3, 5, '?'], answer: 8, options: [7, 8, 9, 11] },
  { seq: [10, 8, 6, 4, '?'], answer: 2, options: [1, 2, 3, 0] },
  { seq: [1, 4, 9, 16, '?'], answer: 25, options: [20, 24, 25, 36] },
  { seq: [2, 5, 10, 17, '?'], answer: 26, options: [24, 25, 26, 28] },
];

const CUBE_TEMPLATES = [
  { blocks: 4, layout: [[1],[1,1],[1,1,1],[1,1,1,1]] },
  { blocks: 6, layout: [[1,1],[1,1,1],[1,1]] },
  { blocks: 5, layout: [[1],[1,1],[1,1,1]] },
  { blocks: 8, layout: [[1,1],[1,1],[1,1],[1,1]] },
  { blocks: 7, layout: [[1,1,1],[1,1,1],[1,1]] },
  { blocks: 9, layout: [[1,1,1],[1,1,1],[1,1,1]] },
];

Page({
  data: {
    gameId: 'game20',
    gameTitle: '凑20',
    gameIcon: '🔢',
    // 凑20
    grid: [], selected: null, ROWS: 5, COLS: 8,
    // 数数
    dots: [], dotOptions: [], dotAnswer: 0, dotSelected: null, dotCorrect: null,
    dotTotal: 20, dotCurrent: 1, dotCorrectCount: 0, dotDifficulty: 'easy', dotShowResult: false,
    // 比大小
    compareA: 0, compareB: 0, compAnswer: null, compCorrect: null,
    // 图形
    shapeItem: null, shapeOptions: [], shapeSelected: null, shapeCorrect: null,
    // 规律
    patternItem: null, patternOptions: [], patternSelected: null, patternCorrect: null,
    // 方块
    cubeTemplate: null,
    // 通用
    score: 0, moves: 0, gameOver: false, win: false,
  },

  onLoad(query) {
    const id = query.id || 'game20';
    const titles = {
      game20: '凑20', count: '数数训练', compare: '比大小',
      shape: '图形识别', symmetry: '对称图形', cube: '正方体数块',
      fold: '折纸展开', pattern: '找规律', order: '排序推理',
    };
    const icons = {
      game20: '🔢', count: '🔢', compare: '⚖️',
      shape: '🔷', symmetry: '🦋', cube: '📦',
      fold: '📄', pattern: '🔗', order: '🔢',
    };
    const validIds = Object.keys(titles);
    const finalId = validIds.includes(id) ? id : 'game20';
    this.setData({ gameId: finalId, gameTitle: titles[finalId], gameIcon: icons[finalId] || '🎮' });
    this.initGame(finalId);
  },

  initGame(id) {
    switch (id) {
      case 'game20': this.initGame20(); break;
      case 'count': this.initCount(); break;
      case 'compare': this.initCompare(); break;
      case 'shape': this.initShape(); break;
      case 'pattern': this.initPattern(); break;
      case 'cube': this.initCube(); break;
      case 'symmetry': this.initSymmetry(); break;
      case 'fold': this.initFold(); break;
      default: this.initGame20();
    }
    if (id === 'count') {
      this.setData({ dotTotal: 20, dotCurrent: 1, dotCorrectCount: 0, score: 0, moves: 0, gameOver: false, win: false });
    }
  },

  // ─── 凑20 ───
  initGame20() {
    const { ROWS, COLS } = this.data;
    const pairs = (ROWS * COLS) / 2;
    const numbers = [];
    for (let i = 0; i < pairs; i++) {
      const n = Math.floor(Math.random() * 19) + 1;
      numbers.push(n, n);
    }
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }
    const colors = ['#e53935','#f5a623','#7ed321','#1e88e5','#9c27b0','#ff7043','#00bcd4','#795548'];
    const grid = [];
    let idx = 0;
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        row.push({ num: numbers[idx], color: colors[Math.floor(Math.random() * colors.length)], removed: false });
        idx++;
      }
      grid.push(row);
    }
    this.setData({ grid, selected: null, score: 0, moves: 0, gameOver: false, win: false });
  },

  onCellTap(e) {
    if (this.data.gameOver || this.data.gameId !== 'game20') return;
    const { r, c } = e.currentTarget.dataset;
    const grid = this.data.grid;
    if (!grid[r] || !grid[r][c] || grid[r][c].removed) return;
    const { selected } = this.data;
    if (!selected) {
      this.setData({ selected: { r, c } });
    } else if (selected.r === r && selected.c === c) {
      this.setData({ selected: null });
    } else {
      const first = grid[selected.r][selected.c];
      if (first.num + grid[r][c].num === 20) {
        grid[selected.r][selected.c].removed = true;
        grid[r][c].removed = true;
        const score = this.data.score + 10;
        const moves = this.data.moves + 1;
        const allRemoved = grid.flat().every(g => g.removed);
        this.setData({ grid, selected: null, score, moves, gameOver: allRemoved, win: allRemoved });
        if (allRemoved) this.saveRecord(score, moves);
      } else {
        this.setData({ selected: { r, c }, moves: this.data.moves + 1 });
      }
    }
  },

  onHint() {
    if (this.data.gameOver || this.data.gameId !== 'game20') return;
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

  // ─── 数数训练 ───
  initCount(difficulty) {
    const diff = difficulty || this.data.dotDifficulty || 'easy';
    const ranges = { easy: [3, 8], medium: [5, 12], hard: [8, 15] };
    const [min, max] = ranges[diff];
    const target = Math.floor(Math.random() * (max - min + 1)) + min;
    const dots = Array.from({ length: target }, (_, i) => i);
    const options = this.shuffle([target, target - 2, target + 2, target + 5].filter((v, i, a) => v > 0 && a.indexOf(v) === i).slice(0, 4));
    while (options.length < 4) options.push(options[options.length - 1] + 1);
    this.setData({ dots, dotOptions: this.shuffle(options), dotAnswer: target, dotSelected: null, dotCorrect: null, dotShowResult: false });
  },

  onDotSelect(e) {
    if (this.data.dotCorrect !== null) return;
    const val = e.currentTarget.dataset.val;
    const correct = val === this.data.dotAnswer;
    const newScore = correct ? this.data.score + 10 : this.data.score;
    const newMoves = this.data.moves + 1;
    const newCorrectCount = correct ? this.data.dotCorrectCount + 1 : this.data.dotCorrectCount;
    this.setData({ dotSelected: val, dotCorrect: correct, score: newScore, moves: newMoves, dotCorrectCount: newCorrectCount });
    if (correct) this.saveRecord(newScore, newMoves);
  },

  onDotNext() {
    const { dotCurrent, dotTotal, gameId, dotDifficulty } = this.data;
    if (dotCurrent >= dotTotal) {
      this.setData({ gameOver: true, win: true });
      this.saveRecord(this.data.score, this.data.moves);
    } else {
      this.setData({ dotCurrent: dotCurrent + 1 });
      this.initCount(dotDifficulty);
    }
  },

  onDotRetry() {
    this.initCount(this.data.dotDifficulty);
  },

  onDifficultySelect(e) {
    const diff = e.currentTarget.dataset.diff;
    this.setData({ dotDifficulty: diff, dotTotal: 20, dotCurrent: 1, dotCorrectCount: 0, score: 0, moves: 0, gameOver: false, win: false });
    this.initCount(diff);
  },

  // ─── 比大小 ───
  initCompare() {
    const a = Math.floor(Math.random() * 50) + 1;
    const b = Math.floor(Math.random() * 50) + 1;
    this.setData({ compareA: a, compareB: b, compAnswer: null, compCorrect: null, score: 0, moves: 0, gameOver: false, win: false });
  },

  onCompareSelect(e) {
    if (this.data.compCorrect !== null) return;
    const choice = e.currentTarget.dataset.choice;
    const { compareA, compareB } = this.data;
    const correct = (choice === 'gt' && compareA > compareB) || (choice === 'lt' && compareA < compareB) || (choice === 'eq' && compareA === compareB);
    this.setData({ compAnswer: choice, compCorrect: correct, score: correct ? this.data.score + 10 : this.data.score, moves: this.data.moves + 1 });
    if (correct) this.saveRecord(this.data.score + 10, this.data.moves + 1);
  },

  // ─── 图形识别 ───
  initShape() {
    const item = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const options = this.shuffle([item.name, ...SHAPES.filter(s => s.name !== item.name).map(s => s.name).slice(0, 3)]);
    this.setData({ shapeItem: item, shapeOptions: options, shapeSelected: null, shapeCorrect: null, score: 0, moves: 0, gameOver: false, win: false });
  },

  onShapeSelect(e) {
    if (this.data.shapeCorrect !== null) return;
    const val = e.currentTarget.dataset.val;
    const correct = val === this.data.shapeItem.name;
    this.setData({ shapeSelected: val, shapeCorrect: correct, score: correct ? this.data.score + 10 : this.data.score, moves: this.data.moves + 1 });
    if (correct) this.saveRecord(this.data.score + 10, this.data.moves + 1);
  },

  // ─── 找规律 ───
  initPattern() {
    const item = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    const options = this.shuffle(item.options);
    this.setData({ patternItem: item, patternOptions: options, patternSelected: null, patternCorrect: null, score: 0, moves: 0, gameOver: false, win: false });
  },

  onPatternSelect(e) {
    if (this.data.patternCorrect !== null) return;
    const val = e.currentTarget.dataset.val;
    const correct = val === this.data.patternItem.answer;
    this.setData({ patternSelected: val, patternCorrect: correct, score: correct ? this.data.score + 10 : this.data.score, moves: this.data.moves + 1 });
    if (correct) this.saveRecord(this.data.score + 10, this.data.moves + 1);
  },

  // ─── 正方体数块 ───
  initCube() {
    const tpl = CUBE_TEMPLATES[Math.floor(Math.random() * CUBE_TEMPLATES.length)];
    this.setData({ cubeTemplate: tpl, score: 0, moves: 0, gameOver: false, win: false });
  },

  onCubeSelect(e) {
    if (this.data.gameOver) return;
    const val = e.currentTarget.dataset.val;
    const correct = val === this.data.cubeTemplate.blocks;
    this.setData({ score: correct ? this.data.score + 10 : this.data.score, moves: this.data.moves + 1, gameOver: true, win: correct });
    if (correct) this.saveRecord(this.data.score + 10, this.data.moves + 1);
  },

  // ─── 对称图形 ───
  initSymmetry() {
    const axis = ['vertical', 'horizontal'][Math.floor(Math.random() * 2)];
    const shapes = ['🔺', '🟦', '🔷', '⬡', '◀', '▼'];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    this.setData({ symmetryShape: shape, symmetryAxis: axis, symmetryAnswer: null, symmetryCorrect: null, symmetryOptions: this.shuffle([axis, axis === 'vertical' ? 'horizontal' : 'vertical']), score: 0, moves: 0, gameOver: false, win: false });
  },

  onSymmetrySelect(e) {
    if (this.data.symmetryCorrect !== null) return;
    const val = e.currentTarget.dataset.val;
    const correct = val === this.data.symmetryAxis;
    this.setData({ symmetryAnswer: val, symmetryCorrect: correct, score: correct ? this.data.score + 10 : this.data.score, moves: this.data.moves + 1, gameOver: correct, win: correct });
    if (correct) this.saveRecord(this.data.score + 10, this.data.moves + 1);
  },

  // ─── 折纸展开 ───
  initFold() {
    const templates = [
      { folded: '◉', unfolded: ['◉', '◎', '◌', '○'], correct: 0 },
      { folded: '◉', unfolded: ['○', '◉', '◎', '◌'], correct: 1 },
      { folded: '◉', unfolded: ['◌', '○', '◉', '◎'], correct: 2 },
      { folded: '◉', unfolded: ['◎', '◌', '○', '◉'], correct: 3 },
    ];
    const tpl = templates[Math.floor(Math.random() * templates.length)];
    this.setData({ foldTemplate: tpl, score: 0, moves: 0, gameOver: false, win: false });
  },

  onFoldSelect(e) {
    if (this.data.gameOver) return;
    const val = e.currentTarget.dataset.val;
    const correct = val === this.data.foldTemplate.correct;
    this.setData({ foldAnswer: val, foldCorrect: correct, score: correct ? this.data.score + 10 : this.data.score, moves: this.data.moves + 1, gameOver: true, win: correct });
    if (correct) this.saveRecord(this.data.score + 10, this.data.moves + 1);
  },

  // ─── 通用 ───
  saveRecord(score, moves) {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const records = wx.getStorageSync('gameRecords') || [];
    records.unshift({ id: this.data.gameId, score, moves, date: dateStr });
    if (records.length > 50) records.pop();
    wx.setStorageSync('gameRecords', records);
    const scores = wx.getStorageSync('gameScores') || {};
    scores[this.data.gameId] = Math.max(scores[this.data.gameId] || 0, score);
    wx.setStorageSync('gameScores', scores);
    wx.setStorageSync('petExp', (wx.getStorageSync('petExp') || 0) + score);
  },

  onReset() {
    this.initGame(this.data.gameId);
  },

  onNext() {
    this.initGame(this.data.gameId);
  },

  onBack() {
    wx.reLaunch({ url: '/pages/explore/explore' });
  },

  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
});
