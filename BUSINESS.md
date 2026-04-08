# LeadSpark MCP - Business Plan

*Last updated: April 8, 2026*

---

## 1. Product

LeadSpark is a paid MCP server that lets AI coding agents research companies and find contacts. A developer types "research stripe.com" inside Cursor, Claude Code, or Windsurf and gets back a structured company profile, tech stack, team members, and probable email addresses in under 30 seconds.

Unlike competitors that wrap a single paid API (Apollo, ZoomInfo, Clearbit), LeadSpark aggregates 7 free public data sources into one enrichment result at near-zero marginal cost.

**Three tools:**

| Tool | What it returns | Charge per use |
|------|----------------|----------------|
| `research_company` | Company name, description, industry, HQ, founding year, employee count, email provider, hosting provider, social links, tech stack, summary | $0.10 |
| `find_contacts` | Names, titles, LinkedIn URLs, probable email addresses for people at the company | $0.15 |
| `lookup_tech_stack` | Technologies detected on the website: CMS, frameworks, analytics, CDN, chat, payments (60+ fingerprints) | $0.05 |

**Data sources (all free):**

| Source | Method | What we extract | Cost |
|--------|--------|----------------|------|
| Target website | HTTP fetch + Cheerio parse | Meta tags, Schema.org JSON-LD, social links, about page text, contact emails | $0 |
| DNS/MX records | Node.js dns module | Email provider (Google Workspace, Microsoft 365, etc.), hosting/NS provider | $0 |
| SSL certificates | Node.js tls module | Legal organization name, country, state, locality | $0 |
| Tech fingerprints | Custom pattern matching (60+ rules) | CMS, frameworks, analytics, CDN, chat tools, payment processors | $0 |
| GitHub API | REST API (5K req/hr free, 15K with token) | Org description, repo count, top languages, public team members | $0 |
| DuckDuckGo Instant Answers | Public API, no key needed | Wikipedia summary, industry, headquarters, founding year, employee count | $0 |
| Email patterns | Algorithmic generation | Candidate email addresses using 9 common formats (first.last@, flast@, etc.) | $0 |

---

## 2. The Problem

### Who has this problem

**Solo founders and small dev teams doing their own sales.** They need to research prospects but can't afford enterprise tools. Today they either:

1. **Pay $49-200+/month** for Apollo, Hunter.io, or similar (expensive for a bootstrapped founder)
2. **Pay $15,000-60,000/year** for ZoomInfo or Crustdata (impossible for indie devs)
3. **Manually Google** each company, open 4-5 tabs, copy-paste into a spreadsheet (slow, 10-15 min per company)
4. **Build their own scrapers** from scratch (time-consuming, maintenance burden)

None of these options work inside the AI coding workflow where developers already spend their day.

### Why this matters now

- **84% of developers** use AI tools in their workflow (Stack Overflow 2025 survey)
- **Cursor has 2M+ users** and crossed $2B annualized revenue in Q1 2026
- **Windsurf has 1M+ active users**, 59% of Fortune 500 building with it
- **Claude Code** has 71% usage among developers who regularly use AI agents
- **MCP SDK downloads** hit 97M/month with 85% month-over-month growth
- **14,000+ MCP servers** exist, but less than 5% are monetized

The lead intelligence market is worth $10.7B (2025) growing to $17.8B by 2031. Companies using AI enrichment see 41% faster qualification cycles and 47% higher sales productivity.

Developers already live in their IDE. Company research should happen there too.

---

## 3. Mission

Make company research instant and affordable for every developer. No enterprise contracts, no context switching, no manual Googling.

---

## 4. Target Market

### Total Addressable Market (TAM)

- **AI IDE users:** 4M+ across Cursor (2M+), Windsurf (1M+), Claude Code, Copilot
- **MCP ecosystem:** 97M SDK downloads/month, 14,000+ servers, deployed across millions of daily active users
- **Lead intelligence market:** $10.7B (2025), growing to $17.8B by 2031

### Serviceable Addressable Market (SAM)

Developers who actively use MCP servers AND need company/lead data: estimated 100K-500K users across Cursor, Claude Code, and Windsurf power users.

