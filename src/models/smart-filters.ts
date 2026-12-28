/* eslint-disable @typescript-eslint/no-explicit-any */
import { CrossFilterFunction } from './crm-cross-filters';
import { FieldTypes } from './field';

export type FilterCondition = 'and' | 'or';
export type FilterTemplate = 'base';
export type FilterOperator =
	| 'eq'
	| 'not_eq'
	| 'like'
	| 'not_like'
	| 'gte-lte'
	| 'gt-lt'
	| 'gte-lt'
	| 'gt-lte'
	| 'gte'
	| 'lte'
	| 'gt'
	| 'lt'
	| 'is'
	| 'in'
	| 'startswith'
	| 'endswith'
	| 'exists'
	| 'part'
	| 'empty'
	| 'not_empty';
export type FilterOperatorLabel =
	| 'equalOperator'
	| 'notEqualOperator'
	| 'containsOperator'
	| 'notContainsOperator'
	| 'startsWithOperator'
	| 'endsWithOperator'
	| 'greatThanOperator'
	| 'lessThanOperator'
	| 'greatThenEqualOperator'
	| 'lessThanEqualOperator'
	| 'rangeOperator'
	| 'beforeOperator'
	| 'afterOperator'
	| 'fillOperator'
	| 'notFillOperator'
	| 'containsAnyOperator'
	| 'notContainsAnyOperator';

export interface ISmartFiltersItem {
	id?: string;
	field: string;
	operator: FilterOperator;
	operatorLabel?: FilterOperatorLabel;
	currencies?: string[];
	values: any;
	condition?: FilterCondition;
	related?: {
		entity: string;
		field: string;
		// kept for a cross filter: the request is built without the fields of the linked entity
		type?: FieldTypes;
		multiple?: boolean;
		// code of the field linking the two entities
		link?: string;
		aggregate?: CrossFilterFunction;
	};
}

export interface ISmartFilters {
	id?: string;
	condition?: FilterCondition;
	template?: FilterTemplate;
	filters?: ISmartFiltersItem[];
	groups?: ISmartFilters[];
}
