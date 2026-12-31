export interface MarketMindAiCredentials {
  apiKey: string;
  baseUrl: string;
}

export class MarketMindAiApi {
  name = 'marketMindAiApi';
  displayName = 'MarketMind AI API';
  documentationUrl = 'https://marketmindhq.pages.dev/openapi.json';

  properties = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Your workspace Bearer key (mm_live_...) from Brand Brain -> Stage 5 Developer API.',
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://marketmindhq.pages.dev',
      required: true,
      description: 'MarketMind AI API base URL.',
    },
  ];

  authenticate = {
    type: 'generic' as const,
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
      },
    },
  };
}