### Serviceable Obtainable Market (SOM) - Year 1

Apify marketplace (130K subscribers) + MCP directory listings + organic community growth = realistic target of 500-2,000 active users in year 1.

### Customer Segments

**Segment A: Solo founders doing their own outbound** (primary)
- Building SaaS, need to research and contact prospects
- Budget: $0-50/month for tools
- Pain: can't afford Apollo ($49/mo+), too busy to manually research
- Use case: "Research 20 companies in my target market and find the founders"

**Segment B: Developers building sales/CRM/outreach features** (secondary)
- Need company enrichment as a feature in their own product
- Budget: pay-per-use, scaling with their users
- Pain: integrating Apollo/Clearbit APIs is expensive at scale
- Use case: "Enrich every new signup's company data automatically"

**Segment C: AI agent builders** (emerging)
- Building autonomous sales/research agents using MCP protocol
- Budget: pay-per-use, high volume potential
- Pain: agents need tools to research targets
- Use case: "My AI SDR agent needs to research a company before sending outreach"

**Segment D: Agency developers** (opportunistic)
- Building client projects, need competitive research and tech audits
- Budget: billable to clients
- Pain: manual competitor research during discovery phase
- Use case: "Audit my client's competitor's tech stack and find their team"

### Who we are NOT targeting

- Enterprise sales teams with existing Salesforce + ZoomInfo contracts
- Non-technical users who can't configure MCP servers
- Anyone who needs phone-verified, GDPR-compliant contact databases
- Recruiters (different workflow, different data needs)

---

## 5. Competitive Landscape

### Direct Competitors (MCP servers doing lead/company enrichment)

We are **not first to market**. At least 7 MCP servers already exist in this space:

| Competitor | Platform | Data source | Pricing | Users/Traction | Strengths | Weaknesses |
|-----------|----------|-------------|---------|----------------|-----------|------------|
| **ZoomInfo MCP** | Official (zoominfo.com) | ZoomInfo's proprietary database: 60M+ companies, verified emails + direct dials | Requires ZoomInfo subscription ($15K-60K/yr) | Unknown, enterprise-only | Best data quality in the industry. 6 tools. Verified emails + phone numbers. | Completely inaccessible to indie devs and small teams. $15K minimum. |
| **Crustdata MCP** | Direct API (crustdata.com) | Proprietary: 60M+ companies, 1B+ people profiles | From $95-200/month, credit-based | Funded startup, enterprise focus | 95+ company filters, 60+ people filters. Real-time signals. | Targets funded companies and sales teams. Minimum $95/mo. |
| **Apollo.io MCP** (x3 on GitHub) | Community-built (GitHub) | Wraps Apollo.io API: 275M+ contacts | Free tool, but requires Apollo API key ($49-119/mo) | 27 tools in one version, multiple forks | Massive contact database. Search + enrich + CRM + sequences. Some searches are free. | Wrapper - you still pay Apollo. Complex (27 tools). Community-maintained, may break. |
| **OneTapStudio Lead Enrichment** | Apify Store | Google Maps + website scraping | Pay per result, no monthly fee | Listed on Apify Store | No monthly fee. Combines discovery + enrichment. Review intelligence built in. | Google Maps focused = local businesses only. Not for SaaS/tech company research. |
| **B2B Lead Enrichment (Free)** | Apify Store | Website scraping, WHOIS, social profiles | Free (you pay Apify compute) | Listed on Apify Store | Free. Decent domain enrichment. No API key needed. | Basic implementation. Limited depth. No tech stack. No contact finding. |
| **Samstorm Lead Enrichment** | Apify Store | Google Maps + email verification | $19.99/mo for 1M leads | Listed on Apify Store | Cheap. High volume. Verified emails. | Maps-only = local businesses. Not SaaS/tech focused. |
| **Inbound Lead Gen MCP** | Community (GitHub) | Google CSE + Hunter.io + Clearbit + LinkedIn | Free tool, requires 4 API keys | HN post, community project | Multi-source. LinkedIn integration. | Complex setup. You need and pay for 4 separate API subscriptions. |

### Indirect Competitors (SaaS platforms, not MCP)

