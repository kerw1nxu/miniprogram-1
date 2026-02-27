// 麻将计分助手
Page({
  data: {
    players: [
      { id: 0, name: '东', score: 20, highlight: false, scoreChange: 0 },
      { id: 1, name: '南', score: 20, highlight: false, scoreChange: 0 },
      { id: 2, name: '西', score: 20, highlight: false, scoreChange: 0 },
      { id: 3, name: '北', score: 20, highlight: false, scoreChange: 0 }
    ],
    showTypeModal: false,
    showDianPaoModal: false,
    showHistoryModal: false,
    showEditModal: false,
    currentWinner: 0,
    selectedType: null,
    otherPlayers: [],
    editingRecord: null,
    editingIndex: -1,
    history: [],
    scoreTypes: [
      { name: '杠大8分', value: 8, type: 'gang' },
      { name: '杠小6分', value: 6, type: 'gang' },
      { name: '自摸4分', value: 4, type: 'zimo' },
      { name: '自摸3分', value: 3, type: 'zimo' },
      { name: '自摸2分', value: 2, type: 'zimo' },
      { name: '点炮4分', value: 4, type: 'dianpao' },
      { name: '点炮2分', value: 2, type: 'dianpao' }
    ]
  },

  onLoad() {
    this.loadScores();
    this.loadHistory();
  },

  loadHistory() {
    try {
      const history = wx.getStorageSync('mahjong_history') || [];
      this.setData({ history });
    } catch (e) {
      console.error('加载历史记录失败', e);
    }
  },

  saveHistory(history) {
    try {
      wx.setStorageSync('mahjong_history', history);
    } catch (e) {
      console.error('保存历史记录失败', e);
    }
  },

  loadScores() {
    try {
      const savedScores = wx.getStorageSync('mahjong_scores');
      if (savedScores) {
        const players = this.data.players.map((p, index) => ({
          ...p,
          score: savedScores[index] || 20,
          highlight: false,
          scoreChange: 0
        }));
        this.setData({ players });
      }
    } catch (e) {
      console.error('加载分数失败', e);
    }
  },

  saveScores() {
    try {
      const scores = this.data.players.map(p => p.score);
      wx.setStorageSync('mahjong_scores', scores);
    } catch (e) {
      console.error('保存分数失败', e);
    }
  },

  onPlayerTap(e) {
    const winnerIndex = parseInt(e.currentTarget.dataset.index);
    this.setData({
      showTypeModal: true,
      currentWinner: winnerIndex
    });
  },

  onSelectType(e) {
    const scoreType = e.currentTarget.dataset.type;
    this.setData({ 
      showTypeModal: false,
      selectedType: scoreType 
    });

    if (scoreType.type === 'dianpao') {
      this.showDianPaoSelector();
    } else {
      this.calculateScore(scoreType, -1);
    }
  },

  showDianPaoSelector() {
    const winnerIndex = this.data.currentWinner;
    const otherPlayers = this.data.players
      .map((p, index) => ({ ...p, index }))
      .filter(p => p.index !== winnerIndex);
    
    this.setData({
      showDianPaoModal: true,
      otherPlayers: otherPlayers
    });
  },

  onSelectDianPao(e) {
    const dianPaoIndex = parseInt(e.currentTarget.dataset.index);
    this.setData({ showDianPaoModal: false });
    this.calculateScore(this.data.selectedType, dianPaoIndex);
  },

  closeModals() {
    this.setData({
      showTypeModal: false,
      showDianPaoModal: false
    });
  },

  stopPropagation() {
    // 阻止冒泡
  },

  calculateScore(scoreType, dianPaoIndex) {
    const { players, currentWinner: winnerIndex } = this.data;
    const baseScore = scoreType.value;
    let newPlayers = players.map(p => ({ ...p, scoreChange: 0, highlight: false }));

    if (scoreType.type === 'dianpao') {
      let winnerGain, dianPaoLoss, otherLoss;
      
      if (baseScore === 4) {
        winnerGain = 8;
        dianPaoLoss = -4;
        otherLoss = -2;
      } else {
        winnerGain = 6;
        dianPaoLoss = -2;
        otherLoss = -2;
      }

      newPlayers[winnerIndex].score += winnerGain;
      newPlayers[winnerIndex].scoreChange = winnerGain;
      newPlayers[winnerIndex].highlight = true;

      newPlayers[dianPaoIndex].score += dianPaoLoss;
      newPlayers[dianPaoIndex].scoreChange = dianPaoLoss;

      newPlayers.forEach((p, index) => {
        if (index !== winnerIndex && index !== dianPaoIndex) {
          p.score += otherLoss;
          p.scoreChange = otherLoss;
        }
      });
    } else {
      let winnerGain, othersLoss;
      
      if (scoreType.name === '杠大8分') {
        winnerGain = 24;
        othersLoss = -8;
      } else if (scoreType.name === '杠小6分') {
        winnerGain = 18;
        othersLoss = -6;
      } else if (baseScore === 4) {
        winnerGain = 12;
        othersLoss = -4;
      } else if (baseScore === 3) {
        winnerGain = 9;
        othersLoss = -3;
      } else {
        winnerGain = 6;
        othersLoss = -2;
      }

      newPlayers[winnerIndex].score += winnerGain;
      newPlayers[winnerIndex].scoreChange = winnerGain;
      newPlayers[winnerIndex].highlight = true;

      newPlayers.forEach((p, index) => {
        if (index !== winnerIndex) {
          p.score += othersLoss;
          p.scoreChange = othersLoss;
        }
      });
    }

    // 记录历史
    const record = {
      id: Date.now(),
      timestamp: new Date().toLocaleString('zh-CN'),
      winnerIndex: winnerIndex,
      winnerName: players[winnerIndex].name,
      scoreType: scoreType,
      dianPaoIndex: scoreType.type === 'dianpao' ? dianPaoIndex : -1,
      dianPaoName: scoreType.type === 'dianpao' ? players[dianPaoIndex].name : null,
      scoreChanges: newPlayers.map(p => ({
        name: p.name,
        change: p.scoreChange
      })),
      scoresAfter: newPlayers.map(p => p.score)
    };
    const history = [record, ...this.data.history].slice(0, 50); // 最多保存50条
    this.saveHistory(history);

    this.setData({ players: newPlayers, history }, () => {
      this.saveScores();
      wx.showToast({ title: '计分成功', icon: 'success', duration: 1500 });
      
      setTimeout(() => {
        const clearedPlayers = this.data.players.map(p => ({
          ...p,
          highlight: false,
          scoreChange: 0
        }));
        this.setData({ players: clearedPlayers });
      }, 3000);
    });
  },

  onReset() {
    wx.showModal({
      title: '确认重置',
      content: '确定要将所有玩家分数重置为20分吗？',
      success: (res) => {
        if (res.confirm) {
          const resetPlayers = this.data.players.map(p => ({
            ...p,
            score: 20,
            scoreChange: 0,
            highlight: false
          }));
          this.setData({ players: resetPlayers, history: [] }, () => {
            this.saveScores();
            this.saveHistory([]);
            wx.showToast({ title: '已重置', icon: 'success' });
          });
        }
      }
    });
  },

  // 历史记录相关方法
  onShowHistory() {
    this.setData({ showHistoryModal: true });
  },

  closeHistoryModal() {
    this.setData({ showHistoryModal: false });
  },

  // 删除单条记录
  onDeleteRecord(e) {
    const index = e.currentTarget.dataset.index;
    wx.showModal({
      title: '确认删除',
      content: '删除后分数将回退到上一局，确定删除？',
      success: (res) => {
        if (res.confirm) {
          this.deleteRecord(index);
        }
      }
    });
  },

  deleteRecord(index) {
    let history = [...this.data.history];
    const deletedRecord = history[index];
    history.splice(index, 1);
    
    // 回退分数
    const players = this.data.players.map((p, i) => ({
      ...p,
      score: deletedRecord.scoreChanges[i].change > 0 
        ? p.score - deletedRecord.scoreChanges[i].change
        : p.score + Math.abs(deletedRecord.scoreChanges[i].change),
      scoreChange: 0,
      highlight: false
    }));
    
    this.saveHistory(history);
    this.saveScores();
    this.setData({ history, players });
    wx.showToast({ title: '已删除', icon: 'success' });
  },

  // 编辑记录
  onEditRecord(e) {
    const index = e.currentTarget.dataset.index;
    const record = this.data.history[index];
    this.setData({
      showHistoryModal: false,
      showEditModal: true,
      editingRecord: { ...record, newScoreType: record.scoreType },
      editingIndex: index
    });
  },

  closeEditModal() {
    this.setData({ showEditModal: false, editingRecord: null, editingIndex: -1 });
  },

  // 选择编辑的胡牌类型
  onEditSelectType(e) {
    const scoreType = e.currentTarget.dataset.type;
    const editingRecord = { ...this.data.editingRecord, newScoreType: scoreType };
    
    if (scoreType.type === 'dianpao') {
      this.setData({ 
        showEditModal: false,
        showDianPaoModal: true,
        selectedType: scoreType,
        editingRecord: editingRecord
      });
    } else {
      this.applyEdit(editingRecord, -1);
    }
  },

  // 选择编辑的点炮者
  onEditSelectDianPao(e) {
    const dianPaoIndex = parseInt(e.currentTarget.dataset.index);
    this.setData({ showDianPaoModal: false });
    this.applyEdit(this.data.editingRecord, dianPaoIndex);
  },

  // 应用编辑
  applyEdit(editingRecord, newDianPaoIndex) {
    const { players, history, editingIndex } = this.data;
    const oldRecord = history[editingIndex];
    
    // 回退旧记录的分数
    let newScores = players.map((p, i) => p.score - oldRecord.scoreChanges[i].change);
    
    // 计算新的分数变化
    const newScoreType = editingRecord.newScoreType || oldRecord.scoreType;
    const baseScore = newScoreType.value;
    let newScoreChanges = newScores.map(() => 0);
    
    if (newScoreType.type === 'dianpao') {
      let winnerGain, dianPaoLoss, otherLoss;
      if (baseScore === 4) {
        winnerGain = 8; dianPaoLoss = -4; otherLoss = -2;
      } else {
        winnerGain = 6; dianPaoLoss = -2; otherLoss = -2;
      }
      newScoreChanges[oldRecord.winnerIndex] = winnerGain;
      newScoreChanges[newDianPaoIndex] = dianPaoLoss;
      newScores.forEach((_, i) => {
        if (i !== oldRecord.winnerIndex && i !== newDianPaoIndex) {
          newScoreChanges[i] = otherLoss;
        }
      });
    } else {
      let winnerGain, othersLoss;
      if (newScoreType.name === '杠大8分') { winnerGain = 24; othersLoss = -8; }
      else if (newScoreType.name === '杠小6分') { winnerGain = 18; othersLoss = -6; }
      else if (baseScore === 4) { winnerGain = 12; othersLoss = -4; }
      else if (baseScore === 3) { winnerGain = 9; othersLoss = -3; }
      else { winnerGain = 6; othersLoss = -2; }
      
      newScoreChanges[oldRecord.winnerIndex] = winnerGain;
      newScores.forEach((_, i) => {
        if (i !== oldRecord.winnerIndex) newScoreChanges[i] = othersLoss;
      });
    }
    
    // 更新分数
    newScores = newScores.map((score, i) => score + newScoreChanges[i]);
    
    // 更新玩家
    const newPlayers = players.map((p, i) => ({
      ...p,
      score: newScores[i],
      scoreChange: 0,
      highlight: false
    }));
    
    // 更新记录
    const updatedRecord = {
      ...oldRecord,
      scoreType: newScoreType,
      dianPaoIndex: newDianPaoIndex,
      dianPaoName: newDianPaoIndex >= 0 ? players[newDianPaoIndex].name : null,
      scoreChanges: newScoreChanges.map((change, i) => ({ name: players[i].name, change })),
      scoresAfter: newScores
    };
    
    const newHistory = [...history];
    newHistory[editingIndex] = updatedRecord;
    
    this.saveHistory(newHistory);
    this.saveScores();
    this.setData({
      players: newPlayers,
      history: newHistory,
      showEditModal: false,
      editingRecord: null,
      editingIndex: -1
    });
    
    wx.showToast({ title: '修改成功', icon: 'success' });
  }
});
