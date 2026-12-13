import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class KatonicApi implements ICredentialType {
	name = 'katonicApi';

	displayName = 'Katonic API';

	icon: Icon = {
		light: 'file:../nodes/Katonic/katonic.svg',
		dark: 'file:../nodes/Katonic/katonic.dark.svg',
	};

	documentationUrl =
		'https://github.com/katonic-dev/n8n-nodes-katonic?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			required: true,
			default: '',
			placeholder: 'e.g. https://katonic.example.com',
			description:
				'Address of your Katonic platform, without a path. Each Katonic customer runs the platform at its own address.',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'A Katonic API key, created in Katonic Developer Hub under API keys. Sending messages to an agent needs the Chat scope.',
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
			baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}',
			url: '/public/v1/models',
			method: 'GET',
		},
	};
}
