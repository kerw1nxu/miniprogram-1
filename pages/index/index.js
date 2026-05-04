// 麻将计分助手
const INITIAL_SCORE = 20;
const MAX_HISTORY_COUNT = 50;
const FEEDBACK_DURATION = 3000;

function getScoreChanges(scoreType, winnerIndex, dianPaoIndex) {
  const changes = [0, 0, 0, 0];

  if (scoreType.type === 'dianpao') {
    const winnerGain = scoreType.value === 4 ? 8 : 6;
    const dianPaoLoss = scoreType.value === 4 ? -4 : -2;
    const otherLoss = -2;

    changes[winnerIndex] = winnerGain;
    changes[dianPaoIndex] = dianPaoLoss;
    changes.forEach((_, index) => {
      if (index !== winnerIndex && index !== dianPaoIndex) {
        changes[index] = otherLoss;
      }
    });

    return changes;
  }

  let winnerGain;
  let othersLoss;
  if (scoreType.name === '杠大8分') {
    winnerGain = 24;
    othersLoss = -8;
  } else if (scoreType.name === '杠小6分') {
    winnerGain = 18;
    othersLoss = -6;
  } else if (scoreType.value === 4) {
    winnerGain = 12;
    othersLoss = -4;
  } else if (scoreType.value === 3) {
    winnerGain = 9;
    othersLoss = -3;
  } else {
    winnerGain = 6;
    othersLoss = -2;
  }

  changes[winnerIndex] = winnerGain;
  changes.forEach((_, index) => {
    if (index !== winnerIndex) {
      changes[index] = othersLoss;
    }
  });

  return changes;
}

function normalizeRecord(record) {
  return {
    id: record.id,
    timestamp: record.timestamp,
    winnerIndex: record.winnerIndex,
    winnerName: record.winnerName,
    scoreType: record.scoreType,
    dianPaoIndex: record.dianPaoIndex,
    dianPaoName: record.dianPaoName,
    scoreChanges: record.scoreChanges
  };
}

