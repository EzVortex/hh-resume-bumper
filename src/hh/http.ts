import type { Logger } from '../logger.js';
import { buildHeaders } from './headers.js';

export class HhHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly url: string
  ) {
    super(`HTTP ${status} for ${url}`);
    this.name = 'HhHttpError';
  }
}

export interface HhHttpClient {
  getHtml(url: string): Promise<string>;
  postForm(url: string, fields: Record<string, string>): Promise<void>;
}

interface CreateOpts {
  token: string;
  log: Logger;
}

export function extractXsrfFromCookies(cookies: string[]): string | undefined {
  return cookies
    .find((c) => c.includes('_xsrf='))
    ?.split('_xsrf=')[1]
    ?.split(';')[0];
}

const MAX_REDIRECTS = 5;

export function createHhHttpClient({ token, log }: CreateOpts): HhHttpClient {
  let xsrf: string | undefined;

  const captureXsrf = (res: Response): void => {
    const cookies = res.headers.getSetCookie();
    const next = extractXsrfFromCookies(cookies);
    if (next) xsrf = next;
  };

  const request = async (
    method: string,
    url: string,
    body?: FormData
  ): Promise<Response> => {
    let currentUrl = url;
    let currentMethod = method;
    let currentBody = body;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      let res: Response;
      try {
        res = await fetch(currentUrl, {
          method: currentMethod,
          headers: buildHeaders(token, xsrf),
          body: currentMethod === 'GET' ? undefined : currentBody,
          redirect: 'manual',
        });
      } catch (e) {
        log.error({ url: currentUrl, err: String(e) }, 'network error');
        throw new HhHttpError(0, currentUrl);
      }
      captureXsrf(res);

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) return res;
        currentUrl = new URL(location, currentUrl).toString();
        if (res.status === 301 || res.status === 302 || res.status === 303) {
          currentMethod = 'GET';
          currentBody = undefined;
        }
        continue;
      }
      return res;
    }
    throw new HhHttpError(0, url);
  };

  const getHtml = async (url: string): Promise<string> => {
    const res = await request('GET', url);
    if (!res.ok) throw new HhHttpError(res.status, url);
    return res.text();
  };

  const postForm = async (
    url: string,
    fields: Record<string, string>
  ): Promise<void> => {
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) {
      body.append(key, value);
    }
    const res = await request('POST', url, body);
    if (!res.ok) throw new HhHttpError(res.status, url);
  };

  return { getHtml, postForm };
}
