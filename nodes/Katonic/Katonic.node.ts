import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { agentDescription } from './resources/agent';
import { chatCompletionDescription } from './resources/chatCompletion';
import { modelDescription } from './resources/model';
import { searchModels } from './listSearch/searchModels';

export class Katonic implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Katonic',
		name: 'katonic',
		icon: { light: 'file:katonic.svg', dark: 'file:katonic.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Send messages to Katonic agents and models on your own Katonic platform',
		defaults: {
			name: 'Katonic',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'katonicApi', required: true }],
		requestDefaults: {
			baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Agent',
						value: 'agent',
					},
					{
						name: 'Chat Completion',
						value: 'chatCompletion',
					},
					{
						name: 'Model',
						value: 'model',
					},
				],
				default: 'agent',
			},
			...agentDescription,
			...chatCompletionDescription,
			...modelDescription,
		],
	};

	methods = {
		listSearch: {
			searchModels,
		},
	};
}
