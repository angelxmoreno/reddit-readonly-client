/**
 * Configuration for the low-level HTTP client.
 */
export interface HttpClientConfig {
  /** User agent header sent on every request. */
  userAgent: string;
  /** Default request timeout in milliseconds. */
  timeout: number;
}

/**
 * Per-request overrides for the low-level HTTP client.
 */
export interface RequestOptions {
  /** HTTP method to use. */
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  /** Additional request headers. */
  headers?: Record<string, string>;
  /** Serialized request body for non-GET requests. */
  body?: string;
  /** Timeout override in milliseconds. */
  timeout?: number;
}

/**
 * Minimal fetch wrapper used by the Reddit client.
 *
 * @remarks
 * The wrapper enforces JSON responses and converts aborted requests into a
 * timeout error message.
 */
export class HttpClient {
  protected readonly config: HttpClientConfig;

  /**
   * @param config - Default headers and timeout behavior.
   */
  constructor(config: HttpClientConfig) {
    this.config = config;
  }

  /**
   * Issues an HTTP request and parses the JSON response body.
   *
   * @param url - Absolute request URL.
   * @param options - Request overrides.
   * @returns The parsed JSON payload.
   * @remarks
   * Throws when the response status is non-success, the content type is not JSON,
   * or the request exceeds the configured timeout.
   */
  async request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const controller = new AbortController();
    const timeout = options.timeout || this.config.timeout;

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, timeout);

    try {
      const response = await fetch(url, {
        method: options.method || 'GET',
        headers: {
          'User-Agent': this.config.userAgent,
          'Accept': 'application/json',
          ...options.headers,
        },
        body: options.body,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType?.includes('application/json')) {
        throw new Error(`Expected JSON response, got ${contentType}`);
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${timeout}ms`);
      }
      throw error;
    }
  }

  /**
   * Issues a JSON `GET` request.
   *
   * @param url - Absolute request URL.
   * @param headers - Optional additional headers.
   * @returns The parsed JSON payload.
   */
  async get<T>(url: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(url, headers ? { method: 'GET', headers } : { method: 'GET' });
  }
}
