import { describe, it, expect, vi } from 'vitest';
import pino from 'pino';
import { createHeadhunterClient } from '../src/hh/client.js';
import { HhHttpError, type HhHttpClient } from '../src/hh/http.js';

const log = pino({ level: 'silent' });

const makeHttp = (impl: Partial<HhHttpClient>): HhHttpClient => ({
  getHtml: impl.getHtml ?? (async () => ''),
  postForm: impl.postForm ?? (async () => {}),
});

const RESUMES_HTML =
  '<div><div><a data-qa="resume-card-link_0" href="/resume/AAA?x=1">R</a></div>' +
  '<span data-qa="resume-update-button-text">Поднять</span></div>';

describe('HeadhunterClient', () => {
  it('getResumeStates parses html from the http layer', async () => {
    const http = makeHttp({ getHtml: async () => RESUMES_HTML });
    const client = createHeadhunterClient({ token: 't', log, http });
    expect(await client.getResumeStates()).toEqual([{ hash: 'AAA', canBump: true }]);
  });

  it('getResumeStates returns [] on a 403', async () => {
    const http = makeHttp({
      getHtml: async () => {
        throw new HhHttpError(403, 'https://hh.ru/applicant/resumes');
      },
    });
    const client = createHeadhunterClient({ token: 't', log, http });
    expect(await client.getResumeStates()).toEqual([]);
  });

  it('touchResume posts resume + undirectable', async () => {
    const postForm = vi.fn(async () => {});
    const client = createHeadhunterClient({
      token: 't',
      log,
      http: makeHttp({ postForm }),
    });
    await client.touchResume('HASH');
    expect(postForm).toHaveBeenCalledWith(
      'https://hh.ru/applicant/resumes/touch',
      { resume: 'HASH', undirectable: 'true' }
    );
  });

  it('getActivityScore delegates to the parser', async () => {
    const http = makeHttp({
      getHtml: async () => '<span data-qa="activity-score">42%</span>',
    });
    const client = createHeadhunterClient({ token: 't', log, http });
    expect(await client.getActivityScore()).toBe(42);
  });
});