| Competitor | ARR | Price | Our difference |
|-----------|-----|-------|----------------|
| **Apollo.io** | $100M+ | $49-119/mo | We're in the IDE. We cost $0.10/lookup, not $49/mo. No account needed. |
| **Clay** | $30M+ | $149-800/mo | We're 50-100x cheaper. They're for sales teams, we're for developers. |
| **ZoomInfo** (SaaS) | $1.2B+ | $15K-60K/yr | We're for the 99% who can't afford ZoomInfo. |
| **Clearbit / HubSpot Breeze** | Acquired by HubSpot | Bundled w/ HubSpot | We're standalone. No HubSpot lock-in. |
| **Hunter.io** | ~$10M+ est. | $49-399/mo | We do company + contacts + tech stack. They only do email. |
| **Wappalyzer** | Unknown | $99-450/mo | Our tech detection is one feature of three. Theirs is the whole product. |
| **Proxycurl** | Unknown | $0.01/call | Single source (LinkedIn). We aggregate 7 sources. |
| **BuiltWith** | Unknown | $295-495/mo | Tech stack only. We include company + contacts. |

### Competitive Position Map

```
                    HIGH DATA QUALITY
                         |
            ZoomInfo     |     Crustdata
            ($15K+/yr)   |     ($95+/mo)
                         |
   EXPENSIVE -------- ---|--- -------- CHEAP
                         |
            Apollo       |     LeadSpark  <-- US
            ($49+/mo)    |     ($0.05-0.15/use)
                         |
            Clay         |     B2B Free (Apify)
            ($149+/mo)   |     ($0/free compute)
                         |
                    LOW DATA QUALITY
```

### Where we win

1. **Zero API dependency** - every competitor either IS a paid API (ZoomInfo, Crustdata) or wraps one (Apollo MCP, Inbound Lead Gen). We aggregate 7 free sources. No API keys needed.
2. **Lowest cost in the market** - $0.05-0.15 per event vs $49/month minimum for comparable tools
3. **Tech stack detection included** - 60+ fingerprints built in. No MCP competitor includes this. Standalone tools charge $99-495/mo.
4. **One-command install** - `npx leadspark-mcp` vs configuring 4 API keys for Inbound Lead Gen
5. **Developer-first output** - clean markdown formatted for AI agents, not raw JSON

### Where we lose (honest)

1. **Data quality vs ZoomInfo/Crustdata** - they have verified, curated databases. We scrape public data and guess email patterns. Their emails are 95%+ accurate. Ours are 50-80% confident guesses.
2. **Contact volume vs Apollo** - Apollo has 275M+ contacts. We only find people listed on public team pages or GitHub. Many companies have no public team page.
3. **No LinkedIn data** - LinkedIn is the richest source for B2B contacts. Accessing it requires Proxycurl ($0.01/call) or scraping (risky). We don't have this yet.
4. **No verified phone numbers** - ZoomInfo's key differentiator. We can't compete here without paid data.
5. **No CRM integration** - Apollo and ZoomInfo push directly to Salesforce/HubSpot. We output text/JSON.

### Our strategic bet

The market has two tiers forming:
- **Enterprise tier:** ZoomInfo ($15K+), Crustdata ($95+/mo), Clay ($149+/mo). Verified data, CRM integrations, sales team workflows.
- **Developer tier:** Pay-per-use, MCP-native, works in the IDE. **This tier barely exists yet.**

We're betting that millions of developers now using AI IDEs want quick, cheap, good-enough company research without leaving their editor. They don't need 275M contacts. They need 50 good leads researched in 10 minutes.

---

## 6. Revenue Model

### Channel 1: Apify Marketplace (primary launch channel)

130K+ monthly subscribers. Apify handles billing, auth, distribution. 80% revenue share.

| Event | Price to user | We receive (80%) | Margin after compute |
|-------|--------------|-------------------|---------------------|
| company-lookup | $0.10 | $0.08 | ~$0.075 (95%) |
| contact-search | $0.15 | $0.12 | ~$0.115 (95%) |
| tech-stack-lookup | $0.05 | $0.04 | ~$0.035 (90%) |

**Revenue scenarios (Apify only):**

