/**
 * Offline mock dataset and deterministic query helpers.
 * Mirrors the response schema used by the PHP proxy backend
 * so the Mini Program remains fully interactive in WeChat DevTools.
 */

const MOCK_BUILDINGS = [
  {
    teachingBuildingId: '001',
    teachingBuildingName: '教十一楼',
    rooms: [
      { classroomId: '11-101', classroomName: '教十一101', seatNumber: 120, busyNodes: [1, 2] },
      { classroomId: '11-203', classroomName: '教十一203', seatNumber: 90, busyNodes: [3] },
      { classroomId: '11-305', classroomName: '教十一305', seatNumber: 60, busyNodes: [4, 5] },
      { classroomId: '11-402', classroomName: '教十一402', seatNumber: 150, busyNodes: [] },
    ],
  },
  {
    teachingBuildingId: '002',
    teachingBuildingName: '教九楼B座',
    rooms: [
      { classroomId: '9B-102', classroomName: '教九B102', seatNumber: 80, busyNodes: [1, 3] },
      { classroomId: '9B-204', classroomName: '教九B204', seatNumber: 100, busyNodes: [2] },
      { classroomId: '9B-301', classroomName: '教九B301', seatNumber: 60, busyNodes: [] },
    ],
  },
  {
    teachingBuildingId: '003',
    teachingBuildingName: '教十楼B座',
    rooms: [
      { classroomId: '10B-104', classroomName: '教十B104', seatNumber: 90, busyNodes: [2, 4] },
      { classroomId: '10B-206', classroomName: '教十B206', seatNumber: 120, busyNodes: [1] },
    ],
  },
  {
    teachingBuildingId: '004',
    teachingBuildingName: '教七楼',
    rooms: [
      { classroomId: '7-101', classroomName: '教七101', seatNumber: 140, busyNodes: [1, 2, 3] },
      { classroomId: '7-205', classroomName: '教七205', seatNumber: 80, busyNodes: [4] },
      { classroomId: '7-302', classroomName: '教七302', seatNumber: 60, busyNodes: [] },
    ],
  },
  {
    teachingBuildingId: '005',
    teachingBuildingName: '教八楼',
    rooms: [
      { classroomId: '8-103', classroomName: '教八103', seatNumber: 110, busyNodes: [3, 4] },
      { classroomId: '8-208', classroomName: '教八208', seatNumber: 75, busyNodes: [5] },
    ],
  },
  {
    teachingBuildingId: '006',
    teachingBuildingName: '实验综合楼',
    rooms: [
      { classroomId: 'LAB-201', classroomName: '实验楼201', seatNumber: 64, busyNodes: [1, 4] },
      { classroomId: 'LAB-305', classroomName: '实验楼305', seatNumber: 48, busyNodes: [2] },
    ],
  },
  {
    teachingBuildingId: '007',
    teachingBuildingName: '教六楼',
    rooms: [
      { classroomId: '6-102', classroomName: '教六102', seatNumber: 90, busyNodes: [2, 3] },
      { classroomId: '6-204', classroomName: '教六204', seatNumber: 60, busyNodes: [] },
    ],
  },
  {
    teachingBuildingId: '008',
    teachingBuildingName: '教八楼B座',
    rooms: [
      { classroomId: '8B-101', classroomName: '教八B101', seatNumber: 80, busyNodes: [1] },
      { classroomId: '8B-303', classroomName: '教八B303', seatNumber: 100, busyNodes: [3, 5] },
    ],
  },
  {
    teachingBuildingId: '009',
    teachingBuildingName: '教十楼A座',
    rooms: [
      { classroomId: '10A-201', classroomName: '教十A201', seatNumber: 120, busyNodes: [2] },
      { classroomId: '10A-306', classroomName: '教十A306', seatNumber: 70, busyNodes: [4] },
    ],
  },
  {
    teachingBuildingId: '010',
    teachingBuildingName: '教九楼A座',
    rooms: [
      { classroomId: '9A-105', classroomName: '教九A105', seatNumber: 90, busyNodes: [1, 5] },
      { classroomId: '9A-202', classroomName: '教九A202', seatNumber: 60, busyNodes: [] },
    ],
  },
];

const STATUS_BUILDING_NAMES = {
  '24': '教十一楼',
  '9': '教九楼B座',
  '12': '教十楼B座',
  '7': '教七楼',
  '8': '教八楼',
  '25': '实验综合楼',
  '6': '教六楼',
  '14': '教八楼B座',
  '21': '教十楼A座',
};

function parseCsvList(raw) {
  if (!raw || typeof raw !== 'string') {
    return [];
  }
  return raw
    .split(',')
    .map(function (item) {
      return item.trim();
    })
    .filter(Boolean);
}

