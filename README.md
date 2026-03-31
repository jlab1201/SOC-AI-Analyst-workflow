# SOC AI Analyst

An n8n-powered AI assistant for Security Operations Center (SOC) analysts. Combines multiple AI agents, VirusTotal, Kibana/Elasticsearch, and a RAG pipeline over internal documents to give analysts a single conversational interface for threat investigation.

---

## Features

| Capability | Description |
|---|---|
| **IOC Lookup** | Checks IPs, domains, URLs, and file hashes against VirusTotal |
| **Kibana Query Generator** | Generates ES\|QL queries from natural language investigation requests |
| **Kibana Query Executor** | Runs generated queries against your Elasticsearch cluster and interprets results |
| **Internal Knowledge (RAG)** | Answers questions using your own security policies, playbooks, and org charts via a Qdrant vector store |
| **Threat Intelligence** | General CVE, threat actor, and vulnerability Q&A |
| **Fallback Agent** | Handles general cybersecurity questions and guides users to the right workflow |
| **Chat History** | Persists full conversation context per session in PostgreSQL |

---

## Architecture

```
Webhook (POST)
    │
    ├─── [sync]  →  RAG Pipeline (Google Drive → Qdrant vector store)
    │
    └─── [chat]  →  Fetch Previous Convo (Postgres)
                        │
                    Extract IOC + Classify Intent
                        │
                    ┌───┴────────────────────────────────────────┐
                    │                                            │
              Intent Router (Switch)                            │
                    │                                            │
        ┌───────────┼───────────────┬──────────────┐            │
        │           │               │              │            │
   ioc_lookup  kibana_generate  kibana_analyze  internal_   knowledge /
   ioc_analyze                                 knowledge    fallback
        │           │               │              │            │
   Threat Intel  ES|QL Query    Kibana Query   RAG Agent   Fallback
     AI Agent    Generator      Executor +     (Qdrant)     Agent
   (VirusTotal)               Interpreter
        │           │               │              │            │
        └───────────┴───────────────┴──────────────┴────────────┘
                                    │
                            Record to Postgres
                                    │
                            Respond to Webhook
```

---

## Screenshots

### n8n Workflow Canvas
![n8n workflow overview](screenshots/Workflow.png)
*The full workflow in n8n — color-coded branches for RAG sync pipeline, intent routing, and each agent path.*

### IOC Lookup — File Hash Analysis
![IOC lookup result](screenshots/IOC.png)
*Submitting a file hash returns a full VirusTotal breakdown: verdict, engine detections, key IOCs (IPs, domains, filenames), and signature validity.*

### Kibana Query Generator
![Kibana ES|QL query generation](screenshots/Kibana.png)
*Natural language request generates a ready-to-run ES|QL query with field-by-field explanations.*

### Kibana Query Executor — Log Analysis
![Kibana query execution and analysis](screenshots/Execute.png)
*The executor runs the query against your cluster and returns a structured analysis: scope, repeated targets, suspicious patterns, and recommended next steps.*

### Internal Knowledge (RAG)
![RAG internal knowledge lookup](screenshots/RAG.png)
*Querying your organization's internal documents — here retrieving the password policy and generating a compliant password, with source document citations.*

---

## Getting Started

### Prerequisites

