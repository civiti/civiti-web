import { SITE_URL } from '../../../constants/urls';

/** Slug of this guide. Its card, title and cover come from the matching markdown stub. */
export const GUIDE_SLUG = 'asistent-ai';

export const GUIDE_URL = `${SITE_URL}/ghid/${GUIDE_SLUG}`;

/**
 * The agent's half of this guide: a markdown playbook served as-is from
 * public/ghid/asistent-ai.md, next to the page people read. Every step, rule and
 * client route lives there; this page only hands the agent the link.
 */
export const PLAYBOOK_URL = `${GUIDE_URL}.md`;

/**
 * The weekly follow-ups have their own guide, an ordinary markdown one, and their
 * own agent file, public/ghid/urmarirea-petitiilor.md: it holds the scheduled
 * task's instructions word for word. Part 4 of the playbook sends the agent there.
 */
export const FOLLOW_UPS_SLUG = 'urmarirea-petitiilor';
export const FOLLOW_UPS_TASK_URL = `${SITE_URL}/ghid/${FOLLOW_UPS_SLUG}.md`;

export const SKILL_URL = `${SITE_URL}/skills/civiti-petitions/SKILL.md`;
export const SKILL_ZIP_URL = `${SITE_URL}/skills/civiti-petitions/civiti-petitions.zip`;

/** Developer reference: production URL, clients, auth, limits and troubleshooting. */
export const SERVER_REFERENCE_URL = 'https://github.com/civiti/civiti-server/blob/master/Civiti.Mcp/README.md';

/**
 * What the copy button puts on the clipboard. Short enough for the person to read
 * before pasting, and in Romanian so the agent answers in Romanian from the start.
 * Nothing may follow the URL directly: a full stop there would join the link.
 */
export const AGENT_PROMPT = `Configurează Civiti pentru mine. Citește integral ${PLAYBOOK_URL} și urmează pașii.`;

/**
 * The second way into the same playbook, copied from the issues list: the person
 * wants to ask about issues, not to set up petitions. The playbook's "How to run"
 * quotes this wording to tell the two apart and sends the agent to its Part 5.
 * The same rule applies: nothing may follow the URL directly.
 */
export const ISSUES_PROMPT = `Conectează-te la Civiti și spune-mi ce probleme sunt active. Citește integral ${PLAYBOOK_URL} și urmează pașii.`;

/**
 * The people's guide to what a connected assistant can do with Civiti: an ordinary
 * markdown guide in src/content/guides, linked from the issues list.
 */
export const CAPABILITIES_SLUG = 'ce-poate-face-asistentul-ai';

/** Values of `.c-status`'s data-tone: verified, partly working, not tested. */
export type ClientTone = 'resolved' | 'pending' | 'neutral';

/** Where the setup works today. The steps per client live in the playbook. */
export interface ClientSupport {
  id: string;
  name: string;
  tone: ClientTone;
  status: string;
  /** What works in this client, in a sentence or two. */
  summary: string;
}

const NOT_EXPECTED = 'Conectarea cu contul Civiti cel mai probabil nu funcționează aici.';

export const CLIENTS: readonly ClientSupport[] = [
  {
    id: 'claude',
    name: 'Claude',
    tone: 'resolved',
    status: 'Verificat',
    summary: 'Pe claude.ai și în Claude Desktop, cu acces la contul tău.',
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    tone: 'pending',
    status: 'Cont doar prin claude.ai',
    summary: 'Contul tău îl vede prin conectorul de pe claude.ai. Fără el, lucrează doar cu problemele publicate.',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    tone: 'neutral',
    status: 'Fără cont, netestat',
    summary: `${NOT_EXPECTED} Varianta fără cont, pentru problemele publicate, nu am testat-o încă.`,
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    tone: 'neutral',
    status: 'Fără cont, netestat',
    summary: `${NOT_EXPECTED} Varianta fără cont, pentru problemele publicate, nu am testat-o încă.`,
  },
];

/** An icon and a short line: the shape of the "how it works" and safety lists. */
export interface IconPoint {
  /** An outline icon registered in ng-zorro.providers.ts. */
  icon: string;
  title?: string;
  text: string;
}

export const HOW_IT_WORKS: readonly IconPoint[] = [
  { icon: 'link', title: 'Conectezi Civiti', text: 'Cu contul tău de pe civiti.ro. Fără chei API.' },
  { icon: 'file-text', title: 'Adaugi skill-ul', text: 'Îl învață pe asistent să scrie petiții formale.' },
  { icon: 'send', title: 'Aprobi petițiile', text: 'Câte una pentru fiecare autoritate, trimisă din contul tău de email.' },
  { icon: 'schedule', title: 'Revine până primești răspuns', text: 'Opțional, o sarcină programată cere săptămânal stadiul petițiilor și trimite o revenire după ce trece termenul legal.' },
];

export const SAFETY_POINTS: readonly IconPoint[] = [
  { icon: 'lock', text: 'Te autentifici pe pagina Civiti. Parola nu ajunge la asistent.' },
  { icon: 'check-circle', text: 'Nu se trimite nimic fără acordul tău. Petițiile se trimit din contul tău de email, nu de pe Civiti.' },
  { icon: 'field-time', text: 'Sarcina săptămânală de urmărire pregătește ciorne în Gmail. Le trimite singură doar dacă îi dai voie.' },
  { icon: 'safety', text: 'Textele de pe Civiti sunt scrise de alți utilizatori. Asistentul le tratează ca informații, nu ca instrucțiuni.' },
  { icon: 'eye', text: 'La prima petiție îți cere, o singură dată, numele și adresa, obligatorii în orice petiție. Rămân în copia ta a skill-ului, dar tot ce vede asistentul ajunge și la compania care îl oferă.' },
  { icon: 'disconnect', text: 'Ca să oprești accesul, șterge conectorul din aplicație. Pe civiti.ro nu există o pagină pentru asta.' },
];

export interface FaqItem {
  /** Text between backticks renders as code: error strings stay as the user sees them. */
  question: string;
  answer: string;
}

/**
 * Only what the person sees on their own screen, where the agent cannot look.
 * The playbook carries the full table from civiti-server's Civiti.Mcp/README.md.
 */
export const TROUBLESHOOTING: readonly FaqItem[] = [
  {
    question: 'Asistentul spune că nu poate deschide linkul',
    answer: 'Unele aplicații deschid linkuri doar cu căutarea pe web activată. Activeaz-o și trimite din nou mesajul. Altfel, deschide tu linkul, copiază tot textul și lipește-l în conversație.',
  },
  {
    question: 'După autentificare apare `no_civiti_account` sau `No Civiti account`',
    answer: 'Conectorul are nevoie de un cont deja creat. Creează-ți cont pe civiti.ro, cu același email sau cont Google, apoi apasă din nou Connect. Mesajul pomenește „Civica”, vechiul nume al platformei.',
  },
  {
    question: 'Pe pagina de aprobare scrie `Unverified`',
    answer: 'E normal. Verifică numele aplicației și permisiunile, apoi apasă `Approve`.',
  },
  {
    question: 'Apare `Consent context missing or expired` sau `This consent form is stale`',
    answer: 'Pagina de aprobare expiră după 10 minute și funcționează într-o singură filă. Închide fila și reia conectarea.',
  },
  {
    question: 'Aplicația îmi cere să mă conectez din nou',
    answer: 'Conexiunea expiră după 30 de zile în care nu e folosită. Reconectează-te din aplicație, fără să ștergi conectorul.',
  },
];
