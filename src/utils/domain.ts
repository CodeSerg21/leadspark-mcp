/**
 * Extract and normalize a domain from various input formats.
 * Accepts: "stripe.com", "https://stripe.com/about", "www.stripe.com", "Stripe"
 */
export function normalizeDomain(input: string): string {
  let cleaned = input.trim().toLowerCase();

  // Remove protocol
  cleaned = cleaned.replace(/^https?:\/\//, '');

  // Remove www.
  cleaned = cleaned.replace(/^www\./, '');

  // Remove trailing path/slash
  cleaned = cleaned.split('/')[0];

  // Remove port
  cleaned = cleaned.split(':')[0];

  // If it looks like a domain (has a dot), return it
  if (cleaned.includes('.')) {
    return cleaned;
  }

  // Otherwise it's probably a company name - append .com as a guess
  return cleaned.replace(/\s+/g, '') + '.com';
}

/**
 * Build a full URL from a domain
 */
export function domainToUrl(domain: string): string {
  return `https://${domain}`;
}

/**
 * Extract the company name guess from a domain
 */
export function domainToCompanyName(domain: string): string {
  const parts = domain.split('.');
  const name = parts[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}
