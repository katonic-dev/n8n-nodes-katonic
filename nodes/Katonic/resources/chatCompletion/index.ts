import type { INodeProperties } from 'n8n-workflow';
import {
	buildCompletionMessages,
	checkKatonicResponse,
	shapeChatCompletion,
} from '../../shared/transport';

const showOnlyForChatCompletion = {
	resource: ['chatCompletion'],
};

const showOnlyForCreate = {
	resource: ['chatCompletion'],
	operation: ['create'],
};

export const chatCompletionDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForChatCompletion },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create chat completion',
				description:
					'Send messages straight to a model through the OpenAI-compatible endpoint, without an agent',
				routing: {
					request: {
						method: 'POST',
						url: '/public/v1/chat/completions',
						ignoreHttpStatusErrors: true,
					},
					send: {
						preSend: [buildCompletionMessages],
					},
					output: {
						postReceive: [checkKatonicResponse, shapeChatCompletion],
					},
				},
			},
		],
		default: 'create',
	},
	{
		displayName: 'Model',
		name: 'model',
		type: 'resourceLocator',
		required: true,
		default: { mode: 'list', value: '' },
		description: 'The model to use. The list shows the models this API key may use.',
		displayOptions: { show: showOnlyForCreate },
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				typeOptions: {
					searchListMethod: 'searchModels',
					searchable: true,
				},
			},
			{
				displayName: 'ID',
				name: 'id',
				type: 'string',
				placeholder: 'e.g. gpt-4o-mini',
			},
		],
		routing: {
			send: {
				type: 'body',
				property: 'model',
				value: '={{ $value }}',
			},
		},
	},
	{
		displayName: 'Input Mode',
		name: 'inputMode',
		type: 'options',
		noDataExpression: true,
		default: 'prompt',
		options: [
			{
				name: 'Prompt',
				value: 'prompt',
				description: 'Send one user prompt, with an optional system message',
			},
			{
				name: 'Messages',
				value: 'messages',
				description: 'Send a full list of messages with roles',
			},
		],
		displayOptions: { show: showOnlyForCreate },
	},
	{
		displayName: 'Prompt',
		name: 'prompt',
		type: 'string',
		required: true,
		default: '',
		typeOptions: { rows: 3 },
		placeholder: 'e.g. Write a two-line summary of this text',
		description: 'The user message to send to the model',
		displayOptions: { show: { ...showOnlyForCreate, inputMode: ['prompt'] } },
	},
	{
		displayName: 'System Message',
		name: 'systemMessage',
		type: 'string',
		default: '',
		typeOptions: { rows: 2 },
		placeholder: 'e.g. You are a concise assistant',
		description: 'Optional instructions sent before the prompt',
		displayOptions: { show: { ...showOnlyForCreate, inputMode: ['prompt'] } },
	},
	{
		displayName: 'Messages',
		name: 'messages',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true, sortable: true },
		default: {},
		placeholder: 'Add Message',
		description: 'The conversation to send, in order',
		displayOptions: { show: { ...showOnlyForCreate, inputMode: ['messages'] } },
		options: [
			{
				displayName: 'Message',
				name: 'message',
				values: [
					{
						displayName: 'Role',
						name: 'role',
						type: 'options',
						default: 'user',
						options: [
							{ name: 'System', value: 'system' },
							{ name: 'User', value: 'user' },
							{ name: 'Assistant', value: 'assistant' },
						],
					},
					{
						displayName: 'Content',
						name: 'content',
						type: 'string',
						default: '',
						typeOptions: { rows: 2 },
					},
				],
			},
		],
	},
	{
		displayName: 'Simplify',
		name: 'simplify',
		type: 'boolean',
		default: true,
		description:
			'Whether to return only the answer text, finish reason, model, ID and token usage instead of the raw response',
		displayOptions: { show: showOnlyForCreate },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: showOnlyForCreate },
		options: [
			{
				displayName: 'Maximum Number of Tokens',
				name: 'maxTokens',
				type: 'number',
				default: 1024,
				typeOptions: { minValue: 1 },
				description: 'The most tokens the model may generate',
				routing: {
					send: { type: 'body', property: 'max_tokens' },
				},
			},
			{
				displayName: 'Sampling Temperature',
				name: 'temperature',
				type: 'number',
				default: 0.7,
				typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 2 },
				description: 'Higher values give more varied answers, lower values more focused ones',
				routing: {
					send: { type: 'body', property: 'temperature' },
				},
			},
			{
				displayName: 'Timeout (Seconds)',
				name: 'timeout',
				type: 'number',
				default: 120,
				typeOptions: { minValue: 1, maxValue: 3600 },
				description: 'How long to wait for the model to answer',
				routing: {
					request: { timeout: '={{ $value * 1000 }}' as unknown as number },
				},
			},
		],
	},
];
