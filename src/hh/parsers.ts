import * as cheerio from 'cheerio';

export interface ResumeState {
  hash: string;
  canBump: boolean;
}

const BUMP_TEXT_SELECTORS = [
  'span[data-qa*="resume-update-button-text"]',
  'button[data-qa*="resume-update-button"]',
];

export function parseResumeStates(html: string): ResumeState[] {
  const $ = cheerio.load(html);
  const states: ResumeState[] = [];

  $('a[data-qa^="resume-card-link"]').each((_, el) => {
    const href = $(el).attr('href') ?? '';
    const hash = href.split('/resume/')[1]?.split('?')[0];
    if (!hash) return;

    const card = $(el).parent().parent();
    let canBump = false;
    for (const selector of BUMP_TEXT_SELECTORS) {
      const text = card.find(selector).eq(0).text().trim();
      if (text.includes('Поднять')) {
        canBump = true;
        break;
      }
    }
    states.push({ hash, canBump });
  });

  return states;
}

export function parseActivityScore(html: string): number | null {
  const $ = cheerio.load(html);
  const raw = $('[data-qa="activity-score"]').eq(0).text().trim();
  if (!raw) return null;
  const value = Number(raw.split('%')[0]);
  return Number.isFinite(value) ? value : null;
}

export function parseFirstVacancyId(html: string): string | null {
  const $ = cheerio.load(html);
  const href =
    $('[data-qa*="vacancy-serp__vacancy"]')
      .eq(0)
      .find('[data-qa="serp-item__title"]')
      .attr('href') ?? '';
  const id = href.split('/vacancy/')[1]?.split('?')[0];
  return id || null;
}
