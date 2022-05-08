# EmptyClassroom

A WeChat Mini Program built to streamline empty-classroom discovery across university teaching buildings, replacing the slow, mobile-unfriendly legacy registrar query workflow.

> **Production Usage**: Built and operated independently during undergraduate study; reached **~2,000 cumulative campus users** and **~200 peak daily active users (DAU)** in 2021.
>
> **Preview Mode**: An offline **Mock Mode** (`useMock: true`) is enabled by default so every query screen can be previewed directly in WeChat DevTools without deploying the backend server.

---

## Problem & Motivation

The official university academic affairs portal required multi-step web login and nested form navigation on desktop-oriented pages just to check which classrooms were free for self-study. On mobile networks during peak pre-exam weeks, lookup latency and poor mobile rendering made the workflow impractical.

This Mini Program addressed three day-to-day constraints:

- **Faster multi-dimensional lookup**: Pick multiple dates (with a 60-day sliding window and lunar calendar), multiple teaching buildings, and custom class periods—or use one-tap shortcuts (`Morning`, `Afternoon`, `Evening`, `All Day`).
- **Availability under campus-network restrictions**: When the university restricted registrar access to campus Wi-Fi only, external proxy servers could no longer fetch live schedules. A secondary **Campus-Intranet Fallback** tab allowed students connected to campus Wi-Fi to query the weekly building occupancy matrix directly.
- **Zero-release operational notices**: Each main screen pulls a lightweight notice banner from the backend so service status or fallback guidance can be updated without waiting for WeChat Mini Program store review.

---

## Architecture

```mermaid
flowchart LR
    U["Student (WeChat Mini Program)"] --> T1["Tab 1: Empty Classroom Finder"]
    U --> T2["Tab 2: Weekly Status Matrix"]
    U --> T3["Tab 3: Calendar & Bell Schedule"]

    T1 --> C{"config.useMock"}
    C -- "true (default)" --> M["mock/mockData.js (Offline Mock Engine)"]
    C -- "false (live)" --> P["Backend Proxy API (/empty/classroom.php)"]
    P --> R1["University Registrar (External Access)"]

    T2 --> C2{"config.useMock"}
    C2 -- "true (default)" --> M2["Mock Weekly Occupancy HTML"]
    C2 -- "false (intranet fallback)" --> Relay["Session Relay (/cur/getCookie.php)"]
    Relay --> R2["Registrar Direct Query (Campus Wi-Fi)"]
    R2 --> Render["mp-html Native Table Renderer"]

    T1 -.-> N["Ops Notice Endpoints (/cur/getMain*.php)"]
    T2 -.-> N
```

---

## Key Features

- **Multi-Criteria Empty Classroom Search** (`pages/empty-classroom`, `pages/classroom-list`)
  - Multi-date selection (`±30` days) with solar/lunar calendar component (`component/v2`).
  - Multi-building filter covering 16 Campus 2 teaching buildings and venues.
  - Custom 5-period slot checkboxes plus one-tap presets (`上午`, `下午`, `晚上`, `全天`).
  - Grouped result cards showing room names, seat capacities, and empty-state handling.
- **Campus-Intranet Weekly Occupancy View** (`pages/statu-classroom`, `pages/statu-classroom-list`)
  - Automatic current-week calculation from semester start date.
  - Building + week selector rendering the full occupancy matrix via `mp-html` with color-coded status symbols (`◆` regular class, `Ｌ` temporary reschedule, `Ｇ` fixed reschedule, `Ｋ` exam, `Ｘ` locked, `Ｊ` reserved).
- **Academic Calendar & Bell Schedule** (`pages/study`)
  - Quick reference for class timetables and optional remote academic calendar image.
- **Standalone Offline Mock Mode** (`mock/mockData.js`)
  - Deterministic query filtering across dates, buildings, and class slots so the app runs cleanly without an active backend server.

---

## Quick Start

### 1. Preview in WeChat DevTools (Offline Mock Mode)

1. Clone this repository.
2. Open **WeChat DevTools**, click **Import Project**, and select the repository root.
3. Replace `appid` in `project.config.json` with a WeChat test AppID (or click **Use Test Account** in DevTools).
4. Compile and test all three tabs—`config/config.js` defaults to `useMock: true`.

### 2. Connect a Custom Backend (Optional)

1. Review `config/config.example.js` for all endpoint keys (`apiBaseUrl`, `noticeEndpoints`, `cookieRelayEndpoint`, `registrarQueryUrl`).
2. Update `config/config.js` with your own server endpoints and set `useMock: false`.
3. Add your backend domain to the WeChat Mini Program `request` allowlist in the WeChat admin console.

### 3. Run Automated Logic Tests

Requires Node.js (v14+); zero third-party npm packages needed:

```bash
node tests/mockData.test.js
```

---

## Project Structure

```text
EmptyClassroom/
├── app.js                         # Mini Program lifecycle & Campus 2 building registry
├── app.json / app.wxss            # Route config, tabBar, and global styles
├── config/
│   ├── config.example.js          # Documented endpoint & semester config template
│   └── config.js                  # Sanitized runtime config (useMock: true by default)
├── mock/
│   └── mockData.js                # Offline classroom & weekly occupancy matrix dataset
├── libraries/
│   ├── httpRequest.js             # Request wrapper with offline mock routing
│   └── util.js                    # Formatting and time utilities
├── pages/
│   ├── empty-classroom/           # Tab 1: multi-date, building, and period filters
│   ├── classroom-list/            # Tab 1 results: available rooms and capacities
│   ├── statu-classroom/           # Tab 2: weekly building & week selector
│   ├── statu-classroom-list/      # Tab 2 results: mp-html weekly occupancy table
│   └── study/                     # Tab 3: bell schedule & academic calendar
├── component/                     # Third-party UI components (calendar v2, notice-bar, mp-html)
├── common/                        # Shared empty-state template
├── images/                        # Tab icons and schedule assets
└── tests/
    └── mockData.test.js           # Unit tests for mock query & request layer
```

---

## Engineering Notes & Known Trade-offs

- **Configuration isolation**: All backend URLs, session relay endpoints, and Mini Program `appid` values are externalized to `config/config.example.js` so no private endpoints or credentials live in source control.
- **Future backend architecture**: Replacing live registrar proxy forwarding with a scheduled server-side sync job backed by Redis/SQLite would further decouple peak query latency from upstream registrar availability, and normalizing the fallback HTML table into JSON would remove client-side HTML rendering overhead.

---

## License

MIT License — see [LICENSE](LICENSE) for details.
