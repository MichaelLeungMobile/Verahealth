# Testing Guide

This document describes the testing setup and how to run tests for the Vera Health application.

## Test Structure

### Unit Tests
Located in `__tests__/utils/`:
- `textParser.test.ts` - Tests for text parsing utilities
- `streamService.test.ts` - Tests for SSE streaming service

### End-to-End Tests
Located in `__tests__/e2e/`:
- `ClinicalQuestionScreen.test.tsx` - E2E tests for the main screen

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage
```bash
npm run test:coverage
```

## Test Coverage

### Text Parser Tests
- ✅ Parses simple text without tags
- ✅ Parses single guideline tag
- ✅ Parses single drug tag
- ✅ Parses multiple tags
- ✅ Parses text with tags
- ✅ Handles incomplete tags during streaming
- ✅ Handles nested content in tags
- ✅ Handles empty tags
- ✅ Formats tag names correctly

### Stream Service Tests
- ✅ Creates instance correctly
- ✅ Aborts existing stream when starting new one
- ✅ Calls onChunk when receiving valid SSE data
- ✅ Calls onError on network error
- ✅ Calls onComplete when stream finishes
- ✅ Aborts stream when abort is called

### E2E Tests
- ✅ Renders input field
- ✅ Allows user to type a question
- ✅ Shows thinking indicator when streaming starts
- ✅ Displays question after submission
- ✅ Clears input after submission
- ✅ Displays error message on stream error

## Known Issues and Fixes

### Issue: Response not showing on screen
**Root Cause**: XMLHttpRequest in React Native doesn't support incremental streaming the same way as web browsers. The `responseText` property might not be available until the request is complete.

**Fix Applied**:
1. Added polling mechanism to check for new data every 100ms
2. Improved error handling for incomplete JSON during streaming
3. Added validation to ensure data is received before completing
4. Better handling of responseText availability

### Issue: "Response body is not readable" error
**Root Cause**: Fetch API's `response.body.getReader()` is not available in React Native.

**Fix Applied**: Switched to XMLHttpRequest which is more compatible with React Native.

## Debugging

To enable debug logging, check the console output. The streaming service logs:
- Chunk reception
- Parsing errors (for invalid JSON)
- Network errors
- Completion status

## Future Improvements

1. Add integration tests with mock API server
2. Add visual regression tests
3. Add performance tests for streaming
4. Add accessibility tests