| Scenario | Active users | Avg lookups/mo | Avg spend/user | Our MRR |
|----------|-------------|---------------|----------------|---------|
| Conservative | 100 | 80 | $8 | $640 |
| Moderate | 500 | 100 | $10 | $4,000 |
| Optimistic | 2,000 | 120 | $12 | $19,200 |

### Channel 2: Direct npm install (secondary, launch with v1.1)

| Tier | Price | Lookups/month | Target segment |
|------|-------|--------------|----------------|
| Free | $0 | 5/day, tech stack only | Trial, individual devs |
| Pro | $29/month | 500 all tools | Solo founders, freelancers |
| Scale | $79/month | 2,000 all tools | Small teams, agencies |

### Channel 3: REST API (v2.0+)

Same data, HTTP endpoints instead of MCP. For non-IDE integrations (n8n, Zapier, custom apps).

### Unit economics

| Metric | Value |
|--------|-------|
| Cost per lookup (compute) | ~$0.001-0.005 |
| Revenue per lookup (avg) | $0.10 |
| Gross margin per lookup | ~95% |
| Apify commission | 20% of revenue |
| Net margin per lookup (Apify channel) | ~76% |
| Net margin per lookup (direct channel) | ~95% |

---

## 7. Go-to-Market Strategy

### Phase 1: Ship and list (Week 1-2)

**Apify Store:**
- Deploy MCP server as Apify Standby Actor
- Write store listing optimized for discovery (title, description, keywords, demo GIF)
- Target keywords: "lead enrichment MCP", "company research", "B2B enrichment", "tech stack detector"

**npm:**
- Publish `leadspark-mcp` package
- README with one-line setup for Cursor, Claude Code, Windsurf

**GitHub:**
- Public repo, MIT license
- Clean docs, contribution guide
- Goal: 50 stars in first week (social proof)

**MCP directories:**
- List on mcp.so (19,500+ servers indexed), mcpmarket.com (10,000+), Smithery (7,000+), PulseMCP, MCPize, Glama, LobeHub

### Phase 2: Community (Week 2-6)

**Reddit (highest ROI channel for B2B dev tools):**

| Subreddit | Post angle | Timing |
|-----------|-----------|--------|
| r/ClaudeAI (500K+) | "I built an MCP server that researches any company from Claude Code" | After 2 weeks of helping in the sub |
| r/cursor (100K+) | "New MCP tool: research any company without leaving Cursor" | Same |
| r/SaaS (200K+) | "I built a $0.10/lookup alternative to Apollo for developers" | Show real output comparison |
| r/microsaas (50K+) | Build-in-public updates with real revenue numbers | Weekly updates |
| r/webdev (2M+) | "Detect any website's full tech stack from your terminal in 5 seconds" | Demo GIF post |
| r/startups (1M+) | "How I research 50 companies in 10 minutes using AI" | Value-first post |

Strategy: Spend 2 weeks helping people genuinely before any self-promotion. When posting, lead with the output/value, not the product.

**Hacker News:**
- "Show HN: LeadSpark - Research any company from your AI IDE"
- Post Tuesday or Wednesday 9-11am ET
- Prepare for feedback: have a live demo URL ready

**Twitter/X:**
- 30-second screen recording demos (research a company live in Cursor)
- Build-in-public MRR updates
- Reply to devs complaining about expensive sales tools
- Tag @AnthropicAI, @cursor_ai, @windaborgs when relevant
- Goal: 500 followers in first month

**Discord:**
- Claude Code official Discord
- Cursor community Discord
- MCP community servers
- Indie Hackers Discord

### Phase 3: Content + SEO (Month 2-4)

**Landing page** (leadspark.dev or similar):
- Hero with live demo
- Comparison table vs Apollo/ZoomInfo/Clay
- Pricing
- Setup instructions
- Blog for SEO

**Blog posts targeting search volume:**
- "Best free company enrichment tools for developers 2026"
- "How to research companies from your terminal"
- "Apollo alternative for indie hackers and solo founders"
- "How to detect any website's tech stack (free)"
- "Best MCP servers for sales and lead generation"
- "MCP servers that make money: a complete guide"

