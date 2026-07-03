import { describe, it, expect, vi, afterEach } from 'vitest';
import pino from 'pino';
import {
  createHhHttpClient,
  HhHttpError,
  extractXsrfFromCookies,
} from '../src/hh/http.js';

const log = pino({ level: 'silent' });

const makeResponse = (opts: {
  ok?: boolean;
  status?: number;
  cookies?: string[];
  body?: string;
}) =>
  ({
    ok: opts.ok ?? true,
    status: opts.status ?? 200,
    headers: { getSetCookie: () => opts.cookies ?? [] },
    text: async () => opts.body ?? '',
  }) as unknown as Response;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('extractXsrfFromCookies', () => {
  it('finds the xsrf value', () => {
    expect(extractXsrfFromCookies(['_xsrf=abc123; Path=/', 'other=1'])).toBe('abc123');
  });

  it('returns undefined when absent', () => {
    expect(extractXsrfFromCookies(['other=1'])).toBeUndefined();
  });
});

describe('HhHttpClient', () => {
  it('getHtml returns body and captures xsrf for subsequent calls', async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
      makeResponse({ body: '<html lang="ru"></html>', cookies: ['_xsrf=token123; Path=/'] })
    );
    vi.stubGlobal('fetch', fetchMock);

    const client = createHhHttpClient({ token: 'hh', log });
    const html = await client.getHtml('https://hh.ru/applicant/resumes');
    expect(html).toBe('<html lang="ru"></html>');

    await client.getHtml('https://hh.ru/applicant/resumes');
    const secondHeaders = fetchMock.mock.calls[1][1].headers as Record<string, string>;
    expect(secondHeaders['x-xsrftoken']).toBe('token123');
  });

  it('getHtml throws HhHttpError on non-ok response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => makeResponse({ ok: false, status: 403 })));
    const client = createHhHttpClient({ token: 'hh', log });
    await expect(client.getHtml('https://hh.ru/')).rejects.toBeInstanceOf(HhHttpError);
  });

  it('postForm sends a POST with FormData body', async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
      makeResponse({})
    );
    vi.stubGlobal('fetch', fetchMock);
    const client = createHhHttpClient({ token: 'hh', log });

    await client.postForm('https://hh.ru/touch', {
      resume: 'abc',
      undirectable: 'true',
    });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe('POST');
    expect(init.body).toBeInstanceOf(FormData);
  });

  it('follows redirects and re-sends the auth cookie on each hop', async () => {
    const redirectResp = {
      ok: false,
      status: 302,
      headers: {
        getSetCookie: () => ['_xsrf=hopped; Path=/'],
        get: (name: string) =>
          name.toLowerCase() === 'location'
            ? 'https://togliatti.hh.ru/applicant/resumes'
            : null,
      },
      text: async () => '',
    } as unknown as Response;

    const calls: { url: string; cookie?: string }[] = [];
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      calls.push({
        url: String(url),
        cookie: (init.headers as Record<string, string>).Cookie,
      });
      return calls.length === 1
        ? redirectResp
        : makeResponse({ body: '<html lang="ru">final</html>' });
    });
    vi.stubGlobal('fetch', fetchMock);

    const client = createHhHttpClient({ token: 'hh', log });
    const html = await client.getHtml('https://hh.ru/applicant/resumes');

    expect(html).toBe('<html lang="ru">final</html>');
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe('https://hh.ru/applicant/resumes');
    expect(calls[1].url).toBe('https://togliatti.hh.ru/applicant/resumes');
    expect(calls[1].cookie).toContain('hhtoken=hh;');
  });
});
