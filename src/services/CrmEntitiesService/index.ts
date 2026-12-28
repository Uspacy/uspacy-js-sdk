import { injectable } from 'tsyringe';

import { HttpClient } from '../../core/HttpClient';
import { getMassActionsData } from '../../helpers';
import { IEntityCardResponse } from '../../models/crm-card';
import { ICrossFilterOption } from '../../models/crm-cross-filters';
import { IEntity, IEntityAmount, IEntityData, IEntityItemUpdatePayload, IEntityMainData, IEntityMoveStage } from '../../models/crm-entities';
import { IFilterCurrenciesAmount } from '../../models/crm-filters';
import { IFunnel } from '../../models/crm-funnel';
import { IKanbanBoardResponse } from '../../models/crm-kanban';
import { IMassActions, IMassRelatedActions } from '../../models/crm-mass-actions';
import { IReason, IReasonsCreate, IStage } from '../../models/crm-stages';
import { IDependenciesList } from '../../models/dependencies-list';
import { IField } from '../../models/field';
import { IResponseWithMeta } from '../../models/response';
import { ITransferEntitiesData, ITransferOfCasesProgress } from '../../models/transferOfCases';

/**
 * CrmEntities service
 */
@injectable()
export class CrmEntitiesService {
	private namespace = '/crm/v1/entities';
	private kanbanNamespace = '/gateway/v1/kanban';
	private cardNamespace = '/gateway/v1';
	private entityNamespace = '/crm/v1/entity';
	private reasonsNamespace = '/crm/v1/reasons';
	private namespaceTransferEntities = '/crm/v1/transfers';
	constructor(private httpClient: HttpClient) {}

	/**
	 * Get crm entities list
	 * @returns Array crm entities list
	 */
	getEntities() {
		return this.httpClient.client.get<IResponseWithMeta<IEntityMainData>>(this.entityNamespace);
	}

	/**
	 * Get crm entities list with funnels
	 * @returns Array crm entities list
	 * */
	getEntitiesWithFunnels() {
		return this.httpClient.client.get<IResponseWithMeta<IEntityMainData>>(this.entityNamespace, {
			params: {
				'with-funnels': true,
			},
		});
	}

	/**
	 * Create crm entity
	 * @param data entity data without id
	 * @returns entity
	 */
	createEntity(data: Partial<IEntityMainData>) {
		return this.httpClient.client.post<IEntityMainData>(this.entityNamespace, data);
	}

	/**
	 * Delete crm entity
	 * @param id entity id
	 */
	deleteEntity(id: number) {
		return this.httpClient.client.delete(`${this.entityNamespace}/:id`, {
			urlParams: { id },
		});
	}

	/**
	 * Update crm entity
	 * @param id entity id
	 * @param data entity data
	 * @returns entity
	 */
	updateEntity(id: number, data: Partial<IEntityMainData>) {
		return this.httpClient.client.patch<IEntityMainData>(`${this.entityNamespace}/:id`, data, {
			urlParams: { id },
		});
	}

	/**
	 * Get entity funnel
	 * @param code entity code
	 * @returns entity funnels
	 */
	getEntityFunnel(code: string) {
		return this.httpClient.client.get<IFunnel[]>(`${this.namespace}/:code/funnel`, {
			urlParams: { code },
		});
	}

	/**
	 * Get entity fields
	 * @param code entity code
	 * @param related for checking sync info in the fields
	 * @returns entity fields
	 */
	getEntityFields(code: string, related = false) {
		return this.httpClient.client.get<IResponseWithMeta<IField>>(`${this.namespace}/:code/fields`, {
			urlParams: { code },
			params: { ...(related && { related }) },
		});
	}

	/**
	 * Get linked entities the entity can be filtered by, with their link fields and aggregates
	 * @param code entity code
	 * @returns options of the cross filters
	 */
	getCrossFilters(code: string) {
		return this.httpClient.client.get<{ data: ICrossFilterOption[] }>(`${this.namespace}/:code/cross-filters`, {
			urlParams: { code },
		});
	}

	/**
	 * Get entity field by code
	 * @param entityCode entity code
	 * @param fieldCode field code
	 * @returns entity fields
	 */
	getEntityFieldByCode(entityCode: string, fieldCode: string) {
		return this.httpClient.client.get<IResponseWithMeta<IField>>(`${this.namespace}/:entityCode/fields/:fieldCode`, {
			urlParams: { entityCode, fieldCode },
		});
	}

