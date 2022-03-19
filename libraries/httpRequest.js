const config = require('../config/config.js');
const mockData = require('../mock/mockData.js');
const PromiseLib = (function (obj) {
  return obj && obj.__esModule ? obj : { default: obj };
})(require('./es6-promise.min'));

function handleHttp(endpoint, params, method) {
  return new PromiseLib.default(function (resolve, reject) {
    if (config.useMock) {
      if (endpoint === 'classroom.php') {
        resolve({ data: mockData.queryMockClassrooms(params) });
      } else {
        resolve({ data: { code: 1, data: [] } });
      }
      return;
    }

    if (!config.apiBaseUrl) {
      reject(new Error('API base URL is not configured in config/config.js'));
      return;
    }

    wx.request({
      url: config.apiBaseUrl + endpoint,
      data: Object.assign({}, params),
      method: method,
      header: {
        'Content-Type': 'application/json',
      },
      success: function (res) {
        resolve(res);
      },
      fail: reject,
    });
  });
}

function find(endpoint, params, method) {
  return handleHttp(endpoint, params, method || 'GET').then(function (res) {
    return res.data;
  });
}

module.exports = {
  find: find,
};
