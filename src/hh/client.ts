import type { Logger } from '../logger.js';
import {
  createHhHttpClient,
  HhHttpError,
  type HhHttpClient,
} from './http.js';
import {
  parseActivityScore,
  parseFirstVacancyId,
  parseResumeStates,
  type ResumeState,
} from './parsers.js';

const RESUMES_URL = 'https://hh.ru/applicant/profile/me';
const TOUCH_URL = 'https://hh.ru/applicant/resumes/touch';
const MAIN_URL = 'https://hh.ru/';

export interface HeadhunterClient {
  getResumeStates(): Promise<ResumeState[]>;
  touchResume(hash: string): Promise<void>;
  getActivityScore(): Promise<number | null>;
  getFirstVacancyId(): Promise<string | null>;
  viewVacancy(id: string): Promise<void>;
}

interface CreateOpts {
  token: string;
  log: Logger;
  http?: HhHttpClient;
}

export function createHeadhunterClient({
  token,
  log,
  http,
}: CreateOpts): HeadhunterClient {
  const client = http ?? createHhHttpClient({ token, log });

  return {
    async getResumeStates() {
      try {
        const html = await client.getHtml(RESUMES_URL);
        return parseResumeStates(html);
      } catch (e) {
        if (e instanceof HhHttpError && e.status === 403) {
          log.warn({ status: 403 }, 'failed to get resume states: bad token');
          return [];
        }
        throw e;
      }
    },

    async touchResume(hash: string) {
      await client.postForm(TOUCH_URL, { resume: hash, undirectable: 'true' });
    },

    async getActivityScore() {
      try {
        const html = await client.getHtml(MAIN_URL);
        return parseActivityScore(html);
      } catch (e) {
        if (e instanceof HhHttpError) {
          log.warn({ status: e.status }, 'failed to get activity score');
          return null;
        }
        throw e;
      }
    },

    async getFirstVacancyId() {
      const html = await client.getHtml(MAIN_URL);
      return parseFirstVacancyId(html);
    },

    async viewVacancy(id: string) {
      const url = `https://hh.ru/vacancy/${id}?from=applicant_recommended&hhtmFrom=main`;
      try {
        await client.getHtml(url);
        log.info({ id }, 'viewed vacancy');
      } catch (e) {
        if (e instanceof HhHttpError && e.status === 404) {
          log.warn({ id }, 'vacancy not found (deleted)');
          return;
        }
        throw e;
      }
    },
  };
}