- [n8n](https://n8n.io/) (self-hosted or cloud)
- PostgreSQL database
- Qdrant vector store
- OpenAI API key
- VirusTotal API key
- Kibana/Elasticsearch cluster
- Google Drive service account (for RAG document sync — optional)

### Installation

1. **Import the workflow**
   - In n8n, go to **Workflows → Import**
   - Upload `Workflow/SOC_AI_Analyst.json`

2. **Configure credentials** in n8n's credential store:

   | Credential | Used By |
   |---|---|
   | `OpenAI API` | All AI agent nodes |
   | `Postgres` | Chat history, memory nodes |
   | `Qdrant API` | Internal knowledge vector store |
   | `Google API (Service Account)` | RAG pipeline — Google Drive sync |

   > After import, n8n will show unlinked credential warnings. Open each node and re-select your configured credentials from the dropdown.

3. **Set your API keys** directly in the workflow nodes:

   - **VirusTotal node** → `x-apikey` header → replace `YOUR_VIRUSTOTAL_API_KEY`
   - **Kibana Query Executor node** → `Authorization` header → replace `YOUR_KIBANA_API_KEY` with your key in the format `ApiKey <base64-encoded-key>`

4. **Configure the RAG pipeline** *(optional)*

   - In the Google Drive trigger nodes, set `folderToWatch` to your Google Drive folder ID
   - In the Qdrant vector store nodes, set `qdrantCollection` to your collection name (e.g. `YOUR_ORG_NAME`)
   - Update the RAG tool description to reflect your organization's documents

5. **Set up the database**

   Create the required table in your PostgreSQL database:
   ```sql
   CREATE TABLE ai_chat_history (
     id SERIAL PRIMARY KEY,
     chat_id TEXT NOT NULL,
     user_message TEXT,
     ai_response TEXT,
     message_intent TEXT,
     created_at TIMESTAMP DEFAULT NOW()
   );
   ```

6. **Seed the RAG vector store** *(optional)*

   Trigger the `sync` action via the webhook to pull documents from Google Drive into Qdrant. Supported formats: PDF. Recommended documents: Security Policies, Org Chart, Incident Response Playbooks.

7. **Activate the workflow** in n8n and note your webhook URL.

---

## API Usage

All interactions go through a single POST webhook endpoint.

### Chat

```http
POST /webhook/<your-webhook-path>
x-action: chat
Content-Type: application/json

{
  "chatId": "user-session-123",
  "message": "ioc: 8.8.8.8"
}
```

### Sync RAG Documents

```http
POST /webhook/<your-webhook-path>
x-action: sync
Content-Type: application/json

{}
```

---

## Intent Prefixes

Use prefixes to route your message to the right agent. Without a prefix, the system inherits the previous intent or falls back to general knowledge.

| Prefix(es) | Intent | Example |
|---|---|---|
| `ioc:`, `hash:`, `ip:`, `domain:`, `url:` | IOC Lookup | `ip: 45.33.32.156` |
| `kibana:`, `search:`, `query:`, `find:`, `logs:` | ES\|QL Query Generator | `kibana: find failed logins in the last 7 days` |
| `run:`, `execute:`, `analyze:`, `interpret:` | Kibana Query Executor | `run: go ahead` |
| `policy:`, `playbook:`, `procedure:`, `contact:`, `escalate:` | Internal Knowledge | `playbook: ransomware response steps` |
| `threat:`, `intel:`, `cve:`, `vulnerability:` | Threat Intelligence | `cve: CVE-2024-1234` |
| `help` | Help menu | `help` |

---

## Security Notes

- **Never commit API keys** to source control. All credentials have been removed from this repository — configure them directly in n8n's credential manager.
- The webhook path acts as a shared secret. Treat it as sensitive and rotate it if exposed.
- Kibana API keys should be scoped to the minimum required indices (read-only on your log indices).
- VirusTotal free tier has rate limits (500 requests/day). Consider caching repeated IOC lookups in Postgres.
- If using the React UI, note that the webhook URL stored in `localStorage` is base64-encoded for obfuscation only — not encrypted.

---

## Project Structure

```
.
├── workflows/
│   ├── SOC_AI_Analyst.json            # Main SOC analyst workflow
│   ├── Splunk Fields Discovery.json   # Splunk index/field catalog builder
│   └── Splunk Query Agent.json        # Conversational Splunk query agent
├── screenshots/               # Feature screenshots used in README
├── src/                       # React frontend source
├── dist/                      # Built frontend assets
├── index.html
├── package.json
└── README.md
```

---

## Additional Workflows

### Splunk Fields Discovery

`workflows/Splunk Fields Discovery.json`

A standalone utility workflow that crawls all Splunk indexes, discovers the available fields for each index, and syncs the results into a PostgreSQL table. Outputs serve as the field catalog consumed by the Splunk Query Agent.

**How it works:**

1. Fetches all Splunk indexes via the Splunk REST API
2. Loops over each index and runs a field discovery search
3. Parses field metadata from each result
4. Compares against existing rows in PostgreSQL — inserts new fields, updates changed ones

**Prerequisites:**

- Splunk instance with REST API access
- PostgreSQL database (same instance as the main workflow is fine)

**Setup:**

1. Import `workflows/Splunk Fields Discovery.json` into n8n
2. Configure Splunk credentials (base URL + API token) in the HTTP Request nodes
3. Create the fields table in PostgreSQL:

   ```sql
   CREATE TABLE splunk_fields (
     id SERIAL PRIMARY KEY,
     index_name TEXT NOT NULL,
     field_name TEXT NOT NULL,
     field_type TEXT,
     updated_at TIMESTAMP DEFAULT NOW(),
     UNIQUE (index_name, field_name)
   );
   ```

4. Execute the workflow manually (or schedule it) to populate the catalog

---

### Splunk Query Agent

`workflows/Splunk Query Agent.json`

A conversational AI agent (webhook-based) that accepts natural language questions and translates them into Splunk SPL searches. Uses the field catalog from the Fields Discovery workflow to build accurate, index-aware queries.

**How it works:**

1. Receives a chat message via webhook
2. Looks up available fields for the relevant index from PostgreSQL
3. Passes field context to the AI agent along with the user's question
4. Generates and returns an SPL query (and optionally executes it)
5. Maintains session memory via n8n Simple Memory nodes

**Prerequisites:**

- Splunk Fields Discovery workflow run at least once (fields table populated)
- OpenAI API key
- PostgreSQL database

**Setup:**

1. Import `workflows/Splunk Query Agent.json` into n8n
2. Configure credentials:

   | Credential | Used By |
   |---|---|
   | `OpenAI API` | AI Agent nodes |
   | `Postgres` | Field catalog lookup |
   | `Splunk API` | Query execution (if enabled) |

3. Activate the workflow and note the webhook URL

**API Usage:**

```http
POST /webhook/<your-webhook-path>
Content-Type: application/json

{
  "chatId": "user-session-123",
  "message": "show me failed authentication events from the last 24 hours"
}
```

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

---

## License

[MIT](LICENSE)