**Video:**
- 60-sec demo: "I researched 10 companies in 2 minutes from Cursor"
- Tutorial: "How to set up LeadSpark in Claude Code"
- Comparison: "LeadSpark vs Apollo vs ZoomInfo for developers"

### Phase 4: Expand (Month 4-6)

- Product Hunt launch (prepare for weeks, coordinate upvotes)
- MCPize marketplace (85% rev share, additional distribution)
- Cline MCP Marketplace integration
- Integration with n8n (community node)
- Partnership outreach to AI coding tool newsletters

---

## 8. Product Roadmap

### v1.0 - MVP (NOW, shipped)
- 3 tools: research_company, find_contacts, lookup_tech_stack
- 7 free data sources aggregated in parallel
- 60+ tech stack fingerprints
- Email pattern detection (9 formats)
- LRU cache (24hr TTL)
- stdio transport (local install) + HTTP/SSE transport (Apify)
- Apify pay-per-event monetization configured

### v1.1 - Data depth (Week 3-4)
- Apollo.io free tier integration (10,000 free credits/month for contact data)
- SMTP email verification (check if guessed emails bounce)
- OpenCorporates integration (legal entity data, officers, jurisdictions)
- search_companies tool (find companies by industry, tech stack, size)
- Persistent cache via Apify KV store (cross-session)
- Improved contact scraping (LinkedIn profile URL extraction)

### v1.2 - Power features (Month 2)
- Batch enrichment (CSV upload, process 100+ companies)
- Company comparison tool (side-by-side analysis)
- Funding/investment data (Crunchbase public data scraping)
- Job posting detection (hiring signals from careers pages)
- Export to JSON/CSV

### v2.0 - Platform (Month 3-4)
- Direct API with Stripe billing (Pro $29/mo, Scale $79/mo)
- Web dashboard for usage tracking and history
- CRM push (HubSpot + Salesforce basic integration)
- Chrome extension (same enrichment, browser UI)
- LinkedIn enrichment via Proxycurl ($0.01/call, passed through to user)
- Intent signals (tech stack changes, team growth, new job postings)

### v3.0 - Intelligence (Month 6+)
- AI-powered lead scoring (based on enrichment data + user feedback)
- Automated prospecting lists ("find 50 companies like Stripe but smaller")
- Competitive intelligence alerts
- Email sequence integration
- Webhook notifications for company changes

---

## 9. Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| **Competitors copy our approach** (aggregate free sources) | High | Medium | Move fast. Build brand. Add paid data sources (Apollo free tier, Proxycurl) that improve quality. Community + docs as moat. |
| **Websites block scraping** | Medium | Medium | Rotate user agents. Respect robots.txt. Graceful degradation (return partial data). Add non-scraping sources. |
| **GitHub API rate limits** | Medium | Low | Optional GITHUB_TOKEN env var (15K/hr). Cache aggressively. GitHub is one of 7 sources. |
| **Free data sources disappear** | Low | High | Diversify sources. Each source is independent. DuckDuckGo Instant Answers has been stable for 10+ years. |
| **MCP ecosystem stalls** | Low | Critical | Also offer REST API (v2.0). npm package works without MCP marketplaces. |
| **Apify changes revenue share** | Low | Medium | Direct sales channel (npm + Stripe) as backup. Never be 100% dependent on one marketplace. |
| **Data quality too low** | Medium | High | Confidence scoring is transparent. Add verified sources in v1.1 (Apollo free tier, SMTP verification). Set expectations correctly. |
| **Legal issues with scraping** | Low | High | Only scrape public data. Respect robots.txt. No LinkedIn scraping. No personal data stored. Clear ToS. |

---

## 10. Key Metrics

### North Star Metric
**Monthly active enrichments** (total lookups across all users)

### Tracking dashboard

| Metric | Month 1 target | Month 3 target | Month 6 target |
|--------|---------------|----------------|----------------|
| Apify installs | 100 | 500 | 2,000 |
| npm weekly downloads | 50 | 200 | 1,000 |
| Monthly active users | 30 | 200 | 800 |
| Total enrichments/month | 2,000 | 20,000 | 100,000 |
| MRR (all channels) | $200 | $2,000 | $8,000 |
| GitHub stars | 50 | 300 | 1,000 |
| Avg enrichments/user/mo | 65 | 100 | 125 |
| Data source success rate | 80% | 85% | 90% |
| Avg response time | <10s | <8s | <5s |