function isRoomBusyOnDate(room, nodeNum, dayOffset) {
  if (room.busyNodes.length === 0) {
    return false;
  }
  const shifted = ((nodeNum - 1 + Math.abs(dayOffset)) % 5) + 1;
  return room.busyNodes.indexOf(shifted) !== -1;
}

function queryMockClassrooms(params) {
  const safeParams = params || {};
  const buildingIds = parseCsvList(safeParams.building);
  const requestedNodes = parseCsvList(safeParams.node)
    .map(function (n) {
      return parseInt(n, 10);
    })
    .filter(function (n) {
      return !isNaN(n) && n >= 1 && n <= 5;
    });
  const nodesToCheck = requestedNodes.length > 0 ? requestedNodes : [1, 2, 3, 4, 5];

  const dayOffsets = parseCsvList(safeParams.date)
    .map(function (d) {
      return parseInt(d, 10);
    })
    .filter(function (d) {
      return !isNaN(d);
    });
  const datesToCheck = dayOffsets.length > 0 ? dayOffsets : [0];

  const matchedBuildings = MOCK_BUILDINGS.filter(function (b) {
    return buildingIds.length === 0 || buildingIds.indexOf(b.teachingBuildingId) !== -1;
  });

  const data = [];
  for (let i = 0; i < matchedBuildings.length; i++) {
    const building = matchedBuildings[i];
    const freeRooms = [];
    for (let j = 0; j < building.rooms.length; j++) {
      const room = building.rooms[j];
      let isFree = true;
      for (let d = 0; d < datesToCheck.length && isFree; d++) {
        for (let k = 0; k < nodesToCheck.length; k++) {
          if (isRoomBusyOnDate(room, nodesToCheck[k], datesToCheck[d])) {
            isFree = false;
            break;
          }
        }
      }
      if (isFree) {
        freeRooms.push({
          classroomId: room.classroomId,
          classroomName: room.classroomName,
          seatNumber: room.seatNumber,
        });
      }
    }
    if (freeRooms.length > 0) {
      data.push({
        teachingBuildingId: building.teachingBuildingId,
        teachingBuildingName: building.teachingBuildingName,
        classroomList: freeRooms,
      });
    }
  }

  return {
    code: 1,
    data: data,
  };
}

function buildMockStatusHtml(buildingId, week) {
  const buildingName = STATUS_BUILDING_NAMES[String(buildingId)] || '教十一楼';
  const safeWeek = week || 1;
  const sampleRows = [
    { room: buildingName + '101', slots: ['◆', '', '◆', 'Ｌ', ''] },
    { room: buildingName + '203', slots: ['', '◆', 'Ｇ', '', 'Ｊ'] },
    { room: buildingName + '305', slots: ['◆', '◆', '', 'Ｋ', ''] },
    { room: buildingName + '402', slots: ['', '', '◆', '', 'Ｘ'] },
  ];

  const colorMap = {
    '◆': 'black',
    'Ｌ': 'darkred',
    'Ｇ': 'blue',
    'Ｋ': 'red',
    'Ｘ': 'red',
    'Ｊ': 'red',
  };

  let html =
    '<div style="padding:12px 8px;font-size:12px;">' +
    '<div style="font-weight:bold;margin-bottom:8px;">' +
    buildingName +
    ' · 第' +
    safeWeek +
    '周教室占用状态（Mock 演示数据）</div>' +
    '<table border="1" cellspacing="0" cellpadding="6" style="width:100%;border-collapse:collapse;text-align:center;">' +
    '<tr style="background:#f2f6fc;"><th>教室</th><th>一二节</th><th>三四节</th><th>五六节</th><th>七八节</th><th>九十节</th></tr>';

  for (let i = 0; i < sampleRows.length; i++) {
    const row = sampleRows[i];
    html += '<tr><td style="font-weight:bold;">' + row.room + '</td>';
    for (let j = 0; j < row.slots.length; j++) {
      const symbol = row.slots[j];
      const cell = symbol
        ? '<span style="color:' + (colorMap[symbol] || 'black') + ';">' + symbol + '</span>'
        : '<span style="color:#999;">空</span>';
      html += '<td>' + cell + '</td>';
    }
    html += '</tr>';
  }

  html += '</table></div>';
  return html;
}

function getMockNotices() {
  return {
    emptyClassroom: '[演示模式] 当前使用离线模拟数据，可在 config/config.js 配置真实后端接口',
    statusQuery: '[演示模式] 展示校园网降级模式周视图，当前加载离线模拟占用矩阵',
    statusDetail: '[演示模式] 当前展示为模拟教务系统周维度教室占用表',
  };
}

module.exports = {
  queryMockClassrooms: queryMockClassrooms,
  buildMockStatusHtml: buildMockStatusHtml,
  getMockNotices: getMockNotices,
};
