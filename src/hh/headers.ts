const BASE_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:153.0) Gecko/20100101 Firefox/153.0',
  Accept: '*/*',
};

export function buildHeaders(token: string, xsrf?: string): Record<string, string> {
  if (!token) {
    throw new Error('HH token is required');
  }

  const headers: Record<string, string> = {
    ...BASE_HEADERS,
    Cookie: `hhtoken=${token};`,
  };

  if (xsrf) {
    headers.Cookie += `_xsrf=${xsrf};`;
    headers['x-xsrftoken'] = xsrf;
  }

  return headers;
}
