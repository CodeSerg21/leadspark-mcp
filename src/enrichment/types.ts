export interface CompanyProfile {
  domain: string;
  name: string | null;
  description: string | null;
  industry: string | null;
  employeeEstimate: string | null;
  foundedYear: number | null;
  headquarters: string | null;
  website: string;
  socialLinks: {
    linkedin: string | null;
    twitter: string | null;
    github: string | null;
    facebook: string | null;
  };
  techStack: TechStackItem[];
  emailProvider: string | null;
  hostingProvider: string | null;
  sslOrg: string | null;
  fundingInfo: string | null;
  summary: string | null;
  confidence: Record<string, number>;
  sources: string[];
}

export interface TechStackItem {
  name: string;
  category: string;
  confidence: number;
}

export interface ContactInfo {
  name: string;
  title: string | null;
  email: string | null;
  emailConfidence: number;
  linkedinUrl: string | null;
  source: string;
}

export interface EnrichmentResult<T> {
  success: boolean;
  source: string;
  data: T | null;
  error?: string;
  durationMs: number;
}

export interface WebsiteData {
  title: string | null;
  description: string | null;
  ogImage: string | null;
  schemaOrg: Record<string, unknown>[];
  socialLinks: Record<string, string | null>;
  aboutPageText: string | null;
  emails: string[];
  phones: string[];
}

export interface DnsData {
  mxRecords: string[];
  emailProvider: string | null;
  nsRecords: string[];
  hostingProvider: string | null;
}

export interface SslData {
  organization: string | null;
  country: string | null;
  state: string | null;
  locality: string | null;
  validFrom: string | null;
  validTo: string | null;
}

export interface GitHubOrgData {
  name: string | null;
  description: string | null;
  publicRepos: number;
  followers: number;
  members: string[];
  topLanguages: string[];
  createdAt: string | null;
}
