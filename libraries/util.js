function padZero(value, length) {
  var str = value.toString();
  while (str.length < length) {
    str = '0' + str;
  }
  return str;
}

function addFloat(left, right) {
  var leftDecimals = 0;
  var rightDecimals = 0;
  try {
    leftDecimals = left.toString().split('.')[1].length;
  } catch (err) {
    leftDecimals = 0;
  }
  try {
    rightDecimals = right.toString().split('.')[1].length;
  } catch (err) {
    rightDecimals = 0;
  }
  var factor = Math.pow(10, Math.max(leftDecimals, rightDecimals));
  return (left * factor + right * factor) / factor;
}

function isNull(value) {
  return value === undefined || value === null || value === '';
}

Number.prototype.add = function (value) {
  return addFloat(value, this);
};

module.exports = {
  padZero: padZero,
  timeago: function (timestampSeconds) {
    var diff = new Date().getTime() / 1000 - timestampSeconds;
    if (diff < 0) {
      return '';
    }
    var minutes = diff / 60;
    var hours = diff / 3600;
    var days = diff / 86400;
    var weeks = diff / 604800;
    var months = diff / 2592000;
    var years = diff / 31104000;

    if (years >= 1) return ' ' + parseInt(years, 10) + '年前';
    if (months >= 1) return ' ' + parseInt(months, 10) + '月前';
    if (weeks >= 1) return ' ' + parseInt(weeks, 10) + '周前';
    if (days >= 1) return ' ' + parseInt(days, 10) + '天前';
    if (hours >= 1) return ' ' + parseInt(hours, 10) + '小时前';
    if (minutes >= 1) return ' ' + parseInt(minutes, 10) + '分钟前';
    return '刚刚';
  },
  isNull: isNull,
};