	/**
	 * Update entity field
	 * @param code entity code
	 * @param data field data
	 * @returns entity field
	 */
	updateEntityField(code: string, data: IField) {
		return this.httpClient.client.patch<IField>(`${this.namespace}/:code/fields/:fieldCode`, data, {
			urlParams: { code, fieldCode: data.code },
		});
	}

	/**
	 * Update entity list values
	 * @param code entity code
	 * @param data field values data
	 * @returns values of entity field
	 */
	updateEntityListValues(code: string, data: Partial<IField>) {
		return this.httpClient.client.post<IField['values']>(`${this.namespace}/:code/lists/:fieldCode`, data.values, {
			urlParams: { code, fieldCode: data.code },
		});
	}

	/**
	 * Create entity field
	 * @param code entity code
	 * @param data field data
	 * @returns entity field
	 */
	createEntityField(code: string, data: Partial<IField>) {
		return this.httpClient.client.post<IField>(`${this.namespace}/:code/fields`, data, {
			urlParams: { code },
		});
	}

	/**
	 * Delete entity list values
	 * @param code entity code
	 * @param fieldCode entity field code
	 * @param value entity list value
	 */
	deleteEntityListValues(code: string, fieldCode: string, value: string) {
		return this.httpClient.client.delete(`${this.namespace}/:code/lists/:fieldCode/:value`, {
			urlParams: { code, fieldCode, value },
		});
	}

	/**
	 * Delete entity field
	 * @param code entity code
	 * @param fieldCode entity field code
	 */
	deleteEntityField(code: string, fieldCode: string) {
		return this.httpClient.client.delete(`${this.namespace}/:code/fields/:fieldCode`, {
			urlParams: { code, fieldCode },
		});
	}

	/**
	 * Update entity list value status
	 * @param code entity code
	 * @param fieldCode entity field code
	 * @param valueCode entity list value code
	 * @param active value status
	 */
	updateEntityListValueStatus(code: string, fieldCode: string, valueCode: string, active: boolean) {
		return this.httpClient.client.patch(
			`${this.namespace}/:code/lists/:fieldCode/:valueCode`,
			{ active },
			{
				urlParams: { code, fieldCode, valueCode },
			},
		);
	}

	/**
	 * Create funnel for entity
	 * @param code entity code
	 * @param data funnel data
	 * @returns entity funnel
	 * */
	createEntityFunnel(code: string, data: Partial<IFunnel>) {
		return this.httpClient.client.post<IFunnel>(`${this.namespace}/:code/funnel`, data, {
			urlParams: { code },
		});
	}

	/**
	 * Update funnel for entity
	 * @param code entity code
	 * @param funnelId funnel id
	 * @param data funnel data
	 * @returns entity funnel
	 * */
	updateEntityFunnel(code: string, funnelId: number, data: Partial<IFunnel>) {
		return this.httpClient.client.patch<IFunnel>(`${this.namespace}/:code/funnel/:funnelId`, data, {
			urlParams: { code, funnelId },
		});
	}

	/**
	 * Replicate funnel for entity
	 * @param code entity code
	 * @param funnelId funnel id
	 * @param name title for the funnel copy
	 * @returns full copy of the entity funnel
	 * */
	replicateEntityFunnel(code: string, funnelId: number, name?: string) {
		return this.httpClient.client.post<IFunnel>(
			`${this.namespace}/:code/funnel/:funnelId/replicate`,
			{ ...(!!name && { name }) },
			{
				urlParams: { code, funnelId },
			},
		);
	}

	/**
	 * Delete funnel for entity
	 * @param code entity code
	 * @param funnelId funnel id
	 * */
	deleteEntityFunnel(code: string, funnelId: number) {
		return this.httpClient.client.delete(`${this.namespace}/:code/funnel/:funnelId`, {
			urlParams: { code, funnelId },
		});
	}

	/**
	 * Create stage for entity
	 * @param code entity code
	 * @param data stage data
	 * @returns entity stage
	 * */
	createEntityStage(code: string, data: Partial<IStage>) {
		return this.httpClient.client.post<IStage>(`${this.namespace}/:code/kanban/stage`, data, {
			urlParams: { code },
		});
	}

	/**
	 * Update stage for entity
	 * @param code entity code
	 * @param stageId stage id
	 * @param data stage data
	 * @returns entity stage
	 * */
	updateEntityStage(code: string, stageId: number, data: Partial<IStage>) {
		return this.httpClient.client.patch<IStage>(`${this.namespace}/:code/kanban/stage/:stageId`, data, {
			urlParams: { code, stageId },
		});
	}

