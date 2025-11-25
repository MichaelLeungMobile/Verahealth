export interface StreamChunk {
  type: string;
  content?: string | {
    nodeName?: string;
    content?: string | any;
  };
  nodeName?: string;
}

export interface StreamCallbacks {
  onChunk?: (chunk: StreamChunk) => void;
  onError?: (error: Error) => void;
  onComplete?: () => void;
}

const LOADING = 3;
const DONE = 4;
const POLL_INTERVAL = 100;
const API_URL = 'https://vera-assignment-api.vercel.app/api/stream';

export class StreamService {
  private xhr: XMLHttpRequest | null = null;
  private isAborted: boolean = false;
  private intervalId: NodeJS.Timeout | null = null;

  async stream(prompt: string, callbacks: StreamCallbacks): Promise<void> {
    this.abort();
    this.isAborted = false;

    return new Promise((resolve, reject) => {
      try {
        const url = `${API_URL}?prompt=${encodeURIComponent(prompt)}`;
        this.xhr = new XMLHttpRequest();
        this.xhr.open('GET', url, true);
        this.xhr.setRequestHeader('Accept', 'text/event-stream');
        this.xhr.setRequestHeader('Cache-Control', 'no-cache');

        let buffer = '';
        let lastProcessedLength = 0;
        let hasReceivedData = false;

        const processChunk = () => {
          if (this.isAborted || !this.xhr) return;

          try {
            const responseText = this.xhr.responseText || '';
            
            if (responseText.length > lastProcessedLength) {
              hasReceivedData = true;
              const newData = responseText.slice(lastProcessedLength);
              lastProcessedLength = responseText.length;

              const lines = (buffer + newData).split('\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                const trimmedLine = line.trim();
                if (trimmedLine === ': ping' || trimmedLine === '') continue;
                
                if (trimmedLine.startsWith('data: ')) {
                  const jsonStr = trimmedLine.slice(6).trim();
                  if (jsonStr) {
                    try {
                      const chunk: StreamChunk = JSON.parse(jsonStr);
                      callbacks.onChunk?.(chunk);
                    } catch (error) {
                      if (jsonStr.length > 10) {
                        try {
                          JSON.parse(jsonStr);
                        } catch {
                        }
                      }
                    }
                  }
                }
              }
            }
          } catch (error) {
          }
        };

        this.intervalId = setInterval(() => {
          if (this.xhr && !this.isAborted) {
            if (this.xhr.readyState === LOADING || this.xhr.readyState === DONE) {
              processChunk();
            }
          }
        }, POLL_INTERVAL);

        this.xhr.onreadystatechange = () => {
          if (!this.isAborted) processChunk();
        };

        this.xhr.onload = () => {
          if (this.isAborted) return;

          if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
          }

          try {
            processChunk();

            if (buffer.trim()) {
              const lines = buffer.split('\n');
              for (const line of lines) {
                const trimmedLine = line.trim();
                if (trimmedLine.startsWith('data: ')) {
                  try {
                    const jsonStr = trimmedLine.slice(6).trim();
                    if (jsonStr) {
                      const chunk: StreamChunk = JSON.parse(jsonStr);
                      callbacks.onChunk?.(chunk);
                    }
                  } catch {
                  }
                }
              }
            }

            if (this.xhr && this.xhr.status >= 200 && this.xhr.status < 300) {
              if (hasReceivedData || this.xhr.status === 200) {
                callbacks.onComplete?.();
                resolve();
              } else {
                const error = new Error('No data received from server');
                callbacks.onError?.(error);
                reject(error);
              }
            } else {
              const error = new Error(`HTTP error! status: ${this.xhr?.status || 'unknown'}`);
              callbacks.onError?.(error);
              reject(error);
            }
          } catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            callbacks.onError?.(err);
            reject(err);
          } finally {
            this.xhr = null;
          }
        };

        this.xhr.onerror = () => {
          if (this.isAborted) return;

          if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
          }

          const error = new Error('Network error occurred');
          callbacks.onError?.(error);
          this.xhr = null;
          reject(error);
        };

        this.xhr.onabort = () => {
          if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
          }
          this.xhr = null;
          resolve();
        };

        this.xhr.send();
      } catch (error: any) {
        if (this.intervalId) {
          clearInterval(this.intervalId);
          this.intervalId = null;
        }
        const err = error instanceof Error ? error : new Error(String(error));
        callbacks.onError?.(err);
        reject(err);
      }
    });
  }

  abort(): void {
    this.isAborted = true;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    
    if (this.xhr) {
      this.xhr.abort();
      this.xhr = null;
    }
  }
}
