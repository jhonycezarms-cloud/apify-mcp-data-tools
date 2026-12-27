#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const APIFY_API_BASE = 'https://api.apify.com/v2/acts';
const RUN_TIMEOUT_SECS = 120;
const FETCH_TIMEOUT_MS = 130_000;

const READ_ONLY_ANNOTATIONS = {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
};

const TOOLS = [
    {
        name: 'sam_gov_contracts',
        actorId: 'teeming_jcc~sam-gov-contracts-mcp',
        description:
            'Search 45,000+ active US federal contract opportunities, RFPs, presolicitations, sources sought, and award notices on SAM.gov. No SAM.gov API key required; optional contracting officer contacts and PDF download links included at no extra fee.',
        inputSchema: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    description:
                        "Free-text search query across opportunity title, solicitation number, and description (e.g., 'software', 'cybersecurity', 'cloud').",
                },
                activeOnly: {
                    type: 'boolean',
                    description:
                        'When true (default), returns only active SAM.gov opportunities. Set false to include inactive or archived notices.',
                    default: true,
                },
                noticeTypes: {
                    type: 'array',
                    items: { type: 'string' },
                    description:
                        "Notice type codes ('o' Solicitation, 'k' Combined Synopsis/Solicitation, 'p' Presolicitation, 'r' Sources Sought, 'a' Award Notice, 's' Special Notice, 'u' Justification) or names.",
                },
                naicsCodes: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "NAICS industry codes (e.g., ['541511', '541512']).",
                },
                setAsides: {
                    type: 'array',
                    items: { type: 'string' },
                    description:
                        "Federal set-aside codes ('SBA', '8A', 'WOSB', 'EDWOSB', 'SDVOSBC', 'HZC', 'SBP', '8AN', 'VSA') or aliases ('Small Business', '8(a)', 'SDVOSB', 'HUBZone').",
                },
                states: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "2-letter US state codes for place of performance (e.g., ['VA', 'MD', 'CA']).",
                },
                agency: {
                    type: 'string',
                    description:
                        "Federal department/agency name, acronym, or numeric organizationId (e.g., 'VETERANS', 'Department of Defense', 'NASA'). Auto-resolved via SAM.gov Federal Hierarchy.",
                },
                postedWithinDays: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 365,
                    description: 'Return opportunities published within the last N days.',
                },
                publishedFrom: {
                    type: 'string',
                    description: 'Lower bound for publish date in YYYY-MM-DD format.',
                },
                publishedTo: {
                    type: 'string',
                    description: 'Upper bound for publish date in YYYY-MM-DD format.',
                },
                responseDeadlineFrom: {
                    type: 'string',
                    description: 'Lower bound for response deadline in YYYY-MM-DD format.',
                },
                responseDeadlineTo: {
                    type: 'string',
                    description: 'Upper bound for response deadline in YYYY-MM-DD format.',
                },
                sortBy: {
                    type: 'string',
                    enum: ['modified_date', 'relevance'],
                    default: 'modified_date',
                    description: "Sort order: 'modified_date' (newest updates first) or 'relevance'.",
                },
                includeDetails: {
                    type: 'boolean',
                    default: false,
                    description:
                        'When true, fetches v2 details and v3 resources (NAICS/PSC/set-aside, place of performance, clean description, contacts[], attachments[]) at no extra fee.',
                },
                maxItems: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 5000,
                    default: 20,
                    description: 'Maximum number of valid opportunities to return (anti-loop cap).',
                },
            },
        },
        annotations: READ_ONLY_ANNOTATIONS,
    },
    {
        name: 'yc_startups_directory',
        actorId: 'teeming_jcc~yc-startups-directory-mcp',
        description:
            'Query 6,400+ Y Combinator startups across 52 batches with batch shorthand normalization (e.g., W26 -> Winter 2026), no 1,000-result cap, and optional founder profiles & social links at zero extra fee.',
        inputSchema: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    description:
                        "Free-text search across startup name, one-liner, description, and tags (e.g., 'AI agent', 'developer tools').",
                },
                batches: {
                    type: 'array',
                    items: { type: 'string' },
                    description:
                        "Filter by YC batches using shorthand ('W26', 'S25', 'F24') or full names ('Winter 2026').",
                },
                industries: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "YC industry facets (e.g., 'B2B', 'Fintech', 'Healthcare', 'Infrastructure').",
                },
                regions: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "Geographic or remote regions (e.g., 'United States of America', 'Europe', 'Latin America', 'Remote').",
                },
                status: {
                    type: 'string',
                    enum: ['all', 'Active', 'Acquired', 'Public', 'Inactive'],
                    default: 'Active',
                    description: 'Company status filter.',
                },
                isHiring: {
                    type: 'boolean',
                    default: false,
                    description: 'When true, returns only startups currently hiring.',
                },
                topCompanyOnly: {
                    type: 'boolean',
                    default: false,
                    description: 'When true, returns only YC Top Companies.',
                },
                nonprofitOnly: {
                    type: 'boolean',
                    default: false,
                    description: 'When true, returns only nonprofit organizations.',
                },
                sortBy: {
                    type: 'string',
                    enum: ['relevance', 'launch_date'],
                    default: 'relevance',
                    description: "Sort order: 'relevance' or 'launch_date' (newest launches first).",
                },
                includeFounders: {
                    type: 'boolean',
                    default: false,
                    description: 'When true, extracts founder profiles (name, title, LinkedIn, X/Twitter) and company social links at zero extra fee.',
                },
                maxItems: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 5000,
                    default: 20,
                    description: 'Maximum number of valid startup records to return.',
                },
            },
        },
        annotations: READ_ONLY_ANNOTATIONS,
    },
    {
        name: 'brazil_pncp_tenders',
        actorId: 'teeming_jcc~pncp-licitacoes-mcp',
        description:
            'Query active Brazilian government bids and public tenders directly from the official PNCP API. Returns clean flat JSON with object, agency, sphere, estimated BRL value, closing date, and notice URL.',
        inputSchema: {
            type: 'object',
            properties: {
                mode: {
                    type: 'string',
                    enum: ['open_proposals', 'published'],
                    default: 'open_proposals',
                    description: "'open_proposals' for tenders accepting bids, or 'published' for notices by publication date.",
                },
                startDate: {
                    type: 'string',
                    description: 'Optional start date in YYYY-MM-DD format.',
                },
                endDate: {
                    type: 'string',
                    description: 'Optional end date in YYYY-MM-DD format.',
                },
                uf: {
                    type: 'string',
                    description: "Optional two-letter Brazilian state code (e.g., 'SP', 'MG', 'RJ', 'DF').",
                },
                municipality: {
                    type: 'string',
                    description: "Optional municipality substring filter (e.g., 'Sao Paulo', 'Campinas').",
                },
                sphere: {
                    type: 'string',
                    enum: ['all', 'federal', 'state', 'municipal'],
                    default: 'all',
                    description: 'Government sphere filter.',
                },
                modality: {
                    type: 'string',
                    enum: ['all', 'electronic_auction', 'waiver', 'competition', 'inexigibility'],
                    default: 'all',
                    description: 'Human-readable procurement modality.',
                },
                cnpj: {
                    type: 'string',
                    description: 'Optional contracting agency CNPJ (formatted or digits-only).',
                },
                minValue: {
                    type: 'number',
                    minimum: 0,
                    description: 'Optional minimum estimated contract value in BRL.',
                },
                keywords: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Optional keywords (OR match across object title and agency name).',
                },
                maxItems: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 500,
                    default: 20,
                    description: 'Maximum number of valid tenders to return.',
                },
                maxPages: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 30,
                    default: 10,
                    description: 'Maximum number of PNCP API pages to scan.',
                },
            },
        },
        annotations: READ_ONLY_ANNOTATIONS,
    },
    {
        name: 'ats_remote_jobs',
        actorId: 'teeming_jcc~ats-remote-jobs-mcp',
        description:
            'Aggregate live remote tech jobs from 5 public remote job boards (Remotive, Himalayas, RemoteOK, Jobicy, Arbeitnow) and 3 corporate ATS APIs (Greenhouse, Lever, Ashby) with deduplication and clean flat JSON.',
        inputSchema: {
            type: 'object',
            properties: {
                mode: {
                    type: 'string',
                    enum: ['remote_boards', 'ats_companies', 'both'],
                    default: 'remote_boards',
                    description: "Execution mode: 'remote_boards', 'ats_companies', or 'both'.",
                },
                sources: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "Remote boards to query ('himalayas', 'remotive', 'remoteok', 'jobicy', 'arbeitnow').",
                },
                companySlugs: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "Corporate ATS boards in 'provider:slug' format (e.g., 'greenhouse:stripe', 'lever:palantir', 'ashby:linear').",
                },
                useTechPreset: {
                    type: 'boolean',
                    default: true,
                    description: 'When mode includes ats_companies and companySlugs is empty, query 12 verified tech/AI companies.',
                },
                keywords: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "Case-insensitive keywords (OR match across title, company, techStack, descriptionSnippet).",
                },
                region: {
                    type: 'string',
                    enum: ['any', 'worldwide', 'us', 'eu', 'latam'],
                    default: 'any',
                    description: 'Regional eligibility filter.',
                },
                minSalaryUsd: {
                    type: 'number',
                    minimum: 0,
                    description: 'Optional minimum annualized salary in USD.',
                },
                postedWithinDays: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 365,
                    description: 'Optional freshness filter (last N days).',
                },
                includeFullDescription: {
                    type: 'boolean',
                    default: false,
                    description: 'When true, populates clean plain-text fullDescription in addition to descriptionSnippet.',
                },
                maxItems: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 500,
                    default: 20,
                    description: 'Maximum number of valid deduplicated jobs to return.',
                },
            },
        },
        annotations: READ_ONLY_ANNOTATIONS,
    },
    {
        name: 'google_news_intel',
        actorId: 'teeming_jcc~google-news-intel-mcp',
        description:
            'Extract real-time, deduplicated global news articles from Google News RSS and Bing News RSS across any language and country with automatic date slicing and optional original publisher URL decoding.',
        inputSchema: {
            type: 'object',
            properties: {
                mode: {
                    type: 'string',
                    enum: ['search', 'top_headlines', 'topic', 'geo'],
                    default: 'search',
                    description: "Extraction mode: 'search', 'top_headlines', 'topic', or 'geo'.",
                },
                query: {
                    type: 'string',
                    default: 'OpenAI',
                    description: 'Search query (supports Google News operators such as site:, intitle:, quotes, OR, when:24h).',
                },
                topic: {
                    type: 'string',
                    enum: ['WORLD', 'NATION', 'BUSINESS', 'TECHNOLOGY', 'ENTERTAINMENT', 'SPORTS', 'SCIENCE', 'HEALTH'],
                    default: 'TECHNOLOGY',
                    description: "News topic used when mode is 'topic'.",
                },
                geoLocation: {
                    type: 'string',
                    description: "City, state, or country name used when mode is 'geo'.",
                },
                sources: {
                    type: 'array',
                    items: { type: 'string' },
                    description: "Feeds to query ('google_news', 'bing_news').",
                },
                language: {
                    type: 'string',
                    default: 'en',
                    description: "Two-letter ISO 639-1 language code (e.g., 'en', 'pt', 'es').",
                },
                country: {
                    type: 'string',
                    default: 'US',
                    description: "Two-letter ISO 3166-1 alpha-2 country code (e.g., 'US', 'BR', 'GB').",
                },
                timeRange: {
                    type: 'string',
                    enum: ['any', '1h', '24h', '7d', '30d'],
                    default: '7d',
                    description: 'Relative freshness window when afterDate/beforeDate are empty.',
                },
                afterDate: {
                    type: 'string',
                    description: 'Optional start date in YYYY-MM-DD format.',
                },
                beforeDate: {
                    type: 'string',
                    description: 'Optional end date in YYYY-MM-DD format.',
                },
                deduplicate: {
                    type: 'boolean',
                    default: true,
                    description: 'Deduplicate articles across Google News and Bing News.',
                },
                resolveOriginalUrl: {
                    type: 'boolean',
                    default: false,
                    description: 'When true, decodes Google News wrapper URLs to original publisher URLs at no extra fee.',
                },
                maxItems: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 500,
                    default: 20,
                    description: 'Maximum number of valid deduplicated news items to return.',
                },
            },
        },
        annotations: READ_ONLY_ANNOTATIONS,
    },
];

