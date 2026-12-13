import type { INodeProperties } from 'n8n-workflow';
import { checkKatonicResponse } from '../../shared/transport';

const showOnlyForModel = {
	resource: ['model'],
};

const showOnlyForModelGetAll = {
	resource: ['model'],
	operation: ['getAll'],
};

export const modelDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForModel },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many models',
				description: 'List the models this API key may use, one item per model',
				routing: {
					request: {
						method: 'GET',
						url: '/public/v1/models',
						ignoreHttpStatusErrors: true,
					},
					output: {
						postReceive: [
							checkKatonicResponse,
							{
								type: 'rootProperty',
								properties: { property: 'data' },
							},
						],
					},
				},
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: { show: showOnlyForModelGetAll },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		default: 50,
		typeOptions: { minValue: 1 },
		description: 'Max number of results to return',
		displayOptions: {
			show: {
				...showOnlyForModelGetAll,
				returnAll: [false],
			},
		},
		routing: {
			output: {
				postReceive: [
					{
						type: 'limit',
						properties: { maxResults: '={{ $value }}' },
					},
				],
			},
		},
	},
];
