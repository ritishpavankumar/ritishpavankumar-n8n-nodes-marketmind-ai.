export interface N8nExecuteContext {
  getNodeParameter(name: string, itemIndex: number, fallback?: string): string;
  getCredentials(name: string): Promise<{ apiKey: string; baseUrl: string }>;
  getInputData(): Array<{ json: Record<string, unknown> }>;
  returnJsonArray(items: Array<Record<string, unknown>>): Array<{ json: Record<string, unknown> }>;
}

export class MarketMindAi {
  description = {
    displayName: 'MarketMind AI',
    name: 'marketMindAi',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Extract brand context, draft 7-day sprints, and schedule deliverables via MarketMind AI.',
    defaults: {
      name: 'MarketMind AI',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'marketMindAiApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Brand: Extract',
            value: 'brandExtract',
            description: 'Extract Brand Brain DNA from a public website URL',
            action: 'Extract brand context',
          },
          {
            name: 'Sprint: Generate',
            value: 'sprintGenerate',
            description: 'Draft a governed 7-day multi-channel sprint',
            action: 'Generate 7-day sprint',
          },
          {
            name: 'Dispatch: Schedule',
            value: 'dispatchSchedule',
            description: 'Schedule a content item for exact-minute publishing',
            action: 'Schedule deliverable',
          },
        ],
        default: 'sprintGenerate',
      },
      {
        displayName: 'Website URL',
        name: 'url',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['brandExtract'] } },
        description: 'Public website URL to extract brand context from.',
      },
      {
        displayName: 'Delta Note',
        name: 'deltaNote',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['sprintGenerate'] } },
        description: 'Release note, product launch summary, or update seed.',
      },
      {
        displayName: 'Item ID',
        name: 'itemId',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['dispatchSchedule'] } },
        description: 'UUID of the content item to schedule.',
      },
      {
        displayName: 'Scheduled At (ISO 8601)',
        name: 'scheduledAt',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['dispatchSchedule'] } },
        description: 'UTC ISO timestamp for publishing (for example 2026-12-30T14:00:00Z).',
      },
    ],
  };

  async execute(this: N8nExecuteContext): Promise<Array<Array<{ json: Record<string, unknown> }>>> {
    const items = this.getInputData();
    const creds = await this.getCredentials('marketMindAiApi');
    const baseUrl = (creds.baseUrl || 'https://marketmindhq.pages.dev').replace(/\/+$/, '');
    const apiKey = (creds.apiKey || '').trim();
    const results: Array<Record<string, unknown>> = [];

    for (let i = 0; i < items.length; i += 1) {
      const operation = this.getNodeParameter('operation', i, 'sprintGenerate');
      let endpoint = '/api/v1/sprints/generate';
      let body: Record<string, unknown> = {};

      if (operation === 'brandExtract') {
        endpoint = '/api/v1/brands/extract';
        body = { url: this.getNodeParameter('url', i, '') };
      } else if (operation === 'sprintGenerate') {
        endpoint = '/api/v1/sprints/generate';
        body = { deltaNote: this.getNodeParameter('deltaNote', i, '') };
      } else if (operation === 'dispatchSchedule') {
        endpoint = '/api/v1/dispatch/schedule';
        body = {
          itemId: this.getNodeParameter('itemId', i, ''),
          scheduledAt: this.getNodeParameter('scheduledAt', i, ''),
        };
      } else {
        throw new Error(`Unsupported operation: ${operation}`);
      }

      const res = await fetch(`${baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        const msg = typeof data.error === 'string' ? data.error : `HTTP ${res.status}`;
        throw new Error(`MarketMind AI ${operation} failed: ${msg}`);
      }
      results.push(data);
    }

    return [this.returnJsonArray(results)];
  }
}
