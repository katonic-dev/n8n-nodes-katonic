import type { INodeProperties } from 'n8n-workflow';
import { checkKatonicResponse, shapeAgentReply } from '../../shared/transport';

const showOnlyForAgent = {
	resource: ['agent'],
};

const showOnlyForSendMessage = {
	resource: ['agent'],
	operation: ['sendMessage'],
};

export const agentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForAgent },
		options: [
			{
				name: 'Send Message',
				value: 'sendMessage',
				action: 'Send message to agent',
				description:
					'Send a message to a published Katonic agent and get its answer. The agent runs on Katonic with its own model, tools, knowledge and guardrails.',
				routing: {
					request: {
						method: 'POST',
						url: '/public/v1/chat',
						ignoreHttpStatusErrors: true,
					},
					output: {
						postReceive: [checkKatonicResponse, shapeAgentReply],
					},
				},
			},
		],
		default: 'sendMessage',
	},
	{
		displayName: 'Agent ID',
		name: 'agentId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 2114d915-3b99-45a6-9d8f-c51801698a19',
		description:
			'ID of the published Katonic agent that should answer. Find it on the agent page in Katonic Studio.',
		displayOptions: { show: showOnlyForSendMessage },
		routing: {
			send: {
				type: 'body',
				property: 'agent_id',
			},
		},
	},
	{
		displayName: 'Message',
		name: 'message',
		type: 'string',
		required: true,
		default: '',
		typeOptions: { rows: 3 },
		placeholder: 'e.g. Summarise the open support tickets for this week',
		description: 'The text to send to the agent',
		displayOptions: { show: showOnlyForSendMessage },
		routing: {
			send: {
				type: 'body',
				property: 'messages',
				value: '={{ [{ "role": "user", "content": $value }] }}',
			},
		},
	},
	{
		displayName: 'Session ID',
		name: 'sessionId',
		type: 'string',
		default: '',
		placeholder: 'e.g. {{ $json.session_id }}',
		description:
			"Continue an earlier conversation by passing the 'session_id' a previous Send Message returned. Leave empty to start a new conversation.",
		displayOptions: { show: showOnlyForSendMessage },
		routing: {
			send: {
				type: 'body',
				property: 'session_id',
				value: '={{ $value ? $value : undefined }}',
			},
		},
	},
	{
		displayName: 'Timeout (Seconds)',
		name: 'timeout',
		type: 'number',
		default: 120,
		typeOptions: { minValue: 1, maxValue: 3600 },
		description: 'How long to wait for the agent to answer',
		displayOptions: { show: showOnlyForSendMessage },
		routing: {
			request: { timeout: '={{ $value * 1000 }}' as unknown as number },
		},
	},
];
