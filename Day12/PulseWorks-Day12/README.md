# PulseWorks - Day 12 Submission

This folder contains the Day 12 API testing and security audit summary.

The API tests are integrated into the existing PulseWorks backend at
[day12_api.test.js](../../pulseworks-ai/backend/tests/day12_api.test.js). The
test summary and dependency audit are in [api-testing-audit.md](./api-testing-audit.md).

Run the test from `pulseworks-ai/backend`:

```sh
npm test -- --runTestsByPath tests/day12_api.test.js
```

The test uses the backend's existing Jest setup and MongoDB memory server.
