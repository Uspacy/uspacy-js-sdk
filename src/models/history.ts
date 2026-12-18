import { IMeta } from './response';

export interface IChangedValue {
	value: string;
	display_value: string;
}

export interface IChangesItem {
	field_id: string;
	action: string;
	from: IChangedValue;
	to: IChangedValue;
	// TODO(10225 backend): confirm the label and the type of a changed field in the general action history
	field_name?: string;
	field_type?: string;
}

export type Action = 'create' | 'update' | 'delete' | 'view';

export interface IHistoryViewRequest {
	service: string;
	entityTableName: string;
	id: string | number;
}

export interface IHistoryRequest {
	service: string;
	entityTableName: string;
	id: string;
	page?: string;
	list?: string;
	action?: Action;
}

export interface IHistoryResponse {
	data: IHistoryChange[];
	meta: IMeta;
}

export interface IHistoryChange {
	changed_by: string;
	changed_at: string;
	items: IChangesItem[];
	id?: number;
	contributor?: string;
	contributor_id?: string;
}

// TODO(10225 backend): the general action history contract is proposed by the frontend; align it with the backend
export type ActionHistoryType = 'create' | 'update' | 'delete' | 'view' | 'file_add' | 'login' | 'logout';

export type ActionHistoryContributorType = 'user' | 'automation' | 'integration';

export interface IActionHistoryItem {
	id: string;
	action: ActionHistoryType;
	changed_at: number;
	changed_by: string;
	contributor?: string;
	contributor_id?: string;
	contributor_type?: ActionHistoryContributorType;
	service?: string;
	entity_table_name?: string;
	entity_id?: string;
	entity_title?: string;
	entity_deleted?: boolean;
	responsible_id?: string;
	items: IChangesItem[];
}

export interface IActionHistoryRequest {
	page?: number;
	list?: number;
	q?: string;
	actions?: ActionHistoryType[];
	/** [from, to] in unix seconds */
	date?: [number, number];
	contributor_types?: ActionHistoryContributorType[];
	users_ids?: string[];
	/** entity table names, e.g. leads, deals, contacts, companies, tasks, universal */
	entities?: string[];
}
