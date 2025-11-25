import { StreamService } from '../../utils/streamService';

// Mock XMLHttpRequest
class MockXMLHttpRequest {
  open = jest.fn();
  setRequestHeader = jest.fn();
  send = jest.fn();
  abort = jest.fn();
  readyState = 0;
  status = 200;
  responseText = '';
  
  onreadystatechange: (() => void) | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onabort: (() => void) | null = null;

  static readonly UNSENT = 0;
  static readonly OPENED = 1;
  static readonly HEADERS_RECEIVED = 2;
  static readonly LOADING = 3;
  static readonly DONE = 4;
}

describe('StreamService', () => {
  let originalXHR: typeof XMLHttpRequest;
  let mockXHR: MockXMLHttpRequest;

  beforeEach(() => {
    // Save original
    originalXHR = global.XMLHttpRequest as any;
    
    // Create mock
    mockXHR = new MockXMLHttpRequest() as any;
    mockXHR.readyState = MockXMLHttpRequest.UNSENT;
    
    // Replace global XMLHttpRequest
    (global as any).XMLHttpRequest = jest.fn(() => mockXHR) as any;
    (global as any).XMLHttpRequest.UNSENT = 0;
    (global as any).XMLHttpRequest.OPENED = 1;
    (global as any).XMLHttpRequest.HEADERS_RECEIVED = 2;
    (global as any).XMLHttpRequest.LOADING = 3;
    (global as any).XMLHttpRequest.DONE = 4;
  });

  afterEach(() => {
    // Restore original
    global.XMLHttpRequest = originalXHR;
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('should create an instance', () => {
    const service = new StreamService();
    expect(service).toBeInstanceOf(StreamService);
  });

  it('should abort existing stream when starting new one', async () => {
    jest.useFakeTimers();
    const service = new StreamService();
    
    const onChunk = jest.fn();
    const onError = jest.fn();
    const onComplete = jest.fn();

    // Start first stream
    const promise1 = service.stream('test1', { onChunk, onError, onComplete });
    
    // Start second stream (should abort first)
    const promise2 = service.stream('test2', { onChunk, onError, onComplete });
    
    expect(mockXHR.abort).toHaveBeenCalled();
    
    jest.useRealTimers();
  });

  it('should call onChunk when receiving valid SSE data', (done) => {
    const service = new StreamService();
    
    const onChunk = jest.fn((chunk) => {
      expect(chunk.type).toBe('NodeChunk');
      expect(chunk.content.nodeName).toBe('STREAM');
      expect(chunk.content.content).toBe('Test content');
      done();
    });
    const onError = jest.fn();
    const onComplete = jest.fn();

    service.stream('test', { onChunk, onError, onComplete });

    // Simulate response
    mockXHR.readyState = MockXMLHttpRequest.LOADING;
    mockXHR.responseText = 'data: {"type":"NodeChunk","content":{"nodeName":"STREAM","content":"Test content"}}\n\n';
    
    // Trigger processing
    setTimeout(() => {
      if (mockXHR.onreadystatechange) {
        mockXHR.onreadystatechange();
      }
    }, 10);
  });

  it('should call onError on network error', (done) => {
    const service = new StreamService();
    
    const onChunk = jest.fn();
    const onError = jest.fn((error) => {
      try {
        expect(error.message).toBe('Network error occurred');
        done();
      } catch (e) {
        done(e);
      }
    });
    const onComplete = jest.fn();

    service.stream('test', { onChunk, onError, onComplete }).catch(() => {
      // Ignore promise rejection, we're testing the callback
    });

    // Simulate error after a short delay
    setTimeout(() => {
      if (mockXHR.onerror) {
        mockXHR.onerror();
      }
    }, 10);
  });

  it('should call onComplete when stream finishes', (done) => {
    const service = new StreamService();
    
    const onChunk = jest.fn();
    const onError = jest.fn();
    const onComplete = jest.fn(() => {
      expect(onComplete).toHaveBeenCalled();
      done();
    });

    service.stream('test', { onChunk, onError, onComplete });

    // Simulate completion
    setTimeout(() => {
      mockXHR.readyState = MockXMLHttpRequest.DONE;
      mockXHR.status = 200;
      mockXHR.responseText = 'data: {"type":"NodeChunk","content":{"nodeName":"STREAM","content":"test"}}\n\n';
      
      if (mockXHR.onload) {
        mockXHR.onload();
      }
    }, 10);
  });

  it('should abort stream when abort is called', () => {
    const service = new StreamService();
    
    service.stream('test', {
      onChunk: jest.fn(),
      onError: jest.fn(),
      onComplete: jest.fn(),
    });

    service.abort();
    
    expect(mockXHR.abort).toHaveBeenCalled();
  });
});

