import type { TechStackItem } from '../types.js';

/**
 * Lightweight tech detection based on common patterns in HTML, headers, and meta tags.
 * Inspired by Wappalyzer but self-contained - no external dependency.
 */

interface TechFingerprint {
  name: string;
  category: string;
  patterns: {
    html?: RegExp[];
    headers?: Record<string, RegExp>;
    meta?: Record<string, RegExp>;
    scripts?: RegExp[];
    cookies?: RegExp[];
  };
}

const FINGERPRINTS: TechFingerprint[] = [
  // CMS
  { name: 'WordPress', category: 'CMS', patterns: { html: [/wp-content/i, /wp-includes/i], meta: { generator: /wordpress/i } } },
  { name: 'Shopify', category: 'E-commerce', patterns: { html: [/cdn\.shopify\.com/i, /Shopify\.theme/i], headers: { 'x-shopify-stage': /.*/ } } },
  { name: 'Webflow', category: 'CMS', patterns: { html: [/webflow\.com/i], meta: { generator: /webflow/i } } },
  { name: 'Squarespace', category: 'CMS', patterns: { html: [/squarespace\.com/i, /static\.squarespace/i] } },
  { name: 'Wix', category: 'CMS', patterns: { html: [/wix\.com/i, /static\.wixstatic/i] } },
  { name: 'Ghost', category: 'CMS', patterns: { html: [/ghost\.io/i, /ghost\.org/i], meta: { generator: /ghost/i } } },
  { name: 'Drupal', category: 'CMS', patterns: { html: [/sites\/default\/files/i, /drupal\.js/i], meta: { generator: /drupal/i } } },
  { name: 'Framer', category: 'CMS', patterns: { html: [/framer\.com/i, /framerusercontent/i] } },

  // Frameworks
  { name: 'React', category: 'Framework', patterns: { html: [/__react/i, /react-root/i, /data-reactroot/i, /_next/i] } },
  { name: 'Next.js', category: 'Framework', patterns: { html: [/_next\/static/i, /__next/i, /next\/router/i], headers: { 'x-powered-by': /next\.js/i } } },
  { name: 'Vue.js', category: 'Framework', patterns: { html: [/vue\.js/i, /vue\.min\.js/i, /data-v-/i] } },
  { name: 'Nuxt.js', category: 'Framework', patterns: { html: [/__nuxt/i, /_nuxt/i] } },
  { name: 'Angular', category: 'Framework', patterns: { html: [/ng-version/i, /angular\.js/i, /ng-app/i] } },
  { name: 'Svelte', category: 'Framework', patterns: { html: [/svelte/i, /__svelte/i] } },
  { name: 'Gatsby', category: 'Framework', patterns: { html: [/gatsby/i, /___gatsby/i] } },
  { name: 'Remix', category: 'Framework', patterns: { html: [/remix/i, /__remix/i] } },
  { name: 'Astro', category: 'Framework', patterns: { html: [/astro/i], meta: { generator: /astro/i } } },
  { name: 'Ruby on Rails', category: 'Framework', patterns: { headers: { 'x-powered-by': /phusion|rails/i }, html: [/csrf-token/i] } },
  { name: 'Laravel', category: 'Framework', patterns: { html: [/laravel/i], cookies: [/laravel_session/i] } },
  { name: 'Django', category: 'Framework', patterns: { html: [/csrfmiddlewaretoken/i], cookies: [/csrftoken/i] } },

  // Analytics
  { name: 'Google Analytics', category: 'Analytics', patterns: { html: [/google-analytics\.com/i, /gtag/i, /UA-\d/i, /G-[A-Z0-9]/i] } },
  { name: 'Google Tag Manager', category: 'Analytics', patterns: { html: [/googletagmanager\.com/i, /GTM-/i] } },
  { name: 'Hotjar', category: 'Analytics', patterns: { html: [/hotjar\.com/i, /hj\(/i] } },
  { name: 'Mixpanel', category: 'Analytics', patterns: { html: [/mixpanel\.com/i, /mixpanel/i] } },
  { name: 'Segment', category: 'Analytics', patterns: { html: [/segment\.com\/analytics/i, /cdn\.segment/i] } },
  { name: 'Plausible', category: 'Analytics', patterns: { html: [/plausible\.io/i] } },
  { name: 'PostHog', category: 'Analytics', patterns: { html: [/posthog\.com/i, /posthog/i] } },
  { name: 'Amplitude', category: 'Analytics', patterns: { html: [/amplitude\.com/i, /cdn\.amplitude/i] } },

  // CDN / Hosting
  { name: 'Cloudflare', category: 'CDN', patterns: { headers: { server: /cloudflare/i, 'cf-ray': /.*/ } } },
  { name: 'Vercel', category: 'Hosting', patterns: { headers: { server: /vercel/i, 'x-vercel-id': /.*/ } } },
  { name: 'Netlify', category: 'Hosting', patterns: { headers: { server: /netlify/i } } },
  { name: 'AWS CloudFront', category: 'CDN', patterns: { headers: { 'x-amz-cf-id': /.*/, via: /cloudfront/i } } },
  { name: 'Fastly', category: 'CDN', patterns: { headers: { 'x-served-by': /cache/i, via: /varnish/i } } },

  // Chat / Support
  { name: 'Intercom', category: 'Chat', patterns: { html: [/intercom\.com/i, /intercomSettings/i] } },
  { name: 'Drift', category: 'Chat', patterns: { html: [/drift\.com/i, /js\.driftt\.com/i] } },
  { name: 'Crisp', category: 'Chat', patterns: { html: [/crisp\.chat/i, /client\.crisp/i] } },
  { name: 'HubSpot Chat', category: 'Chat', patterns: { html: [/js\.hs-scripts/i, /hubspot/i] } },
  { name: 'Zendesk', category: 'Support', patterns: { html: [/zendesk\.com/i, /zdassets/i] } },

  // Marketing / CRM
  { name: 'HubSpot', category: 'Marketing', patterns: { html: [/hs-scripts\.com/i, /hubspot/i, /hbspt/i] } },
  { name: 'Mailchimp', category: 'Marketing', patterns: { html: [/mailchimp\.com/i, /mc\.us/i] } },
  { name: 'Stripe', category: 'Payments', patterns: { html: [/js\.stripe\.com/i, /stripe/i] } },

  // CSS / UI
  { name: 'Tailwind CSS', category: 'CSS', patterns: { html: [/tailwindcss/i, /tw-/i] } },
  { name: 'Bootstrap', category: 'CSS', patterns: { html: [/bootstrap\.min/i, /bootstrap\.css/i] } },
];

export function detectTechStack(
  html: string,
  headers: Record<string, string> = {}
): TechStackItem[] {
  const detected: TechStackItem[] = [];
  const lowerHeaders: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers)) {
    lowerHeaders[k.toLowerCase()] = v;
  }

  for (const fp of FINGERPRINTS) {
    let matched = false;
    let matchCount = 0;

    // Check HTML patterns
    if (fp.patterns.html) {
      for (const regex of fp.patterns.html) {
        if (regex.test(html)) {
          matched = true;
          matchCount++;
        }
      }
    }

    // Check header patterns
    if (fp.patterns.headers) {
      for (const [header, regex] of Object.entries(fp.patterns.headers)) {
        const value = lowerHeaders[header.toLowerCase()];
        if (value && regex.test(value)) {
          matched = true;
          matchCount++;
        }
      }
    }

    // Check meta patterns
    if (fp.patterns.meta) {
      for (const [name, regex] of Object.entries(fp.patterns.meta)) {
        const metaRegex = new RegExp(`<meta[^>]*name=["']${name}["'][^>]*content=["']([^"']*)["']`, 'i');
        const match = html.match(metaRegex);
        if (match && regex.test(match[1])) {
          matched = true;
          matchCount++;
        }
      }
    }

    if (matched) {
      detected.push({
        name: fp.name,
        category: fp.category,
        confidence: Math.min(matchCount * 0.4 + 0.5, 1.0),
      });
    }
  }

  return detected;
}
