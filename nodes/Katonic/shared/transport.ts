import {
	NodeApiError,
	type IDataObject,
	type IExecuteSingleFunctions,
	type IHttpRequestOptions,
	type IN8nHttpFullResponse,
	type INodeExecutionData,
	type JsonObject,
} from 'n8n-workflow';

const STATUS_HINTS: Record<number, { message: string; description: string }> = {
	400: {
		message: 'Katonic did not accept the request (400)',
		description: 'Check the parameters of this operation against the Katonic API reference.',
	},
	401: {
		message: 'Katonic refused the call (401): the API key is wrong, revoked or expired',
		description:
			"Create a new key in Katonic Developer Hub and update the 'Katonic API' credential.",
	},
	403: {
		message:
			'Katonic refused the call (403): the key lacks the scope, or its owner may not use this agent',
		description:
			'Give the key the Chat scope, or ask a Katonic admin to let the key owner use this agent.',
	},
	404: {
		message: 'Katonic refused the call (404): agent or model not found',
		description:
			"Check the 'Agent ID' or 'Model'. An agent must be published in Katonic Studio before it can answer.",
	},
	429: {
		message: 'Katonic refused the call (429): a usage budget has been reached',
		description: 'Wait for the budget to reset, or ask a Katonic admin to raise it.',
	},
};

function extractDetail(body: unknown): string | undefined {
	if (!body) return undefined;
	if (typeof body === 'string') return body.slice(0, 500);
	const obj = body as IDataObject;
	const detail =
		obj.detail ?? obj.message ?? (obj.error as IDataObject | undefined)?.message ?? obj.error;
	if (typeof detail === 'string') return detail;
	if (detail !== undefined) return JSON.stringify(detail).slice(0, 500);
	return undefined;
}

/**
 * Turns a non-2xx response from the Katonic public API into a clear message.
 * Used as the first postReceive step of every operation, which sets
 * `ignoreHttpStatusErrors` so the status reaches this function.
 */
export async function checkKatonicResponse(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const status = response.statusCode;
	if (status >= 200 && status < 300) return items;

	const itemIndex = this.getItemIndex();
	const hint = STATUS_HINTS[status] ?? {
		message: `Katonic refused the call (${status})`,
		description: 'Check the Katonic platform status and the parameters of this operation.',
	};
	const detail = extractDetail(response.body);

	throw new NodeApiError(this.getNode(), (response.body ?? {}) as JsonObject, {
		message: `[Item ${itemIndex}] ${hint.message}`,
		description: detail ? `${hint.description} Katonic said: ${detail}` : hint.description,
		httpCode: String(status),
		itemIndex,
	});
}

/** Shapes the /public/v1/chat response into text, session ID and raw response. */
export async function shapeAgentReply(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const body = (response.body ?? {}) as IDataObject;
	const message = (body.message ?? {}) as IDataObject;
	return [
		{
			json: {
				text: typeof message.content === 'string' ? message.content : '',
				session_id: (body.session_id as string | undefined) ?? null,
				raw: body,
			},
		},
	];
}

/** Adds a `text` field with the first choice's content, or returns the raw response. */
export async function shapeChatCompletion(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const body = (response.body ?? {}) as IDataObject;
	const simplify = this.getNodeParameter('simplify', true) as boolean;
	if (!simplify) return [{ json: body }];

	const choices = (body.choices as IDataObject[] | undefined) ?? [];
	const first = (choices[0] ?? {}) as IDataObject;
	const message = (first.message ?? {}) as IDataObject;
	return [
		{
			json: {
				text: typeof message.content === 'string' ? message.content : '',
				finish_reason: (first.finish_reason as string | undefined) ?? null,
				model: (body.model as string | undefined) ?? null,
				id: (body.id as string | undefined) ?? null,
				usage: (body.usage as IDataObject | undefined) ?? null,
			},
		},
	];
}

/** Builds the `messages` array of a chat completion from the chosen input mode. */
export async function buildCompletionMessages(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const inputMode = this.getNodeParameter('inputMode', 'prompt') as string;
	const messages: Array<{ role: string; content: string }> = [];

	if (inputMode === 'prompt') {
		const systemMessage = this.getNodeParameter('systemMessage', '') as string;
		const prompt = this.getNodeParameter('prompt', '') as string;
		if (systemMessage) messages.push({ role: 'system', content: systemMessage });
		messages.push({ role: 'user', content: prompt });
	} else {
		const collection = this.getNodeParameter('messages', {}) as {
			message?: Array<{ role: string; content: string }>;
		};
		for (const m of collection.message ?? []) {
			messages.push({ role: m.role, content: m.content });
		}
		if (messages.length === 0) {
			throw new NodeApiError(this.getNode(), {} as JsonObject, {
				message: `[Item ${this.getItemIndex()}] 'Messages' is empty`,
				description: "Add at least one message, or switch 'Input Mode' to 'Prompt'.",
			});
		}
	}

	const body = (requestOptions.body ?? {}) as IDataObject;
	body.messages = messages;
	requestOptions.body = body;
	return requestOptions;
}

/**
 * Applies the operation's own 'Timeout (Seconds)' parameter. Runs as preSend
 * because n8n sets the request timeout from its generic Request Options
 * setting (default 300 s) after parameter routing is merged.
 */
export async function applyTimeout(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const operation = this.getNodeParameter('operation', '') as string;
	const seconds =
		operation === 'sendMessage'
			? (this.getNodeParameter('timeout', 120) as number)
			: (this.getNodeParameter('options.timeout', 0) as number);
	if (seconds && seconds > 0) requestOptions.timeout = seconds * 1000;
	return requestOptions;
}
