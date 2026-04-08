/**
 * Common email patterns used by companies.
 * Given a first name "John" and last name "Doe" and domain "acme.com",
 * generates candidate email addresses.
 */
export function generateEmailCandidates(
  firstName: string,
  lastName: string,
  domain: string
): { email: string; pattern: string; priority: number }[] {
  const f = firstName.toLowerCase().trim();
  const l = lastName.toLowerCase().trim();
  const fi = f[0]; // first initial
  const li = l[0]; // last initial

  return [
    { email: `${f}.${l}@${domain}`, pattern: 'first.last', priority: 1 },
    { email: `${f}${l}@${domain}`, pattern: 'firstlast', priority: 2 },
    { email: `${fi}${l}@${domain}`, pattern: 'flast', priority: 3 },
    { email: `${f}@${domain}`, pattern: 'first', priority: 4 },
    { email: `${f}${li}@${domain}`, pattern: 'firstl', priority: 5 },
    { email: `${f}_${l}@${domain}`, pattern: 'first_last', priority: 6 },
    { email: `${f}-${l}@${domain}`, pattern: 'first-last', priority: 7 },
    { email: `${l}.${f}@${domain}`, pattern: 'last.first', priority: 8 },
    { email: `${l}@${domain}`, pattern: 'last', priority: 9 },
  ];
}

/**
 * Detect the email pattern from a known email address
 */
export function detectEmailPattern(
  email: string,
  firstName: string,
  lastName: string
): string | null {
  const local = email.split('@')[0].toLowerCase();
  const f = firstName.toLowerCase();
  const l = lastName.toLowerCase();
  const fi = f[0];

  if (local === `${f}.${l}`) return 'first.last';
  if (local === `${f}${l}`) return 'firstlast';
  if (local === `${fi}${l}`) return 'flast';
  if (local === f) return 'first';
  if (local === `${f}${l[0]}`) return 'firstl';
  if (local === `${f}_${l}`) return 'first_last';
  if (local === `${f}-${l}`) return 'first-last';
  if (local === `${l}.${f}`) return 'last.first';
  if (local === l) return 'last';

  return null;
}

/**
 * Apply a known pattern to generate an email for a new person
 */
export function applyEmailPattern(
  pattern: string,
  firstName: string,
  lastName: string,
  domain: string
): string {
  const f = firstName.toLowerCase().trim();
  const l = lastName.toLowerCase().trim();
  const fi = f[0];

  switch (pattern) {
    case 'first.last': return `${f}.${l}@${domain}`;
    case 'firstlast': return `${f}${l}@${domain}`;
    case 'flast': return `${fi}${l}@${domain}`;
    case 'first': return `${f}@${domain}`;
    case 'firstl': return `${f}${l[0]}@${domain}`;
    case 'first_last': return `${f}_${l}@${domain}`;
    case 'first-last': return `${f}-${l}@${domain}`;
    case 'last.first': return `${l}.${f}@${domain}`;
    case 'last': return `${l}@${domain}`;
    default: return `${f}.${l}@${domain}`;
  }
}
