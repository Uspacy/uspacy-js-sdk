export interface IResponseLinks {
	first?: string | null;
	last?: string | null;
	prev?: string | null;
	next?: string | null;
}

export interface IResponseWithMeta<D> {
	data: D[];
	meta: IMeta;
	links?: IResponseLinks;
	aborted?: boolean;
}

export interface IMeta {
	total: number;
	page: number;
	list: number;
	lastPage?: number;
	perPage?: number;
	current_page?: number;
	currentPage?: number;
	from?: number;
	last_page?: number;
	per_page?: number;
	to?: number;
	numberOfUnread?: number;
	parentTotal?: number;
	unfiltered_total?: number;
}

export interface IResponseWithMessage {
	status: boolean;
	message: string;
}