	/**
	 * Delete stage for entity
	 * @param code entity code
	 * @param stageId stage id
	 * */
	deleteEntityStage(code: string, stageId: number) {
		return this.httpClient.client.delete(`${this.namespace}/:code/kanban/stage/:stageId`, {
			urlParams: { code, stageId },
		});
	}

	/**
	 * Get entity stages
	 * @param code entity code
	 * @param funnelId funnel id
	 * @returns entity stages
	 * */
	getEntityStages(code: string, funnelId?: number) {
		return this.httpClient.client.get<IResponseWithMeta<IStage>>(`${this.namespace}/:code/kanban/stage`, {
			urlParams: { code, funnelId },
			params: { funnel_id: funnelId },
		});
	}

	/**
	 * Create reasons for entity
	 * @param funnelId funnel id
	 * @param data reasons data
	 * @returns entity reasons
	 * */
	createEntityReason(funnelId: number, data: Partial<IReasonsCreate>) {
		return this.httpClient.client.post<IReason>(`${this.reasonsNamespace}/:funnelId`, data, {
			urlParams: { funnelId },
		});
	}

	/**
	 * Update reasons for entity
	 * @param reasonId reason id
	 * @param data reasons data
	 * @returns entity reasons
	 * */
	updateEntityReason(reasonId: number, data: Partial<IReason>) {
		return this.httpClient.client.patch<IReason>(`${this.reasonsNamespace}/:reasonId`, data, {
			urlParams: { reasonId },
		});
	}

	/**
	 * Delete reasons for entity
	 * @param reasonId reason id
	 * */
	deleteEntityReason(reasonId: number) {
		return this.httpClient.client.delete(`${this.reasonsNamespace}/:reasonId`, {
			urlParams: { reasonId },
		});
	}

	/**
	 * Get leads reasons list
	 * @param leadsId id of leads entity
	 * @returns Array with leads reasons
	 */
	getEntityReasons(entityId: number) {
		return this.httpClient.client.get<IReason[]>(`${this.reasonsNamespace}/:entityId`, {
			urlParams: { entityId },
		});
	}

	/**
	 * Get entity items list
	 * @param code entity code
	 * @returns entity items list
	 * */
	getEntityItems(code: string) {
		return this.httpClient.client.get<IEntityData>(`${this.namespace}/:code`, {
			urlParams: { code },
			params: { list: 20 },
		});
	}

	/**
	 * Get entity item
	 * @param code entity code
	 * @param id entity item id
	 * @returns entity item
	 * */
	getEntityItem(code: string, id: number | string) {
		return this.httpClient.client.get<IEntityData>(`${this.namespace}/:code/:id`, {
			urlParams: { code, id },
		});
	}

	/**
	 * Get entity items list with filters
	 * @param code entity code
	 * @param params entity items list filter params
	 * @param signal AbortSignal for cancelling request
	 * @param relatedEntityId related entity id if fetching related to entity  items
	 * @param relatedEntityType related entity type if fetching related to entity  items
	 * @param isContactsOrCompaniesKanban is fetching contacts or companies kanban
	 * @returns Array crm entity items list
	 */
	getEntityItemsWithFilters(
		code: string,
		params: object,
		signal?: AbortSignal,
		relatedEntityId?: string,
		relatedEntityType?: string,
		isContactsOrCompaniesKanban = false,
	) {
		const getLink = () => {
			const isFetchingRelated = relatedEntityId && relatedEntityType;

			if (isFetchingRelated) {
				return `${this.namespace}/:relatedEntityType/:relatedEntityId/related/:code/`;
			}
			if (isContactsOrCompaniesKanban) {
				return `${this.namespace}/:code/board/`;
			}
			return `${this.namespace}/:code/`;
		};

		return this.httpClient.client.get<IResponseWithMeta<IEntityData>>(getLink(), {
			signal,
			params,
			urlParams: {
				relatedEntityType: relatedEntityType,
				relatedEntityId: relatedEntityId,
				code,
			},
		});
	}

	/**
	 * Create entity item
	 * @param code entity code
	 * @param data entity item data without id
	 * @returns entity item
	 * */
	createEntityItem(code: string, data: Partial<IEntityData>) {
		return this.httpClient.client.post<IEntityData>(`${this.namespace}/:code`, data, {
			urlParams: { code },
		});
	}

