import { injectable } from 'tsyringe';

import { HttpClient } from '../../core/HttpClient';
import { IHistoryChange, IHistoryRequest, IHistoryViewRequest } from '../../models/history';
import { IResponseWithMeta } from '../../models/response';

/**
 * History service
 */
@injectable()
export class HistoryService {
	private namespace = '/history/v1';

	constructor(private httpClient: HttpClient) {}

	/**
	 * Get changes history list
	 * @returns Array history entity
	 */
	getChangesHistory({ service, entityTableName, id, page, list, action }: IHistoryRequest) {
		return this.httpClient.client.get<IResponseWithMeta<IHistoryChange[]>>(`${this.namespace}/${service}/${entityTableName}/${id}`, {
			params: {
				page,
				list,
				action,
			},
		});
	}

	/**
	 * Mark entity as viewed by the current user
	 * @param service service name, e.g. crm or tasks
	 * @param entityTableName entity table name, e.g. leads or task
	 * @param id entity id
	 */
	viewEntity({ service, entityTableName, id }: IHistoryViewRequest) {
		return this.httpClient.client.post(`${this.namespace}/:service/:entityTableName/:id/view`, undefined, {
			urlParams: { service, entityTableName, id },
		});
	}
}
