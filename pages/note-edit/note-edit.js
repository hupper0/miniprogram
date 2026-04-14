// pages/note-edit/note-edit.js
Page({
  data: {
    id: null,
    title: '',
    content: '',
    color: '',
    colorOptions: [
      { value: '',       label: '红色',  checked: true  },
      { value: 'yellow', label: '橙色',  checked: false },
      { value: 'green',  label: '绿色',  checked: false },
      { value: 'pink',   label: '粉色',  checked: false },
      { value: 'purple', label: '紫色',  checked: false },
    ],
    isEditing: false,
  },

  onLoad(query) {
    const { id } = query;
    if (id) {
      const notes = wx.getStorageSync('notes') || [];
      const note = notes.find(n => n.id === Number(id));
      if (note) {
        const colorOptions = this.data.colorOptions.map(opt => ({
          ...opt,
          checked: opt.value === note.color,
        }));
        this.setData({
          id: note.id,
          title: note.title,
          content: note.content,
          color: note.color,
          colorOptions,
          isEditing: true,
        });
      }
    }
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },

  onColorChange(e) {
    const { value } = e.detail;
    const colorOptions = this.data.colorOptions.map(opt => ({
      ...opt,
      checked: opt.value === value,
    }));
    this.setData({ color: value, colorOptions });
  },

  onSave() {
    const { title, content, color, id } = this.data;
    if (!title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' });
      return;
    }
    if (!content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }
    const notes = wx.getStorageSync('notes') || [];
    const now = new Date();
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (id) {
      const idx = notes.findIndex(n => n.id === id);
      if (idx !== -1) {
        notes[idx] = { id, title: title.trim(), content: content.trim(), color, time: timeStr };
      }
    } else {
      notes.unshift({
        id: Date.now(),
        title: title.trim(),
        content: content.trim(),
        color,
        time: timeStr,
      });
    }
    wx.setStorageSync('notes', notes);
    wx.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 1200);
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条笔记吗？',
      success: (res) => {
        if (res.confirm) {
          const notes = wx.getStorageSync('notes') || [];
          const filtered = notes.filter(n => n.id !== this.data.id);
          wx.setStorageSync('notes', filtered);
          wx.navigateBack();
        }
      },
    });
  },
});
