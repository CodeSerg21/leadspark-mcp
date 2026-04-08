import { fetchJson } from '../../utils/http.js';
import type { EnrichmentResult, GitHubOrgData } from '../types.js';

const GITHUB_API = 'https://api.github.com';

export async function lookupGitHubOrg(orgName: string): Promise<EnrichmentResult<GitHubOrgData>> {
  const start = Date.now();
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github+json',
  };

  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const org = await fetchJson<Record<string, unknown>>(
      `${GITHUB_API}/orgs/${orgName}`,
      5000
    );

    // Get repos to find top languages
    let topLanguages: string[] = [];
    try {
      const repos = await fetchJson<Record<string, unknown>[]>(
        `${GITHUB_API}/orgs/${orgName}/repos?sort=stars&per_page=10`,
        5000
      );
      const langCounts: Record<string, number> = {};
      for (const repo of repos) {
        const lang = repo.language as string;
        if (lang) {
          langCounts[lang] = (langCounts[lang] || 0) + 1;
        }
      }
      topLanguages = Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([lang]) => lang);
    } catch {
      // Repos fetch failed
    }

    // Get public members
    let members: string[] = [];
    try {
      const membersData = await fetchJson<Record<string, unknown>[]>(
        `${GITHUB_API}/orgs/${orgName}/members?per_page=10`,
        5000
      );
      members = membersData.map(m => m.login as string);
    } catch {
      // Members might be private
    }

    return {
      success: true,
      source: 'github',
      data: {
        name: (org.name as string) || null,
        description: (org.description as string) || null,
        publicRepos: (org.public_repos as number) || 0,
        followers: (org.followers as number) || 0,
        members,
        topLanguages,
        createdAt: (org.created_at as string) || null,
      },
      durationMs: Date.now() - start,
    };
  } catch {
    return {
      success: false,
      source: 'github',
      data: null,
      error: 'GitHub org not found',
      durationMs: Date.now() - start,
    };
  }
}