	/**
	 * Update entity item
	 * @param code entity code
	 * @param id entity item id
	 * @param data entity item data
	 * @returns entity item
	 */
	updateEntityItem(code: string, id: number, data: IEntityItemUpdatePayload) {
		return this.httpClient.client.patch<IEntityData>(`${this.namespace}/:code/:id`, data, {
			urlParams: { code, id },
		});
	}

	/**
	 * Move entity item to stage (optionally with fail/success reason) and update its fields in one PATCH request
	 * @param code entity code
	 * @param id entity item id
	 * @param stageId target stage id
	 * @param fields other fields to update in the same request (e.g. required fields of the stage)
	 * @param moveStage reason id / reason comment
	 * @returns entity item
	 */
	updateEntityItemWithMove(code: string, id: number, stageId: number, fields: Partial<IEntityData> = {}, moveStage?: IEntityMoveStage) {
		const reasonId = moveStage?.reason_id;
		const reasonComment = moveStage?.reason_comment?.trim();
		return this.updateEntityItem(code, id, {
			...fields,
			kanban_stage_id: stageId,
			...(!!reasonId && { kanban_reason_id: reasonId }),
			...(!!reasonComment && { kanban_reason_comment: reasonComment }),
		});
	}

	/**
	 * Delete entity item
	 * @param code entity code
	 * @param id entity item id
	 */
	deleteEntityItem(code: string, id: number) {
		return this.httpClient.client.delete(`${this.namespace}/:code/:id`, {
			urlParams: { code, id },
		});
	}

	/**
	 * Mass deleting entity items
	 * @param code entity code
	 * @param entityIds entity items ids to edit
	 * @param exceptIds entity items ids to exclude from editing
	 * @param all should edit all entity items
	 * @param params query params if editing all entity items
	 */
	massEntityItemsDeletion(code: string, { entityIds, exceptIds, all, params }: IMassActions) {
		const data = getMassActionsData({ entityIds, exceptIds, all });

		const suffix = typeof params === 'string' ? `/?${params}` : '';

		return this.httpClient.client.delete(`${this.namespace}/:code/mass_deletion${suffix}`, {
			data,
			urlParams: { code },
			params: typeof params === 'object' ? params : undefined,
		});
	}

	/**
	 * Mass deleting entity items related to the entity item
	 * @param code related entity code
	 * @param relatedEntityType entity code of the card the items are related to
	 * @param relatedEntityId entity item id of the card the items are related to
	 * @param entityIds entity items ids to delete
	 * @param exceptIds entity items ids to exclude from deleting
	 * @param all should delete all related entity items
	 * @param params query params if deleting all related entity items
	 */
	massRelatedEntityItemsDeletion(code: string, { relatedEntityType, relatedEntityId, entityIds, exceptIds, all, params }: IMassRelatedActions) {
		const data = getMassActionsData({ entityIds, exceptIds, all });

		const suffix = typeof params === 'string' ? `/?${params}` : '';

		return this.httpClient.client.delete(`${this.namespace}/:relatedEntityType/:relatedEntityId/related/:code/mass_deletion${suffix}`, {
			data,
			urlParams: { code, relatedEntityType, relatedEntityId },
			params: typeof params === 'object' ? params : undefined,
		});
	}

	/**
	 * Mass editing entity items
	 * @param code entity code
	 * @param entityIds entity items ids to edit
	 * @param exceptIds entity items ids to exclude from editing
	 * @param all should edit all entity items
	 * @param params query params if editing all entity items
	 * @param payload editing payload
	 * @param settings editing settings
	 */
	massEntityItemsEditing(code: string, { entityIds, exceptIds, all, params, payload, settings }: IMassActions) {
		const data = {
			...getMassActionsData({ entityIds, exceptIds, all }),
			payload,
			settings,
		};
		const suffix = typeof params === 'string' ? `/?${params}` : '';

		return this.httpClient.client.patch(`${this.namespace}/:code/mass_edit${suffix}`, data, {
			urlParams: { code },
			params: typeof params === 'object' ? params : undefined,
		});
	}

	/**
	 * Mass editing entity stage items
	 * @param code entity code
	 * @param entityIds entity items ids to edit
	 * @param exceptIds entity items ids to exclude from editing
	 * @param all should edit all entity items
	 * @param params query params if editing all entity items
	 * @param payload editing payload
	 * @param settings editing settings
	 */
	massEntityItemsStageEditing(code: string, { entityIds, exceptIds, all, params, payload, settings }: IMassActions) {
		const data = {
			all,
			entity_ids: entityIds,
			except_ids: exceptIds,
			payload,
			settings,
		};
		const suffix = typeof params === 'string' ? `/?${params}` : '';

		return this.httpClient.client.patch(`${this.namespace}/:code/mass_stage_change${suffix}`, data, {
			urlParams: { code },
			params: typeof params === 'object' ? params : undefined,
		});
	}

