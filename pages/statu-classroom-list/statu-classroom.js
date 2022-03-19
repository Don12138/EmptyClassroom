const config = require('../../config/config.js');
const mockData = require('../../mock/mockData.js');

Page({
  data: {
    preHtml:
      '<div>&nbsp;符号说明: <font color="darkred">Ｌ</font>:临时调课;&nbsp;&nbsp;<font color="blue">Ｇ</font>:固定调课;&nbsp;&nbsp;<font color="red">Κ</font>:考试;&nbsp;&nbsp;<font color="red">Ｘ</font>:锁定;&nbsp;&nbsp;<font color="red">Ｊ</font>:借用;&nbsp;&nbsp;<font color="black">◆</font>:正常上课;</div>',
    html: '',
    week: 1,
    buildingId: '24',
    tagStyle: 'font-size: 20rpx;',
    notificationText: '该页面加载需要时间,若加载失败请更换网络重试',
    cookie: '',
  },

  onLoad: function (options) {
    const that = this;
    const parsedWeek = parseInt(options.week, 10);
    const week = isNaN(parsedWeek) ? 1 : parsedWeek + 1;
    const buildingId = options.buildingId || '24';
    this.setData({
      week: week,
      buildingId: buildingId,
    });

    if (config.useMock) {
      this.setData({
        notificationText: mockData.getMockNotices().statusDetail,
        html: mockData.buildMockStatusHtml(buildingId, week),
      });
      return;
    }

    if (config.noticeEndpoints.statusDetail) {
      wx.request({
        url: config.noticeEndpoints.statusDetail,
        method: 'GET',
        success(res) {
          if (res.data) {
            that.setData({ notificationText: res.data });
          }
        },
      });
    }

    if (!config.cookieRelayEndpoint || !config.registrarQueryUrl) {
      return;
    }

    wx.request({
      url: config.cookieRelayEndpoint,
      method: 'GET',
      success(cookieRes) {
        that.setData({ cookie: cookieRes.data });
        wx.request({
          url: config.registrarQueryUrl,
          header: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Referer: config.registrarReferer,
            Cookie: that.data.cookie,
          },
          data: {
            typewhere: 'jszq',
            xnxqh: config.semesterId,
            xqbh: config.campusId,
            jxlbh: that.data.buildingId,
            bjfh: '=',
            zc: '' + that.data.week,
            zc2: '' + that.data.week,
          },
          method: 'POST',
          success(res) {
            that.setData({ html: res.data });
          },
          fail() {
            wx.showToast({ title: '教务系统连接失败，请检查校园网', icon: 'none' });
          },
        });
      },
      fail() {
        wx.showToast({ title: '网络请求失败，请稍后重试', icon: 'none' });
      },
    });
  },
});
