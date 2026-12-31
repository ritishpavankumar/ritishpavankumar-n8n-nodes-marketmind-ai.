import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

export class MarketMindAi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'MarketMind AI',
		name: 'marketMindAi',
		icon: 'file:marketmind.svg',
		usableAsTool: true,
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Extract brand context, draft 7-day sprints, and schedule deliverables via MarketMind AI',
		defaults: {
			name: 'MarketMind AI',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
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
						action: 'Generate launch sprint',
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
				description: 'Public website URL to extract brand context from',
			},
			{
				displayName: 'Delta Note',
				name: 'deltaNote',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { operation: ['sprintGenerate'] } },
				description: 'Release note, product launch summary, or update seed',
			},
			{
				displayName: 'Item ID',
				name: 'itemId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { operation: ['dispatchSchedule'] } },
				description: 'UUID of the content item to schedule',
			},
			{
				displayName: 'Scheduled At (ISO 8601)',
				name: 'scheduledAt',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { operation: ['dispatchSchedule'] } },
				description: 'UTC ISO timestamp for publishing (for example 2026-12-30T14:00:00Z)',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const creds = await this.getCredentials('marketMindAiApi');
		const baseUrl = String(creds.baseUrl || 'https://marketmindhq.pages.dev').replace(/\/+$/, '');
		const apiKey = String(creds.apiKey || '').trim();
		const results: IDataObject[] = [];

		for (let i = 0; i < items.length; i += 1) {
			const operation = String(this.getNodeParameter('operation', i, 'sprintGenerate'));
			let endpoint = '/api/v1/sprints/generate';
			let body: Record<string, unknown> = {};

			if (operation === 'brandExtract') {
				endpoint = '/api/v1/brands/extract';
				body = { url: String(this.getNodeParameter('url', i, '')) };
			} else if (operation === 'sprintGenerate') {
				endpoint = '/api/v1/sprints/generate';
				body = { deltaNote: String(this.getNodeParameter('deltaNote', i, '')) };
			} else if (operation === 'dispatchSchedule') {
				endpoint = '/api/v1/dispatch/schedule';
				body = {
					itemId: String(this.getNodeParameter('itemId', i, '')),
					scheduledAt: String(this.getNodeParameter('scheduledAt', i, '')),
				};
			} else {
				throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, {
					itemIndex: i,
				});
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
				throw new NodeApiError(
					this.getNode(),
					{ message: `MarketMind AI ${operation} failed: ${msg}` },
					{ httpCode: String(res.status) },
				);
			}
			results.push(data as IDataObject);
		}

		return [this.helpers.returnJsonArray(results)];
	}
}
