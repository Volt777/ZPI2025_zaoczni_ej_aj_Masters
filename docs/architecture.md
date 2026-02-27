**System Architecture**
This project is a Vite + React single-page frontend that fetches exchange-rate data from the NBP API, computes statistics, and renders results as tables and charts.

**Main Layers**
1. Presentation layer: React components that render UI and handle user interactions.
2. Domain layer: Analysis functions that compute statistics and histogram bins.
3. Data access layer: NBP API client that fetches rate data and builds normalized time series.
4. Utility layer: Date helpers, constants, and error mapping used across the app.

**Component Responsibilities**
1. `src/App.jsx` is the root component, holds global error state, and composes sections.
2. `src/components/SectionA.jsx` manages Section A inputs and runs session/statistics analysis.
3. `src/components/SectionB.jsx` manages Section B inputs and runs histogram analysis.
4. `src/components/FormControls.jsx` provides reusable form inputs.
5. `src/components/HistogramChart.jsx` renders the histogram with Recharts.

**Domain Logic**
1. `src/lib/analysis.js` computes session counts, statistics, and histogram bins.
2. `src/lib/math.js` provides numeric utilities, rounding, and histogram building.

**Data Access**
1. `src/lib/nbpClient.js` fetches NBP rate data in API-sized chunks and builds a real series for a base/quote pair.
2. `src/lib/errorHandling.js` maps errors to user-facing messages.

**Utilities**
1. `src/lib/dateRange.js` builds date ranges for analysis and histogram windows.
2. `src/lib/dateUtils.js` formats dates and computes date arithmetic.
3. `src/lib/constants.js` stores currency, period, and granularity options.

**Key Flows**
1. Section A (analysis):
User selects base/quote/period, Section A requests a series from `realSeries`, computes session counts and statistics, and renders tables.
2. Section B (histogram):
User selects base/quote/granularity, Section B requests a series from `realSeries`, computes histogram bins, and renders the chart.

**Error Handling**
Errors from fetch or timeout are converted to user-friendly messages via `resolveErrorMessage` and displayed at the top of the page.

**Testing**
Unit tests cover math helpers, histogram building, and error handling in `src/tests`.