const TOOL_BY_NAME = new Map(TOOLS.map((tool) => [tool.name, tool]));

const server = new Server(
    {
        name: 'apify-mcp-data-tools',
        version: '1.0.0',
    },
    {
        capabilities: {
            tools: {},
        },
    },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS.map(({ actorId: _actorId, ...publicTool }) => publicTool),
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name;
    const tool = TOOL_BY_NAME.get(toolName);

    if (!tool) {
        return {
            isError: true,
            content: [
                {
                    type: 'text',
                    text: `Unknown tool: "${toolName}". Available tools: ${TOOLS.map((t) => t.name).join(', ')}.`,
                },
            ],
        };
    }

    const token = process.env.APIFY_TOKEN?.trim();
    if (!token) {
        return {
            isError: true,
            content: [
                {
                    type: 'text',
                    text: 'Missing APIFY_TOKEN environment variable. Create an Apify API token at https://console.apify.com/settings/integrations and configure APIFY_TOKEN in your MCP client.',
                },
            ],
        };
    }

    const inputPayload =
        request.params.arguments && typeof request.params.arguments === 'object'
            ? request.params.arguments
            : {};

    const url = `${APIFY_API_BASE}/${encodeURIComponent(tool.actorId)}/run-sync-get-dataset-items?memory=256&timeout=${RUN_TIMEOUT_SECS}`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(inputPayload),
            signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });

        const rawBody = await response.text();

        if (!response.ok) {
            const safeSnippet = rawBody.slice(0, 500);
            return {
                isError: true,
                content: [
                    {
                        type: 'text',
                        text: `Apify API returned HTTP ${response.status} for ${tool.name}: ${safeSnippet || response.statusText}`,
                    },
                ],
            };
        }

        let formatted = rawBody;
        try {
            formatted = JSON.stringify(JSON.parse(rawBody), null, 2);
        } catch {
            // Leave raw body as-is if not JSON
        }

        return {
            content: [
                {
                    type: 'text',
                    text: formatted,
                },
            ],
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            isError: true,
            content: [
                {
                    type: 'text',
                    text: `Failed to execute ${tool.name} on Apify: ${message}`,
                },
            ],
        };
    }
});

const transport = new StdioServerTransport();
await server.connect(transport);
