import type {
	IDataObject,
	ILoadOptionsFunctions,
	INodeListSearchItems,
	INodeListSearchResult,
} from 'n8n-workflow';

export async function searchModels(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const credentials = await this.getCredentials<{ baseUrl: string }>('katonicApi');
	const baseUrl = String(credentials.baseUrl).replace(/\/+$/, '');

	const response = (await this.helpers.httpRequestWithAuthentication.call(this, 'katonicApi', {
		method: 'GET',
		url: `${baseUrl}/public/v1/models`,
		json: true,
	})) as { data?: IDataObject[] };

	const needle = (filter ?? '').toLowerCase();
	const results: INodeListSearchItems[] = (response.data ?? [])
		.map((model) => String(model.id))
		.filter((id) => !needle || id.toLowerCase().includes(needle))
		.sort((a, b) => a.localeCompare(b))
		.map((id) => ({ name: id, value: id }));

	return { results };
}
