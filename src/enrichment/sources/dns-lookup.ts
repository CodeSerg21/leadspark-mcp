import { promises as dns } from 'dns';
import type { EnrichmentResult, DnsData } from '../types.js';

const EMAIL_PROVIDERS: Record<string, string> = {
  'google': 'Google Workspace',
  'googlemail': 'Google Workspace',
  'outlook': 'Microsoft 365',
  'microsoft': 'Microsoft 365',
  'pphosted': 'Proofpoint',
  'mimecast': 'Mimecast',
  'zoho': 'Zoho Mail',
  'fastmail': 'Fastmail',
  'icloud': 'iCloud Mail',
  'yahoodns': 'Yahoo Mail',
  'secureserver': 'GoDaddy',
  'emailsrvr': 'Rackspace',
  'barracuda': 'Barracuda',
};

const HOSTING_PROVIDERS: Record<string, string> = {
  'awsdns': 'AWS',
  'cloudflare': 'Cloudflare',
  'digitalocean': 'DigitalOcean',
  'azure': 'Microsoft Azure',
  'google': 'Google Cloud',
  'ns.vercel': 'Vercel',
  'netlify': 'Netlify',
  'godaddy': 'GoDaddy',
  'domaincontrol': 'GoDaddy',
  'hetzner': 'Hetzner',
  'linode': 'Linode/Akamai',
  'vultr': 'Vultr',
  'hover': 'Hover',
  'namecheap': 'Namecheap',
  'registrar-servers': 'Namecheap',
};

function detectProvider(records: string[], providers: Record<string, string>): string | null {
  for (const record of records) {
    const lower = record.toLowerCase();
    for (const [pattern, name] of Object.entries(providers)) {
      if (lower.includes(pattern)) return name;
    }
  }
  return null;
}

export async function lookupDns(domain: string): Promise<EnrichmentResult<DnsData>> {
  const start = Date.now();

  try {
    const [mxResult, nsResult] = await Promise.allSettled([
      dns.resolveMx(domain),
      dns.resolveNs(domain),
    ]);

    const mxRecords =
      mxResult.status === 'fulfilled'
        ? mxResult.value.sort((a, b) => a.priority - b.priority).map(r => r.exchange)
        : [];

    const nsRecords =
      nsResult.status === 'fulfilled' ? nsResult.value : [];

    const emailProvider = detectProvider(mxRecords, EMAIL_PROVIDERS);
    const hostingProvider = detectProvider(nsRecords, HOSTING_PROVIDERS);

    return {
      success: true,
      source: 'dns',
      data: { mxRecords, emailProvider, nsRecords, hostingProvider },
      durationMs: Date.now() - start,
    };
  } catch (error) {
    return {
      success: false,
      source: 'dns',
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
      durationMs: Date.now() - start,
    };
  }
}
