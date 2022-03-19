/**
 * Example runtime configuration for EmptyClassroom Mini Program.
 * Copy values into `config/config.js` with your own backend endpoints.
 * Set `useMock: false` when connecting to a live backend.
 * Do NOT commit real credentials, session cookies, or private server domains.
 */
module.exports = {
  // Set to true for standalone offline preview in WeChat DevTools
  useMock: false,

  // Primary backend proxy API base URL for structured empty-classroom queries
  apiBaseUrl: 'https://your-api-domain.example.com/empty/',

  // Dynamic operations notice endpoints (one per major screen)
  noticeEndpoints: {
    emptyClassroom: 'https://your-api-domain.example.com/cur/getMain1.php',
    statusQuery: 'https://your-api-domain.example.com/cur/getMain2.php',
    statusDetail: 'https://your-api-domain.example.com/cur/getMain3.php',
  },

  // Campus-intranet fallback endpoints (used when registrar blocks external proxy access)
  cookieRelayEndpoint: 'https://your-api-domain.example.com/cur/getCookie.php',
  registrarQueryUrl: 'https://registrar.university.example.edu/jsxsd/kbxx/jsjy_query2',
  registrarReferer: 'https://registrar.university.example.edu/jsxsd/kbxx/jsjy_query',

  // Optional academic calendar image URL displayed on the calendar & schedule tab
  calendarImageUrl: '',

  // Semester and campus defaults
  campusId: '2',
  semesterId: '2021-2022-1',
  semesterStartDate: '2021/8/30',
};
