const httpRequest = require('../../libraries/httpRequest.js');

Page({
  data: {},

  onLoad: function (options) {
    this.setData({
      selectDayStr: options.selectDayStr,
      date: options.date,
      teachBuildingStr: options.teachBuildingStr,
      building: options.building,
      nodeName: options.nodeName,
      node: options.node,
    });
    wx.setNavigationBarTitle({ title: '查询空闲教室' });
  },

  onShow: function () {
    this.initData();
  },

  initData: function () {
    const that = this;
    this.showLoading();
    const params = {
      date: this.data.date,
      node: this.data.node,
      building: this.data.building,
    };

    httpRequest
      .find('classroom.php', params, 'POST')
      .then(function (res) {
        that.hideLoading();
        if (res.code === 1) {
          if (res.data.length === 0) {
            that.setData({
              empty: {
                state: 1,
                image: '../../images/schoolicon.png',
                msg: '该教学楼没有空闲教室哦~',
              },
              showEmpty: 1,
            });
          } else {
            that.setData({ showEmpty: 0 });
          }
          that.setData({ classroomList: res.data });
        } else {
          wx.showToast({ title: '服务器出错', icon: 'none' });
        }
      })
      .catch(function () {
        wx.showToast({ title: '请检查你的网络连接', icon: 'none' });
        that.hideLoading();
      });
  },

  apply: function (e) {
    const dataset = e.currentTarget.dataset;
    wx.showToast({
      title: dataset.tbname + ' ' + dataset.crname + ' 当前空闲',
      icon: 'none',
    });
  },

  showLoading: function () {
    wx.showNavigationBarLoading();
    this.setData({ subtitle: '加载中...', loading: true });
  },

  hideLoading: function () {
    wx.hideNavigationBarLoading();
    wx.stopPullDownRefresh();
    this.setData({ loading: false });
  },

  hideMask: function () {
    this.setData({ showMask: !this.data.showMask });
  },
});
