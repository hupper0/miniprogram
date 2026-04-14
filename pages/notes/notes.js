// pages/notes/notes.js
Page({
  data: {
    todos: [],
    notes: [],
    inputValue: '',
    searchKey: '',
    today: '',
  },

  onLoad() {
    this.loadToday();
    this.loadTodos();
    this.loadNotes();
  },

  onShow() {
    this.loadTodos();
    this.loadNotes();
  },

  loadToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()];
    this.setData({ today: `${year}年${month}月${date}日 ${weekDay}` });
  },

  loadTodos() {
    const todos = wx.getStorageSync('todos') || [];
    this.setData({ todos });
  },

  loadNotes() {
    const notes = wx.getStorageSync('notes') || [];
    this.setData({ notes });
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  onAddTodo() {
    const { inputValue, todos } = this.data;
    if (!inputValue.trim()) {
      wx.showToast({ title: '请输入待办事项', icon: 'none' });
      return;
    }
    todos.unshift({ id: Date.now(), text: inputValue.trim(), done: false });
    wx.setStorageSync('todos', todos);
    this.setData({ todos, inputValue: '' });
  },

  onToggleTodo(e) {
    const { id } = e.currentTarget.dataset;
    const todos = wx.getStorageSync('todos') || [];
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.done = !todo.done;
      todos.sort((a, b) => a.done - b.done);
      wx.setStorageSync('todos', todos);
      this.setData({ todos });
    }
  },

  onDeleteTodo(e) {
    const { id } = e.currentTarget.dataset;
    const todos = wx.getStorageSync('todos') || [];
    const filtered = todos.filter(t => t.id !== id);
    wx.setStorageSync('todos', filtered);
    this.setData({ todos: filtered });
  },

  onAddNote() {
    wx.navigateTo({ url: '/pages/note-edit/note-edit' });
  },

  onNoteTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/note-edit/note-edit?id=${id}` });
  },

  onDeleteNote(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条笔记吗？',
      success: (res) => {
        if (res.confirm) {
          const notes = wx.getStorageSync('notes') || [];
          const filtered = notes.filter(n => n.id !== id);
          wx.setStorageSync('notes', filtered);
          this.setData({ notes: filtered });
        }
      },
    });
  },
});
