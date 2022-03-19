/**
 * Default sanitized runtime configuration.
 * Offline mock mode is enabled by default so the Mini Program can be previewed
 * in WeChat DevTools without deploying a backend server.
 */
module.exports = {
  useMock: true,
  apiBaseUrl: '',
  noticeEndpoints: {
    emptyClassroom: '',
    statusQuery: '',
    statusDetail: '',
  },
  cookieRelayEndpoint: '',
  registrarQueryUrl: '',
  registrarReferer: '',
  calendarImageUrl: '',
  campusId: '2',
  semesterId: '2021-2022-1',
  semesterStartDate: '2021/8/30',
};
