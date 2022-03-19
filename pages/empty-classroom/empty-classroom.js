import plugin from '../../component/v2/plugins/index';
import selectable from '../../component/v2/plugins/selectable';
import solarLunar from '../../component/v2/plugins/solarLunar/index';

const config = require('../../config/config.js');
const mockData = require('../../mock/mockData.js');

plugin.use(solarLunar).use(selectable);

const app = getApp();
const now = new Date();

Page({
  data: {
    node_arr: [false, false, false, false, false],
    tech_arr: [
      false, false, false, false,
      false, false, false, false,
      false, false, false, false,
      false, false, false, false,
    ],
    tech_arr_1: [false, false, false, false],
    tech_arr_2: [false, false, false, false],
    tech_arr_3: [false, false, false, false],
    tech_arr_4: [false, false, false, false],
    TechCount: 0,
    chooseTech: false,
    notificationText: '教务系统正常访问,目前该页面正常使用,数据准确',
    teachingBuild_1: [
      { teachingBuildingName: '教十一楼', teachingBuildingId: '001' },
      { teachingBuildingName: '教九楼B座', teachingBuildingId: '002' },
      { teachingBuildingName: '教十楼B座', teachingBuildingId: '003' },
      { teachingBuildingName: '教七楼', teachingBuildingId: '004' },
    ],
    teachingBuild_2: [
      { teachingBuildingName: '教八楼', teachingBuildingId: '005' },
      { teachingBuildingName: '实验综合楼', teachingBuildingId: '006' },
      { teachingBuildingName: '教六楼', teachingBuildingId: '007' },
      { teachingBuildingName: '教八楼B座', teachingBuildingId: '008' },
    ],
    teachingBuild_3: [
      { teachingBuildingName: '教十楼A座', teachingBuildingId: '009' },
      { teachingBuildingName: '教九楼A座', teachingBuildingId: '010' },
      { teachingBuildingName: '二校田径场', teachingBuildingId: '011' },
      { teachingBuildingName: '二校北体育场', teachingBuildingId: '012' },
    ],
    teachingBuild_4: [
      { teachingBuildingName: '体育中心', teachingBuildingId: '013' },
      { teachingBuildingName: '文体中心', teachingBuildingId: '014' },
      { teachingBuildingName: '二校东篮球场', teachingBuildingId: '015' },
      { teachingBuildingName: '虚拟考试楼', teachingBuildingId: '016' },
    ],
    indexCamp: 0,
    node_info: [
      { nodeName: '第一大节', nodeId: '1' },
      { nodeName: '第二大节', nodeId: '2' },
      { nodeName: '第三大节', nodeId: '3' },
      { nodeName: '第四大节', nodeId: '4' },
      { nodeName: '第五大节', nodeId: '5' },
    ],
    isToday: true,
    selectDayStr:
      now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日',
    show_check: false,
    show_check_tech: false,
    indexNodeCustom: '',
    customName: '',
    show_calendar: false,
    selected_days: [
      {
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        date: now.getDate(),
      },
    ],
    node_check: [
      { value: '01,02', name: '第一大节' },
      { value: '03,04', name: '第二大节' },
      { value: '05,06', name: '第三大节' },
      { value: '07,08', name: '第四大节' },
      { value: '09,10', name: '第五大节' },
    ],
    fastParams: [
      { nodeName: '上午', nodeId: 'M' },
      { nodeName: '下午', nodeId: 'A' },
      { nodeName: '晚上', nodeId: 'E' },
      { nodeName: '全天', nodeId: 'ALL' },
    ],
    calendarConfig: {
      multi: true,
      theme: 'default',
      showLunar: true,
      inverse: true,
      markToday: '今',
      emphasisWeek: true,
      highlightToday: true,
      preventSwipe: true,
      firstDayOfWeek: 'Mon',
      onlyShowCurrentMonth: true,
    },
  },

  onLoad: function () {
    const that = this;
    if (config.useMock) {
      this.setData({ notificationText: mockData.getMockNotices().emptyClassroom });
    } else if (config.noticeEndpoints.emptyClassroom) {
      wx.request({
        url: config.noticeEndpoints.emptyClassroom,
        method: 'GET',
        success(res) {
          if (res.data) {
            that.setData({ notificationText: res.data });
          }
        },
      });
    }
    this.findTeachingBuilding();
    this.findFreeNodeParams();
  },

  onShow: function () {},

  afterCalendarRender() {
    this.setData({
      show_check: false,
      show_check_tech: false,
    });
    const calendar = this.selectComponent('#calendar');
    const current = new Date();
    const nowTs = current.getTime();
    const former = new Date(nowTs - 1000 * 60 * 60 * 24 * 30);
    const later = new Date(nowTs + 1000 * 60 * 60 * 24 * 30);
    const formerStr =
      former.getFullYear() + '-' + (former.getMonth() + 1) + '-' + former.getDate();
    const laterStr =
      later.getFullYear() + '-' + (later.getMonth() + 1) + '-' + later.getDate();

    calendar.calendar.enableArea([formerStr, laterStr]);
    calendar.calendar.setSelectedDates(this.data.selected_days);
  },

  afterTapDate: function () {
    const current = new Date();
    const today = new Date(
      current.getFullYear() + '/' + (current.getMonth() + 1) + '/' + current.getDate()
    );
    const calendar = this.selectComponent('#calendar');
    const selected = calendar.calendar.getSelectedDates();
    this.setData({ selected_days: selected });

    if (selected.length === 1) {
      const targetDate = new Date(
        selected[0].year + '/' + selected[0].month + '/' + selected[0].date
      );
      if (parseInt((targetDate - today) / (1000 * 60 * 60 * 24), 10) === 0) {
        this.setData({
          selectDayStr:
            today.getFullYear() +
            '年' +
            (today.getMonth() + 1) +
            '月' +
            today.getDate() +
            '日',
          isToday: true,
        });
      } else {
        this.setData({
          selectDayStr:
            targetDate.getFullYear() +
            '年' +
            (targetDate.getMonth() + 1) +
            '月' +
            targetDate.getDate() +
            '日',
          isToday: false,
        });
      }
    } else if (selected.length === 0) {
      this.setData({
        selectDayStr: '请选择一个日期',
        isToday: false,
      });
    } else {
      this.setData({
        selectDayStr: '选择了多个日期',
        isToday: false,
      });
    }
  },

  showLoading: function () {
    wx.showNavigationBarLoading();
    this.setData({ subtitle: '加载中...', loading: true });
  },

  hideLoading: function () {
    wx.hideNavigationBarLoading();
    wx.stopPullDownRefresh();
    this.setData({ loading: false, submiting: false });
  },

  hideMask: function () {
    this.setData({ showMask: !this.data.showMask });
  },

  show_check: function () {
    this.setData({
      show_check: !this.data.show_check,
      show_check_tech: false,
      show_calendar: false,
    });
  },

  show_check_tech: function () {
    this.setData({
      show_check: false,
      show_check_tech: !this.data.show_check_tech,
      show_calendar: false,
      tech_arr: this.data.tech_arr,
      tech_arr_1: this.data.tech_arr_1,
      tech_arr_2: this.data.tech_arr_2,
      tech_arr_3: this.data.tech_arr_3,
      tech_arr_4: this.data.tech_arr_4,
    });
  },

  findTeachingBuilding: function () {
    const buildings = app.globalData.buildingInfo;
    const names = [];
    for (let i = 0; i < buildings.length; i++) {
      names.push(buildings[i].teachingBuildingName);
    }
    this.setData({
      teachingBuild: buildings,
      teachingBuildStr: names,
    });
  },

  findFreeNodeParams: function () {
    const names = [];
    for (let i = 0; i < this.data.node_info.length; i++) {
      names.push(this.data.node_info[i].nodeName);
    }
    this.setData({ nodeParams: names });
  },

  tabSubmit: function () {
    const selectedDays = this.data.selected_days;
    const techArr = this.data.tech_arr;
    const current = new Date();
    const today = new Date(
      current.getFullYear() + '/' + (current.getMonth() + 1) + '/' + current.getDate()
    );

    let query = '';
    if (selectedDays.length === 0) {
      wx.showToast({ title: '请选择日期', icon: 'none' });
      return;
    } else if (selectedDays.length === 1) {
      query += '&selectDayStr=' + this.data.selectDayStr;
    } else {
      query += '&selectDayStr=选择了多个日期';
    }

    query += '&date=';
    for (let i = 0; i < selectedDays.length; i++) {
      const targetDate = new Date(
        selectedDays[i].year + '/' + selectedDays[i].month + '/' + selectedDays[i].date
      );
      query += parseInt((targetDate - today) / (1000 * 60 * 60 * 24), 10) + ',';
    }
    query = query.substr(0, query.length - 1);

    query += '&teachBuildingStr=';
    if (!this.data.chooseTech) {
      query += '所有教学楼&building=';
    } else if (this.data.chooseTech && this.data.TechCount === 1) {
      query +=
        this.data.teachingBuildStr[this.data.indexTeach] +
        '&building=' +
        this.data.teachingBuild[this.data.indexTeach].teachingBuildingId;
    } else {
      query += '选中了多个教学楼&building=';
      for (let i = 0; i < techArr.length; i++) {
        if (techArr[i]) {
          query += this.data.teachingBuild[i].teachingBuildingId + ',';
        }
      }
      query = query.substr(0, query.length - 1);
    }

    query += '&nodeName=';
    if (!this.data.indexNodeCustom) {
      query += '全天';
    } else {
      query += this.data.customName;
    }
    query += '&node=' + this.data.indexNodeCustom;

    wx.navigateTo({
      url: '../classroom-list/classroom-list?' + query,
    });
  },

  tabFirstSelect: function (e) {
    const nodeName = e.currentTarget.dataset.name;
    const nodeType = e.currentTarget.dataset.id;
    let nodeIds = '';
    switch (nodeType) {
      case 'M':
        nodeIds = '1,2';
        break;
      case 'A':
        nodeIds = '3,4';
        break;
      case 'E':
        nodeIds = '5';
        break;
      case 'ALL':
        nodeIds = '';
        break;
    }
    const todayStr =
      new Date().getFullYear() +
      '年' +
      (new Date().getMonth() + 1) +
      '月' +
      new Date().getDate() +
      '日';

    wx.navigateTo({
      url:
        '../classroom-list/classroom-list?&selectDayStr=' +
        todayStr +
        '&date=0&teachBuildingStr=所有教学楼&building=&nodeName=' +
        nodeName +
        '&node=' +
        nodeIds,
    });
  },

  tapNodeCustomDelete: function () {
    this.setData({
      indexNodeCustom: '',
      customName: '',
      node_arr: [false, false, false, false, false],
    });
  },

  tap_check: function (e) {
    let selectedIds = '';
    let selectedNames = '';
    const nodeArr = this.data.node_arr.slice();
    const idx = parseInt(e.currentTarget.id, 10);
    nodeArr[idx] = !nodeArr[idx];

    for (let i = 0; i < 5; i++) {
      if (nodeArr[i]) {
        if (selectedIds !== '') {
          selectedIds += ',';
          selectedNames += '、';
        }
        selectedIds += this.data.node_info[i].nodeId;
        selectedNames += this.data.node_info[i].nodeName;
      }
    }
    this.setData({
      node_arr: nodeArr,
      indexNodeCustom: selectedIds,
      customName: selectedNames,
    });
  },

  tap_check_1: function (e) {
    const offset = parseInt(e.currentTarget.dataset.status, 10);
    const allSelected = this.data.tech_arr.slice();
    let rowSelected;
    switch (offset) {
      case 0:
        rowSelected = this.data.tech_arr_1.slice();
        break;
      case 4:
        rowSelected = this.data.tech_arr_2.slice();
        break;
      case 8:
        rowSelected = this.data.tech_arr_3.slice();
        break;
      case 12:
        rowSelected = this.data.tech_arr_4.slice();
        break;
      default:
        return;
    }

    const idx = parseInt(e.currentTarget.id, 10);
    if (!this.data.chooseTech) {
      rowSelected[idx] = true;
      allSelected[idx + offset] = true;
      this.setData({
        chooseTech: true,
        TechCount: 1,
        indexTeach: idx + offset,
      });
    } else if (this.data.TechCount === 1 && idx + offset === this.data.indexTeach) {
      rowSelected[idx] = false;
      allSelected[idx + offset] = false;
      this.setData({
        chooseTech: false,
        TechCount: 0,
      });
    } else if (this.data.TechCount === 1) {
      rowSelected[idx] = true;
      allSelected[idx + offset] = true;
      this.setData({
        chooseTech: true,
        TechCount: 2,
      });
    } else if (this.data.TechCount === 2 && allSelected[offset + idx]) {
      rowSelected[idx] = false;
      allSelected[idx + offset] = false;
      let remainingIndex = 0;
      for (let i = 0; i < allSelected.length; i++) {
        if (allSelected[i]) {
          remainingIndex = i;
          break;
        }
      }
      this.setData({
        chooseTech: true,
        TechCount: 1,
        indexTeach: remainingIndex,
      });
    } else {
      const delta = allSelected[idx + offset] ? -1 : 1;
      rowSelected[idx] = !rowSelected[idx];
      allSelected[idx + offset] = !allSelected[idx + offset];
      this.setData({ TechCount: this.data.TechCount + delta });
    }

    this.setData({ tech_arr: allSelected });
    switch (offset) {
      case 0:
        this.setData({ tech_arr_1: rowSelected });
        break;
      case 4:
        this.setData({ tech_arr_2: rowSelected });
        break;
      case 8:
        this.setData({ tech_arr_3: rowSelected });
        break;
      case 12:
        this.setData({ tech_arr_4: rowSelected });
        break;
    }
  },

  tap_clear_teach: function () {
    this.setData({
      tech_arr: [
        false, false, false, false,
        false, false, false, false,
        false, false, false, false,
        false, false, false, false,
      ],
      tech_arr_1: [false, false, false, false],
      tech_arr_2: [false, false, false, false],
      tech_arr_3: [false, false, false, false],
      tech_arr_4: [false, false, false, false],
      chooseTech: false,
      TechCount: 0,
    });
  },

  callDatepicker: function () {
    this.setData({ show_calendar: !this.data.show_calendar });
  },
});
