import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export interface MarketMindAiCredentials {
	apiKey: string;
	baseUrl: string;
}

export class MarketMindAiApi implements ICredentialType {
	name = 'marketMindAiApi';

	icon: Icon = 'file:marketmind.svg';

	displayName = 'MarketMind AI API';

	documentationUrl = 'https://marketmindhq.pages.dev/openapi.json';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your workspace Bearer key (mm_live_...) from Brand Brain -> Stage 5 Developer API',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://marketmindhq.pages.dev',
			required: true,
			description: 'MarketMind AI API base URL',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/api/v1/brands/extract',
			method: 'POST',
			body: {
				url: 'https://marketmindhq.pages.dev',
			},
		},
	};
}
