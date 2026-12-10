# Day 12 - PulseWorks API Testing and Security Audit

The tests exercise the existing PulseWorks app; the Day 12 student API remains unchanged.

## API tests

Test file: [PulseWorks Day 12 API tests](../Day11/PULSEWORKS%20AI/backend/tests/day12_api.test.js)

Run from `Day11/PULSEWORKS AI/backend`:

```powershell
npm test
```

Result: 3 suites passed, 25 tests passed. Coverage includes valid and invalid registration/login, authenticated dashboard task statistics and task listing, analytics status/priority/member breakdowns, and unauthenticated access.

## Security audit

Initial `npm audit`: 27 vulnerabilities (21 moderate, 5 high, 1 critical).

The critical finding was `tar` (through `bcrypt@5` -> `@mapbox/node-pre-gyp`), which can allow arbitrary file writes/path traversal when extracting a crafted archive. `npm audit fix` was attempted without `--force`; it did not resolve this vulnerable dependency chain. Upgrading to `bcrypt@^6.0.0` removed the old native-helper chain while retaining the app's `hash`/`compare` calls.

Final `npm audit`: 24 vulnerabilities (20 moderate, 4 high, 0 critical). High findings remain in `ws` (memory exhaustion denial of service) and Zod (memory exhaustion during validation). Their suggested fixes involve breaking dependency changes, so `npm audit fix --force` was not run.
