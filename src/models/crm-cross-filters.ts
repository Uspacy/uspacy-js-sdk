import { FilterOperator, ISmartFilters } from './smart-filters';

export type CrossFilterFunction = 'count' | 'sum' | 'avg';

/** Field of the `entity_reference` type linking the two entities; it may belong to either of them */
export interface ICrossFilterLinkField {
	field: string;
	field_name: string;
}

export interface ICrossFilterAggregateField {
	field: string;
	field_name: string;
	type: 'integer' | 'float' | 'money';
	functions: CrossFilterFunction[];
}

/** Linked entity the list can be filtered by; only what the user may view is returned */
export interface ICrossFilterOption {
	entity: string;
	fields: ICrossFilterLinkField[];
	aggregates: {
		// of the linked records themselves, e.g. their number
		functions: CrossFilterFunction[];
		// numeric fields of the linked entity
		fields: ICrossFilterAggregateField[];
	};
}

/** Condition on a value counted over the linked records that match `filters` of the cross filter */
export interface ICrossFilterAggregate {
	function: CrossFilterFunction;
	// code of the numeric field, required for `sum` and `avg`
	field?: string;
	// only for a money field; without it the amounts in all the currencies are added up as is
	currency?: string;
	operator: FilterOperator;
	// `from` and `to` are for the range operators
	values: Array<string | number> | { from: string | number; to: string | number };
}

/** Row of `filters` of a group, sent next to the usual ones: a condition on the linked records */
export interface ICrossFilter {
	type: 'cross';
	entity: string;
	// code of the link field
	field: string;
	// conditions by the fields of the linked entity, cross filters are not allowed inside
	filters?: ISmartFilters;
	// without it at least one matching linked record is required
	aggregate?: ICrossFilterAggregate;
}