Page({
  scoreFeedbackTimer: null,

  data: {
    players: [
      { id: 0, name: '东', score: INITIAL_SCORE, highlight: false, scoreChange: 0 },
      { id: 1, name: '南', score: INITIAL_SCORE, highlight: false, scoreChange: 0 },
      { id: 2, name: '西', score: INITIAL_SCORE, highlight: false, scoreChange: 0 },
      { id: 3, name: '北', score: INITIAL_SCORE, highlight: false, scoreChange: 0 }
    ],
    showTypeModal: false,
    showDianPaoModal: false,
    showHistoryModal: false,
    showEditModal: false,
    currentWinner: 0,
    selectedType: null,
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

  onUnload() {
    this.clearScoreFeedbackTimer();
  },

  loadHistory() {
    try {
      const savedHistory = wx.getStorageSync('mahjong_history');
      const history = Array.isArray(savedHistory) ? savedHistory.map(normalizeRecord) : [];
      this.setData({ history });
      this.saveHistory(history);
    } catch (e) {
      console.error('加载历史记录失败', e);
    }
  },

  saveHistory(history) {
    try {
      wx.setStorageSync('mahjong_history', history.map(normalizeRecord));
    } catch (e) {
      console.error('保存历史记录失败', e);
    }
  },

  loadScores() {
    try {
      const savedScores = wx.getStorageSync('mahjong_scores');
      if (Array.isArray(savedScores)) {
        const players = this.data.players.map((p, index) => ({
          ...p,
          score: typeof savedScores[index] === 'number' ? savedScores[index] : INITIAL_SCORE,
          highlight: false,
          scoreChange: 0
        }));
        this.setData({ players });
      }
    } catch (e) {
      console.error('加载分数失败', e);
    }
  },

  saveScores(players = this.data.players) {
    try {
      const scores = players.map(p => p.score);
      wx.setStorageSync('mahjong_scores', scores);
    } catch (e) {
      console.error('保存分数失败', e);
    }
  },

  onPlayerTap(e) {
    const winnerIndex = parseInt(e.currentTarget.dataset.index, 10);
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
    this.setData({
      showDianPaoModal: true
    });
  },

  onSelectDianPao(e) {
    const dianPaoIndex = parseInt(e.currentTarget.dataset.index, 10);
    const scoreType = this.data.selectedType;
    if (this.data.editingRecord) {
      this.setData({ showDianPaoModal: false });
      this.applyEdit(this.data.editingRecord, dianPaoIndex);
      return;
    }

    this.setData({ showDianPaoModal: false, selectedType: null });
    this.calculateScore(scoreType, dianPaoIndex);
  },

  closeModals() {
    const nextData = {
      showTypeModal: false,
      showDianPaoModal: false,
      selectedType: null
    };

    if (this.data.showDianPaoModal && this.data.editingRecord) {
      nextData.editingRecord = null;
      nextData.editingIndex = -1;
    }

    this.setData(nextData);
  },

  stopPropagation() {
    // 阻止冒泡
  },

  clearScoreFeedbackTimer() {
    if (this.scoreFeedbackTimer) {
      clearTimeout(this.scoreFeedbackTimer);
      this.scoreFeedbackTimer = null;
    }
  },

  showScoreFeedback() {
    this.clearScoreFeedbackTimer();
    this.scoreFeedbackTimer = setTimeout(() => {
      const clearedPlayers = this.data.players.map(p => ({
        ...p,
        highlight: false,
        scoreChange: 0
      }));
      this.setData({ players: clearedPlayers });
      this.scoreFeedbackTimer = null;
    }, FEEDBACK_DURATION);
  },

  calculateScore(scoreType, dianPaoIndex) {
    const { players, currentWinner: winnerIndex } = this.data;
    const scoreChanges = getScoreChanges(scoreType, winnerIndex, dianPaoIndex);
    const newPlayers = players.map((p, index) => ({
      ...p,
      score: p.score + scoreChanges[index],
      scoreChange: scoreChanges[index],
      highlight: index === winnerIndex
    }));

    // 记录历史
    const record = {
      id: Date.now(),
      timestamp: new Date().toLocaleString('zh-CN'),
      winnerIndex: winnerIndex,
      winnerName: players[winnerIndex].name,
      scoreType: scoreType,
      dianPaoIndex: scoreType.type === 'dianpao' ? dianPaoIndex : -1,
      dianPaoName: scoreType.type === 'dianpao' ? players[dianPaoIndex].name : null,
      scoreChanges: newPlayers.map((p, index) => ({
        name: p.name,
        change: scoreChanges[index]
      }))
    };
    const history = [record, ...this.data.history].slice(0, MAX_HISTORY_COUNT);
    this.saveHistory(history);

    this.setData({ players: newPlayers, history }, () => {
      this.saveScores(newPlayers);
      wx.showToast({ title: '计分成功', icon: 'success', duration: 1500 });
      this.showScoreFeedback();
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
            score: INITIAL_SCORE,
            scoreChange: 0,
            highlight: false
          }));
          this.setData({ players: resetPlayers, history: [] }, () => {
            this.clearScoreFeedbackTimer();
            this.saveScores(resetPlayers);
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
    if (!deletedRecord) {
      return;
    }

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
    this.setData({ history, players }, () => {
      this.saveScores(players);
      wx.showToast({ title: '已删除', icon: 'success' });
    });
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
    this.setData({
      showEditModal: false,
      editingRecord: null,
      editingIndex: -1,
      selectedType: null
    });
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

  // 应用编辑
  applyEdit(editingRecord, newDianPaoIndex) {
    const { players, history, editingIndex } = this.data;
    const oldRecord = history[editingIndex];
    if (!oldRecord) {
      return;
    }
    
    // 回退旧记录的分数
    const revertedScores = players.map((p, i) => p.score - oldRecord.scoreChanges[i].change);
    
    // 计算新的分数变化
    const newScoreType = editingRecord.newScoreType || oldRecord.scoreType;
    const newScoreChanges = getScoreChanges(newScoreType, oldRecord.winnerIndex, newDianPaoIndex);
    
    // 更新分数
    const newScores = revertedScores.map((score, i) => score + newScoreChanges[i]);
    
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
      scoreChanges: newScoreChanges.map((change, i) => ({ name: players[i].name, change }))
    };
    
    const newHistory = [...history];
    newHistory[editingIndex] = normalizeRecord(updatedRecord);
    
    this.saveHistory(newHistory);
    this.setData({
      players: newPlayers,
      history: newHistory,
      showEditModal: false,
      editingRecord: null,
      editingIndex: -1,
      selectedType: null
    }, () => {
      this.saveScores(newPlayers);
      wx.showToast({ title: '修改成功', icon: 'success' });
    });
  }
});
