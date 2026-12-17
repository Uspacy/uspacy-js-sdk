import { IFilter } from './crm-filters';
import { IDependenciesList } from './dependencies-list';
import { ISmartFilters } from './smart-filters';

export type FieldTypes =
	| 'string'
	| 'textarea'
	| 'integer'
	| 'list'
	| 'datetime'
	| 'money'
	| 'label'
	| 'phone'
	| 'email'
	| 'social'
	| 'link'
	| 'boolean'
	| 'user_id'
	| 'photo'
	| 'file'
	| 'document'
	| 'address'
	| 'legal_details'
	| 'entity_reference'
	| 'utm'
	| 'customLink'
	| 'dateCheap'
	| 'stage'
	| 'status'
	| 'float'
	| 'reason'
	// entity ref task type for analytic
	| 'entity_reference_tasks'
	| 'productTitle'
	| 'productPrice'
	| 'productRemind'
	| 'productArticle'
	| 'productType'
	| 'productCategory'
	| 'productAvailability'
	| 'productComment'
	| 'productLink'
	| 'productGallery'
	| 'productUnit'
	| 'productTax'
	| 'productRemainder'
	| 'productActivity'
	// call field types
	| 'call_type'
	| 'call_status'
	| 'call_date'
	| 'call_record'
	| 'call_entity_reference'
	| 'call_phone'
	| 'call_duration'
	| 'deals_filter'
	| 'tasks_filter'
	| 'id_column'
	| 'requisite'
	| 'external_channels'
	| 'priority'
	// forms types
	| 'formTextData'
	| 'widgetTextData';

export type FieldAccessLevel = 'view' | 'edit' | 'full';

export type FieldAccessAction = 'view' | 'edit' | 'delete';

export interface IFieldAccessFunnel {
	stage_id: number[];
	level: FieldAccessLevel[];
}

export interface IFieldAccess {
	enabled: boolean;
	level?: FieldAccessLevel[];
	funnels?: IFieldAccessFunnel[];
}

export interface IFieldPermissionAction {
	all: boolean;
	roles: number[];
	users: number[];
}

export interface IFieldPermissions {
	view: IFieldPermissionAction;
	edit: IFieldPermissionAction;
}

export interface IUserFieldAccess {
	view: boolean;
	edit: boolean;
}

export type FieldDisplay = 'always' | 'not_visible' | 'conditionals';

export interface IRelativeDateValues {
	time_label: string[];
	from?: number;
	to?: number;
}

export interface IFieldCondition {
	params: ISmartFilters;
}

export interface IFieldVisibility extends Partial<IFieldCondition> {
	display: FieldDisplay;
}

export interface IFieldSettings {
	visible_if?: IFieldVisibility | null;
	required_if?: IFieldCondition | null;
}

export interface IField {
	name: string;
	code: string;
	required: boolean;
	editable: boolean;
	show: boolean;
	hidden: boolean;
	multiple: boolean;
	type: FieldTypes;
	field_section_id?: number;
	sort?: string | number;
	default_value?: string;
	values?: IFieldValue[];
	sync_fields?: ISyncField[];
	system_field: boolean;
	entity_reference_id?: number;
	base_field?: boolean;
	tooltip?: string;
	display_in_tabs?: boolean;
	showOnlyFilled?: boolean;
	required_for?: {
		id: number;
		type: 'funnel' | 'stage';
	}[];
	dependency?: Omit<IDependenciesList, 'name' | 'child_field_code' | 'active'>;
	permissions?: IFieldPermissions | null;
	access?: IFieldAccess | IUserFieldAccess;
	filters?: IFilter;
	settings?: IFieldSettings | null;
}
export interface IFieldCreate {
	name: string;
	code: string;
	required: boolean;
	editable: boolean;
	show: boolean;
	hidden: boolean;
	multiple: boolean;
	type: FieldTypes;
	field_section_id: number;
	sort?: number;
	default_value?: string;
	values?: IFieldValue[];
	sync_fields?: ISyncField[];
	entity_reference_id?: number;
	access?: IFieldAccess;
}

export interface ISyncField {
	entity_code: string;
	field_code: string;
}

export interface IFieldValue {
	title: string;
	value: string;
	color: string;
	sort: number;
	selected: boolean;
	active?: boolean;
}
export interface IFields {
	data: IField[];
}

export interface IFieldForSetting extends IField {
	system_field: boolean;
}
