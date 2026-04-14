// pages/todo/todo.js
Page({
  data: {
    todos: [],
    inputValue: '',
  },

  onLoad() {
    this.loadTodos();
  },

  onShow() {
    this.loadTodos();
  },

  loadTodos() {
    const todos = wx.getStorageSync('todos') || [];
    this.setData({ todos });
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  onAdd() {
    const { inputValue, todos } = this.data;
    if (!inputValue.trim()) {
      wx.showToast({ title: '请输入待办事项', icon: 'none' });
      return;
    }
    todos.unshift({
      id: Date.now(),
      text: inputValue.trim(),
      done: false,
    });
    wx.setStorageSync('todos', todos);
    this.setData({ todos, inputValue: '' });
  },

  onToggle(e) {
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

  onDelete(e) {
    const { id } = e.currentTarget.dataset;
    const todos = wx.getStorageSync('todos') || [];
    const filtered = todos.filter(t => t.id !== id);
    wx.setStorageSync('todos', filtered);
    this.setData({ todos: filtered });
  },
});
