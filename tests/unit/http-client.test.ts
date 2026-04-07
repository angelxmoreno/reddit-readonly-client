import { describe, test, expect, beforeEach, mock } from 'bun:test';
import { HttpClient } from '../../src/utils/http-client.js';

const mockFetch = mock();

describe('HttpClient', () => {
  let httpClient: HttpClient;

  beforeEach(() => {
    httpClient = new HttpClient({
      userAgent: 'test-client/1.0.0',
      timeout: 5000,
    });

    global.fetch = mockFetch;
    mockFetch.mockReset();
  });

  test('should make GET request with correct headers', async () => {
    const mockResponse = {
      ok: true,
      status: 200,
      headers: {
        get: (name: string) => name === 'content-type' ? 'application/json' : null,
      },
      json: async () => ({ data: 'test' }),
    };

    mockFetch.mockResolvedValueOnce(mockResponse);

    const result = await httpClient.get('https://example.com/api');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://example.com/api',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          'User-Agent': 'test-client/1.0.0',
          'Accept': 'application/json',
        }),
      })
    );

    expect(result).toEqual({ data: 'test' });
  });

  test('should throw error for non-JSON response', async () => {
    const mockResponse = {
      ok: true,
      status: 200,
      headers: {
        get: (name: string) => name === 'content-type' ? 'text/html' : null,
      },
    };

    mockFetch.mockResolvedValueOnce(mockResponse);

    expect(async () => {
      await httpClient.get('https://example.com/api');
    }).toThrow();
  });

  test('should throw error for HTTP error status', async () => {
    const mockResponse = {
      ok: false,
      status: 404,
      statusText: 'Not Found',
    };

    mockFetch.mockResolvedValueOnce(mockResponse);

    expect(async () => {
      await httpClient.get('https://example.com/api');
    }).toThrow();
  });

  test('should handle timeout', async () => {
    mockFetch.mockImplementationOnce(() =>
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error('AbortError')), 100);
      })
    );

    const shortTimeoutClient = new HttpClient({
      userAgent: 'test-client/1.0.0',
      timeout: 50,
    });

    expect(async () => {
      await shortTimeoutClient.get('https://example.com/slow-api');
    }).toThrow();
  });

  test('should make POST request with body', async () => {
    const mockResponse = {
      ok: true,
      status: 200,
      headers: {
        get: (name: string) => name === 'content-type' ? 'application/json' : null,
      },
      json: async () => ({ success: true }),
    };

    mockFetch.mockResolvedValueOnce(mockResponse);

    await httpClient.request('https://example.com/api', {
      method: 'POST',
      body: JSON.stringify({ key: 'value' }),
      headers: { 'Content-Type': 'application/json' },
    });

    expect(mockFetch).toHaveBeenCalledWith(
      'https://example.com/api',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ key: 'value' }),
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      })
    );
  });
});
