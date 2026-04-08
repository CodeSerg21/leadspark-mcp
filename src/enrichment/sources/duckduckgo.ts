import { fetchJson } from '../../utils/http.js';

interface DdgResult {
  Abstract: string;
  AbstractText: string;
  AbstractSource: string;
  AbstractURL: string;
  Heading: string;
  Image: string;
  Infobox?: {
    content: { data_type: string; label: string; value: string }[];
  };
}

export async function searchDuckDuckGo(
  query: string
): Promise<{ summary: string | null; industry: string | null; headquarters: string | null; foundedYear: number | null; employeeEstimate: string | null }> {
  try {
    const encoded = encodeURIComponent(query);
    const data = await fetchJson<DdgResult>(
      `https://api.duckduckgo.com/?q=${encoded}&format=json&no_html=1&skip_disambig=1`,
      5000
    );

    const summary = data.AbstractText || data.Abstract || null;
    let industry: string | null = null;
    let headquarters: string | null = null;
    let foundedYear: number | null = null;
    let employeeEstimate: string | null = null;

    // Parse infobox if available
    if (data.Infobox?.content) {
      for (const item of data.Infobox.content) {
        const label = item.label?.toLowerCase() || '';
        const value = item.value;
        if (label.includes('industry')) industry = value;
        if (label.includes('headquarters') || label.includes('location')) headquarters = value;
        if (label.includes('founded')) {
          const yearMatch = value?.match(/\d{4}/);
          if (yearMatch) foundedYear = parseInt(yearMatch[0]);
        }
        if (label.includes('employee') || label.includes('staff')) employeeEstimate = value;
      }
    }

    return { summary, industry, headquarters, foundedYear, employeeEstimate };
  } catch {
    return { summary: null, industry: null, headquarters: null, foundedYear: null, employeeEstimate: null };
  }
}