	/**
	 * Move entity item from stage to stage
	 * @param code entity code
	 * @param entityId entity item id
	 * @param stageId stage id
	 * @param reasonId reason id
	 * @returns entity item
	 * @deprecated use updateEntityItemWithMove (PATCH entity with kanban_stage_id, kanban_reason_id and kanban_reason_comment)
	 */
	moveEntityItemFromStageToStage(code: string, entityId: number, stageId: number, reasonId: number | null) {
		return this.httpClient.client.post(
			`${this.namespace}/:code/:entityId/move/stage/:stageId`,
			{ reason_id: reasonId },
			{
				urlParams: { entityId, stageId, code },
			},
		);
	}

	/**
	 * Create entity item from kanban
	 * @param code entity code
	 * @param data entity item data without id
	 * @returns entity item
	 * */
	createEntityItemFromKanban(code: string, data: Partial<IEntityData>) {
		return this.httpClient.client.post<IEntityData>(`${this.namespace}/:code`, data, {
			urlParams: { code },
		});
	}

	/**
	 * Get entity items list with filters by stage id
	 * @param code entity code
	 * @param params entity items list filter params
	 * @param stageId stage id
	 * @returns Array crm entity items list
	 */
	getEntityItemsByStage(code: string, params: object, stageId: string) {
		return this.httpClient.client.get(`${this.namespace}/:code/kanban/stage/:stageId`, {
			params,
			urlParams: { code, stageId },
		});
	}

	/**
	 * Get kanban board in a single batch request: first page of cards for the passed stages + per-stage amount.
	 * Replaces the N per-stage card requests (+ N amount requests) on the first board render.
	 * Pagination (pages 2+) and single-column amount recalculation stay on the per-stage endpoints.
	 * @param code entity code
	 * @param params batch board params (stage_ids[], table_fields[], kanban_fields[], filters, per-stage sort_by, with_amount, amount_currency, list)
	 * @param signal AbortSignal for cancelling request
	 * @returns dictionary of stages keyed by stage id, each with { data, meta, amount }
	 */
	getKanbanBoard(code: string, params: object, signal?: AbortSignal) {
		return this.httpClient.client.get<IKanbanBoardResponse>(`${this.kanbanNamespace}/:code/board`, {
			signal,
			params,
			urlParams: { code },
		});
	}

	/**
	 * Get entity card in a single batch request: the entity itself + first page of every timeline source.
	 * Replaces the entity request and the per-source timeline requests on the first card render.
	 * Pagination (pages 2+) stays on the per-source endpoints.
	 * @param code entity code
	 * @param id entity item id
	 * @param signal AbortSignal for cancelling request
	 * @returns entity and dictionary of timeline sources keyed by activity type, each with { data, meta } or { data, links }
	 */
	getEntityCard(code: string, id: number | string, signal?: AbortSignal) {
		return this.httpClient.client.get<IEntityCardResponse>(`${this.cardNamespace}/:code/:id`, {
			signal,
			urlParams: { code, id },
		});
	}

	/**
	 * Create or update dependencies lists
	 * @param code entity code
	 * @param params dependencies list params
	 * @returns dependencies list item
	 */
	createOrUpdateDependencies(params: Partial<IDependenciesList>, code: string) {
		return this.httpClient.client.post<IDependenciesList>(`${this.namespace}/:code/lists/dependencies`, params, {
			urlParams: { code },
		});
	}

	/**
	 * Get all dependencies lists by entity
	 * @param code entity code
	 * @returns dependencies lists item
	 */
	getDependenciesLists(code: string) {
		return this.httpClient.client.get<IDependenciesList[]>(`${this.namespace}/:code/lists/dependencies`, {
			urlParams: { code },
		});
	}

	/**
	 * Delete dependencies lists by id
	 * @param code entity code
	 * @param id dependencies list id
	 */
	deleteDependenciesLists(code: string, id: number) {
		return this.httpClient.client.delete<IDependenciesList[]>(`${this.namespace}/:code/lists/dependencies/:id`, {
			urlParams: { code, id },
		});
	}