### Revenue milestones

| Milestone | When | What it means |
|-----------|------|--------------|
| First $1 | Week 2-3 | Product works, someone paid |
| $100 MRR | Month 1 | Proof of concept validated |
| $1,000 MRR | Month 2-3 | Real product-market fit signal |
| $5,000 MRR | Month 4-5 | Sustainable solo income |
| $10,000 MRR | Month 6-8 | Serious business, consider hiring |

---

## 11. Financial Model

### Monthly costs

| Item | Cost | Notes |
|------|------|-------|
| Apify compute (Standby Actor) | $20-50 | Scales with usage |
| Domain (leadspark.dev) | $1.25 | Annual, amortized |
| Hosting (landing page) | $0 | Vercel free tier |
| GitHub | $0 | Public repo |
| npm | $0 | Free publishing |
| Hunter.io (future) | $0 | 50 free/month |
| Apollo.io (future) | $0 | 10K free credits/month |
| **Total fixed costs** | **~$25-55/month** | |

### Revenue projections (conservative)

| Month | Users | Enrichments | Avg revenue/user | Gross revenue | After Apify 20% | Net (after compute) |
|-------|-------|-------------|-----------------|---------------|-----------------|-------------------|
| 1 | 30 | 2,000 | $7 | $200 | $160 | $140 |
| 2 | 80 | 6,000 | $8 | $600 | $480 | $440 |
| 3 | 200 | 18,000 | $9 | $1,800 | $1,440 | $1,380 |
| 4 | 350 | 35,000 | $10 | $3,500 | $2,800 | $2,720 |
| 5 | 500 | 55,000 | $11 | $5,500 | $4,400 | $4,310 |
| 6 | 700 | 84,000 | $12 | $8,400 | $6,720 | $6,620 |

### Break-even
At $55/month fixed costs and ~76% net margin (after Apify commission + compute), break-even is at ~$72/month gross revenue = roughly 720 lookups = 10 active users. **Achievable in week 1-2.**

---

## 12. Team

**Henry Sergeant** - Solo founder and developer

- Full-stack TypeScript/React/Node.js developer
- AI automation specialist: n8n, Claude Code, MCP servers, voice agents
- Built and shipped multiple products (OAK AI, Trilogy, NanoClaw)
- Based in Thailand: low burn rate ($1,500/mo living costs), global customer base, timezone overlap with EU + US West Coast
- Direct experience using AI IDEs daily (Claude Code power user)

### Why Henry specifically

The founder IS the target customer. He uses Claude Code with MCP servers every day, has searched for company data from his IDE and found nothing good, and built LeadSpark to solve his own problem first. This is the "scratch your own itch" origin story that correlates highest with micro-SaaS success.

---

## 13. Why Now

1. **AI IDEs hit mainstream** - Cursor has 2M+ users, $2B ARR. Windsurf has 1M+ users. Claude Code has 71% agent usage share. The audience exists.

2. **MCP is the standard** - 97M SDK downloads/month. 14,000+ servers. Every major AI tool supports it. The distribution channel exists.

3. **Less than 5% of MCP servers are monetized** - massive whitespace for premium tools. 21st.dev proved $10K MRR in 6 weeks. The business model works.

4. **Lead enrichment is a proven $10B+ market** - Apollo ($100M+ ARR), Clay ($30M ARR in <2 years), ZoomInfo ($1.2B ARR). People pay for this data.

5. **The developer tier is underserved** - Enterprise tools cost $15K+/year. Existing MCP servers are either enterprise-priced wrappers or basic free tools. Nobody has built a polished, affordable, multi-source enrichment server for the developer market.

6. **Free data sources are better than ever** - Schema.org adoption, GitHub API, DuckDuckGo Instant Answers, DNS records all provide rich company data at zero cost. The technology to aggregate them didn't exist 2 years ago.

---

*LeadSpark MCP v1.0*
*Built by Henry Sergeant*
