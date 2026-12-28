# Legacy transfer test suite

Standalone Node.js `node:test` contracts. No old WEBCOOK modules or package dependencies are imported. These tests translate portable quality behaviours found in legacy test cases into independent acceptance checks for the new repository. Run with:

```bash
node --test tests/legacy-transfer/*.test.mjs
```

These are baseline contracts, not full integration tests for current CHAYTON.