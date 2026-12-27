# Apify MCP Data Tools — Lightweight JSON APIs for AI Agents

[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/jhonycezarms-cloud/apify-mcp-data-tools)

A curated suite of **5 fast, HTTP-first MCP-ready data tools** hosted on the [Apify Store](https://apify.com/teeming_jcc), plus a lightweight `stdio` MCP server wrapper (`src/index.js` + `Dockerfile`) that exposes all 5 tools cleanly to any MCP client.

Built specifically for **AI agents (Claude, Cursor, Claude Code, VS Code, ChatGPT), n8n workflows, and B2B automation pipelines**:

- **Zero actor-start fees** — Pay-Per-Event pricing (pay only for extracted items)
- **Zero proxy overhead** — direct JSON / RSS / official APIs running at **256 MB**
- **LLM-friendly flat JSON** — clean, compact schemas designed to minimize token usage
- **No external API keys required** — only your Apify account / `APIFY_TOKEN`

---

## Available MCP Tools

| # | Tool Name | What It Extracts | Key Advantage | Links |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **`sam_gov_contracts`** (`SAM.gov Federal Contracts & RFPs`) | Active US federal contract opportunities, solicitations, NAICS codes, set-asides, contracting officer contacts, and PDF links | **No SAM.gov API key required**; contacts & PDFs included at no extra cost (`$2.00 / 1k`) | [Apify Store](https://apify.com/teeming_jcc/sam-gov-contracts-mcp) · [Try Live Task](https://apify.com/teeming_jcc/sam-gov-contracts-mcp/examples/us-federal-contracts-rfps-sam-gov-mcp) |
| **2** | **`yc_startups_directory`** (`Y Combinator Startups & Founders`) | YC companies, batches, industries, hiring signals, and founder profiles (LinkedIn & X links) | **No 1,000-result cap**; founder social links included with zero proxy cost (`$1.50 / 1k`) | [Apify Store](https://apify.com/teeming_jcc/yc-startups-directory-mcp) · [Try Live Task](https://apify.com/teeming_jcc/yc-startups-directory-mcp/examples/y-combinator-startups-founders-mcp-directory) |
| **3** | **`brazil_pncp_tenders`** (`Brazil Public Tenders — PNCP`) | Active Brazilian government bids and public tenders directly from the official PNCP API | Clean JSON (object, agency, sphere, estimated BRL value, closing date, notice URL); `$2.00 / 1k` | [Apify Store](https://apify.com/teeming_jcc/pncp-licitacoes-mcp) · [Try Live Task](https://apify.com/teeming_jcc/pncp-licitacoes-mcp/examples/brazil-open-public-tenders-sao-paulo-pncp) |
| **4** | **`ats_remote_jobs`** (`ATS & Remote Tech Jobs`) | Live remote tech jobs from official ATS and multi-board JSON APIs (Remotive, Himalayas, Arbeitnow, Jobicy, RemoteOK, and ATS boards) | **Multi-board aggregation in one run**; zero proxies; `$1.50 / 1k` | [Apify Store](https://apify.com/teeming_jcc/ats-remote-jobs-mcp) · [Try Live Task](https://apify.com/teeming_jcc/ats-remote-jobs-mcp/examples/remote-tech-jobs-feed-multi-board-ats-mcp) |
| **5** | **`google_news_intel`** (`Google News & Bing News Intel`) | Real-time global news articles from Google News RSS and Bing News RSS across any language or country | Deduplicated `< 1 KB` JSON items, automatic date slicing, optional original URL decoding (`$1.50 / 1k`) | [Apify Store](https://apify.com/teeming_jcc/google-news-intel-mcp) · [Try Live Task](https://apify.com/teeming_jcc/google-news-intel-mcp/examples/global-tech-news-monitor-multi-source-mcp) |

---

## Quick Start: Connect via Apify Hosted MCP Server

All 5 tools work natively with the official hosted **Apify MCP Server** over Streamable HTTP (OAuth login — no manual API token file needed).

### Remote MCP Server URL (All 5 Tools Pre-Loaded)

```text
https://mcp.apify.com/?tools=teeming_jcc/sam-gov-contracts-mcp,teeming_jcc/yc-startups-directory-mcp,teeming_jcc/pncp-licitacoes-mcp,teeming_jcc/ats-remote-jobs-mcp,teeming_jcc/google-news-intel-mcp
```

### Claude.ai & Claude Desktop

1. Open **Settings → Connectors → Add custom connector**.
2. Name it `Apify Data Tools` and paste the **Remote MCP Server URL** above.
3. Click **Connect** and sign in with your Apify account (free tier includes monthly credits).

### Cursor (`~/.cursor/mcp.json` or `.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "apify-data-tools": {
      "url": "https://mcp.apify.com/?tools=teeming_jcc/sam-gov-contracts-mcp,teeming_jcc/yc-startups-directory-mcp,teeming_jcc/pncp-licitacoes-mcp,teeming_jcc/ats-remote-jobs-mcp,teeming_jcc/google-news-intel-mcp"
    }
  }
}
```

### Claude Code (CLI)

```bash
claude mcp add apify-data-tools "https://mcp.apify.com/?tools=teeming_jcc/sam-gov-contracts-mcp,teeming_jcc/yc-startups-directory-mcp,teeming_jcc/pncp-licitacoes-mcp,teeming_jcc/ats-remote-jobs-mcp,teeming_jcc/google-news-intel-mcp" -t http
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "apify-data-tools": {
      "type": "http",
      "url": "https://mcp.apify.com/?tools=teeming_jcc/sam-gov-contracts-mcp,teeming_jcc/yc-startups-directory-mcp,teeming_jcc/pncp-licitacoes-mcp,teeming_jcc/ats-remote-jobs-mcp,teeming_jcc/google-news-intel-mcp"
    }
  }
}
```

---

## Local `stdio` MCP Server (This Repository)

This repository includes a lightweight `stdio` MCP server (`src/index.js`) with a `Dockerfile` and `glama.json`. The server starts and exposes full tool schemas via `tools/list` without requiring credentials; set `APIFY_TOKEN` to execute live `tools/call` requests against Apify.

### Option A: Run with Node.js

```bash
git clone https://github.com/jhonycezarms-cloud/apify-mcp-data-tools.git
cd apify-mcp-data-tools
npm install
```

```json
{
  "mcpServers": {
    "apify-data-tools": {
      "command": "node",
      "args": ["/path/to/apify-mcp-data-tools/src/index.js"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### Option B: Run with Docker

```bash
docker build -t apify-mcp-data-tools .
```

```json
{
  "mcpServers": {
    "apify-data-tools": {
      "command": "docker",
      "args": ["run", "--rm", "-i", "-e", "APIFY_TOKEN", "apify-mcp-data-tools"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### Option C: Official `@apify/actors-mcp-server`

```json
{
  "mcpServers": {
    "apify-data-tools": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--tools",
        "teeming_jcc/sam-gov-contracts-mcp,teeming_jcc/yc-startups-directory-mcp,teeming_jcc/pncp-licitacoes-mcp,teeming_jcc/ats-remote-jobs-mcp,teeming_jcc/google-news-intel-mcp"
      ],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

---

## Example AI Agent Prompts

- **US GovCon (SAM.gov):** *"Find 15 active federal IT/cloud RFPs on SAM.gov and list the agency, NAICS code, response deadline, and contracting officer email."*
- **Venture / B2B Sales (YC):** *"Pull 20 recent Y Combinator AI startups that are hiring and output a table with company website and founder LinkedIn URLs."*
- **Brazil GovTech (PNCP):** *"Fetch open public tenders in São Paulo (SP) for software or IT infrastructure and sort by estimated BRL value."*
- **Recruiting / Job Search (ATS):** *"Get 25 worldwide remote TypeScript or AI engineering roles posted this week with direct apply URLs."*
- **Market Intelligence (News):** *"Monitor the latest Google News and Bing News headlines about OpenAI and return deduplicated links."*

---

## Reliability & Monitoring

Every Actor in this collection is continuously checked via automated canary runs on a 256 MB memory footprint to ensure upstream API compatibility and clean JSON output.

- **Publisher profile:** [apify.com/teeming_jcc](https://apify.com/teeming_jcc)
- **Issues & feature requests:** Open an issue in this repository or on the corresponding Apify Actor page.