	/**
	 * Get entities currencies amount
	 * @param params entities currencies amount params
	 * @param code entity code
	 * @param id stage id
	 * @returns entities currencies amount
	 */
	getEntitiesCurrenciesAmount(params: IFilterCurrenciesAmount, code: string, id: number) {
		return this.httpClient.client.get<IEntityAmount>(`${this.namespace}/:code/kanban/stage/:id/amount`, {
			urlParams: { code, id },
			params,
		});
	}

	/**
	 * Transfer entities
	 * @returns transfer entities quantity
	 */
	transferEntities(body: Partial<ITransferEntitiesData>) {
		return this.httpClient.client.post<ITransferEntitiesData>(`${this.namespaceTransferEntities}/user`, body);
	}

	/**
	 * Transfer entities quantity
	 * @returns transfer entities quantity
	 */
	getTransferEntitiesQuantity(body: Partial<ITransferEntitiesData>) {
		return this.httpClient.client.post<ITransferEntitiesData>(`${this.namespaceTransferEntities}/quantity`, body);
	}

	/**
	 * Transfer entities progress
	 * @returns transfer entities progress
	 */
	getTransferEntitiesProgress() {
		return this.httpClient.client.get<ITransferOfCasesProgress>(`${this.namespaceTransferEntities}/progress`);
	}

	/**
	 * Stop transfer entities
	 */
	stopTransferEntities() {
		return this.httpClient.client.get(`${this.namespaceTransferEntities}/stop`);
	}

	/**
	 * Get deleted(trash) entities
	 * @param params entity list filter params
	 * @param code entity code
	 * @param signal AbortSignal for cancelling request
	 * @returns entity list
	 */
	getTrashEntities(params: string | object, code: string, signal?: AbortSignal) {
		const suffix = typeof params === 'string' ? `/?${params}` : '';
		return this.httpClient.client.get<IEntity>(`${this.namespace}/:code/trash${suffix}`, {
			signal,
			params: typeof params === 'object' ? params : undefined,
			urlParams: { code },
		});
	}

	/**
	 * Get deleted(trash) entity
	 * @param id item id
	 * @param code entity code
	 * @returns entity item
	 */
	getTrashEntity(id: number, code: string) {
		return this.httpClient.client.get<IEntityData>(`${this.namespace}/:code/trash`, {
			urlParams: {
				id,
				code,
			},
		});
	}

	/**
	 * Restore entities
	 * @param itemIds restore items by ids
	 * @param all all items restore
	 * @param exceptIds items that don't need to be restored
	 * @param filterParams filters
	 * @param code entity code
	 */
	restoreTrashEntities({
		itemIds,
		all,
		exceptIds,
		code,
		filterParams,
	}: {
		itemIds: number[];
		all: boolean;
		exceptIds: number[];
		code: string;
		filterParams?: object;
	}) {
		return this.httpClient.client.patch(
			`${this.namespace}/:code/trash/restore`,
			{
				id: itemIds,
				all,
				except_ids: exceptIds,
			},
			{
				params: {
					...(filterParams || {}),
				},
				urlParams: {
					code,
				},
			},
		);
	}

	/**
	 * Remove from basket entities
	 * @param itemIds delete items by ids
	 * @param all all items delete
	 * @param exceptIds items that don't need to be delete
	 * @param filterParams filters
	 * @param code entity code
	 */
	deleteTrashEntities({
		itemIds,
		all,
		exceptIds,
		code,
		filterParams,
	}: {
		itemIds: number[];
		all: boolean;
		exceptIds: number[];
		code: string;
		filterParams?: object;
	}) {
		return this.httpClient.client.delete(`${this.namespace}/:code/trash/`, {
			data: {
				id: itemIds,
				all,
				except_ids: exceptIds,
			},
			params: {
				...(filterParams || {}),
			},
			urlParams: {
				code,
			},
		});
	}
	/**
	 * Upload avatar
	 * @returns entity item
	 */
	uploadAvatar(body: { file: null | File; code: string; id: number }) {
		const { file, code, id } = body;
		const formData = new FormData();
		formData.append('crm_avatar', file ? file : '');
		return this.httpClient.client.post<IEntityData>(`${this.namespace}/:code/:id/upload_avatar/`, formData, {
			urlParams: { code, id },
		});
	}

	/**
	 * replicate entity item
	 * @returns entity item
	 */
	replicateEntityItem(body: { code: string; id: number; item?: Partial<IEntityMainData> }) {
		const { code, id, item } = body ?? { item: null };
		return this.httpClient.client.post<IEntityData>(`${this.namespace}/:code/:id/replicate`, item, {
			urlParams: { code, id },
		});
	}
}
