# n8n-nodes-marketmind-ai

I built this n8n community node to connect your automation workflows directly to my MarketMind AI Headless Distribution API.

## Supported Operations

- **Brand: Extract** (`POST /api/v1/brands/extract`)
- **Sprint: Generate** (`POST /api/v1/sprints/generate`)
- **Dispatch: Schedule** (`POST /api/v1/dispatch/schedule`)

## Credentials

Create a **MarketMind AI API** credential in n8n and paste your `mm_live_...` workspace API key from **Brand Brain → Stage 5 Developer API**.

## Build

```bash
npm run build
```

## License

MIT
