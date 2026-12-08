import { SITE_URL } from '../constants/urls';
import { ISSUE_PETITION_TEMPLATE } from '../generated/issue-petition-template';
import { IssueDetailResponse } from '../types/civica-api.types';

/**
 * The per-issue agent file served at /issue/<id>.md (see src/server.ts).
 *
 * The person copies one line from the issue page into their AI assistant; the line
 * points here. The file holds the steps (src/content/agent/issue-petition.md) and,
 * after them, the issue's data as JSON. Issue text is written by citizens, so none
 * of it goes into the headings or the steps, and the characters that could imitate
 * markup or close the code fence are escaped.
 */

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The panel's title and its count button. The file names both, so the agent can point the person to them. */
export const AGENT_PANEL_TITLE = 'Trimite cu asistentul AI';
export const AGENT_SENT_LABEL = 'Am trimis';

/** Only an id in this shape is ever looked up or written into a file. */
export function isIssueId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function issuePageUrl(id: string): string {
  return `${SITE_URL}/issue/${id}`;
}

export function issueAgentFileUrl(id: string): string {
  return `${issuePageUrl(id)}.md`;
}

/** The line the issue page offers to copy. No issue text goes into it. */
export function issueAgentPrompt(id: string): string {
  return `Trimite o petiție pentru această problemă de pe Civiti. Citește integral ${issueAgentFileUrl(id)} și urmează pașii.`;
}

/** Shape of the JSON block at the end of the file. */
export interface IssueAgentData {
  id: string;
  page: string;
  status: string;
  title: string;
  category: string;
  urgency: string;
  address: string;
  district: string | null;
  latitude: number;
  longitude: number;
  reportedAt: string;
  emailsSent: number;
  description: string;
  desiredOutcome: string | null;
  communityImpact: string | null;
  photos: string[];
  authorities: {
    authorityId: string | null;
    name: string;
    email: string;
    verified: boolean;
  }[];
}

export function issueAgentData(issue: IssueDetailResponse): IssueAgentData {
  return {
    id: issue.id,
    page: issuePageUrl(issue.id),
    status: issue.status,
    title: issue.title,
    category: issue.category,
    urgency: issue.urgency,
    address: issue.address,
    district: issue.district || null,
    latitude: issue.latitude,
    longitude: issue.longitude,
    reportedAt: issue.createdAt,
    emailsSent: issue.emailsSent,
    description: issue.description,
    desiredOutcome: issue.desiredOutcome?.trim() || null,
    communityImpact: issue.communityImpact?.trim() || null,
    photos: (issue.photos ?? []).map(photo => photo.url),
    // The API fills a predefined authority's email from Civiti's authorities table,
    // the same records list_authorities returns. A custom one is whatever the
    // reporter typed, so the agent has to ask before writing to it.
    authorities: (issue.authorities ?? []).map(authority => ({
      authorityId: authority.authorityId ?? null,
      name: authority.name,
      email: authority.email,
      verified: authority.isPredefined && !!authority.authorityId,
    })),
  };
}

/**
 * JSON with every backtick and angle bracket written as a \u escape. Pretty-printed
 * JSON never starts a line inside a string, so no value can open or close a fence;
 * the escapes also keep a value from imitating a tag such as untrusted-user-content.
 */
export function escapedJson(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(
    /[`<>]/g,
    char => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

/** The full file for an Active issue. */
export function buildIssueAgentFile(issue: IssueDetailResponse, fetchedAt: Date): string {
  const id = issue.id;
  const fields: Record<string, string> = {
    ISSUE_ID: id,
    ISSUE_URL: issuePageUrl(id),
    FILE_URL: issueAgentFileUrl(id),
    FETCHED_AT: fetchedAt.toISOString(),
    ISSUE_DATA: escapedJson(issueAgentData(issue)),
  };
  // One pass, so a value that happens to contain {{…}} is never expanded again.
  return ISSUE_PETITION_TEMPLATE.replace(/\{\{([A-Z_]+)\}\}/g, (match, key: string) => fields[key] ?? match);
}

export type IssueAgentStopReason = 'resolved' | 'closed' | 'no-authorities' | 'not-found' | 'unavailable';

const STOP_TEXT: Record<IssueAgentStopReason, { why: string; tell: string }> = {
  resolved: {
    why: 'This issue is marked Resolved on Civiti, so it no longer takes petitions.',
    tell: 'Problema e marcată ca rezolvată pe Civiti, așa că nu mai trimit petiții pentru ea. Dacă de fapt nu e rezolvată, cine a raportat-o o poate redeschide, iar tu o poți raporta din nou pe civiti.ro.',
  },
  closed: {
    why: 'This issue is not open for petitions on Civiti.',
    tell: 'Problema nu este activă pe Civiti, așa că nu acceptă petiții.',
  },
  'no-authorities': {
    why: 'No authority is linked to this issue, so there is no one to send a petition to.',
    tell: 'Problema nu are nicio autoritate asociată, așa că nu am cui trimite petiția.',
  },
  'not-found': {
    why: 'Civiti has no public issue with this id. It may have been removed, or it is not approved yet.',
    tell: 'Nu am găsit problema pe Civiti. Poate a fost ștearsă sau nu e aprobată încă. Deschide din nou pagina problemei și copiază încă o dată mesajul.',
  },
  unavailable: {
    why: 'Civiti could not load this issue just now.',
    tell: 'Civiti nu răspunde acum. Încearcă din nou peste câteva minute, cu același mesaj.',
  },
};

/** Short plain-text answer when there is nothing to send: says stop, and why. */
export function buildIssueStopFile(id: string, reason: IssueAgentStopReason): string {
  const { why, tell } = STOP_TEXT[reason];
  const page = isIssueId(id) ? issuePageUrl(id) : `${SITE_URL}/`;
  return `# No petition to send

${why} Do not draft or send a petition for it, from this file, the issue page or memory.

Tell the person, in Romanian: "${tell}"

Issue page: ${page}
`;
}
