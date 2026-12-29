import { IFile } from './files';
import { INotify } from './notify';
import { IMeta } from './response';

export type EntityType = 'post' | 'task' | 'comment' | 'lead' | 'deal' | 'company' | 'contact' | 'localField';
export type CommentSortType = 'asc' | 'desc';

export interface ICommentReader {
	userId: number;
	// Unix seconds of the first read, null when the time is unknown
	readAt: number | null;
}

export interface IComment {
	id: number;
	entityType: EntityType;
	entityId: number;
	authorId: string;
	message: string;
	date: number;
	pinned: number;
	commentId: number;
	nextId: number;
	prevId: number;
	read: boolean;
	// Ids of the users who read the comment; absent for pinned comments and search results
	readBy?: number[];
	readers?: ICommentReader[];
	subComments?: {
		data: IComment[];
		meta: IMeta;
		prevMeta?: IMeta;
		nextMeta?: IMeta;
	};
	files?: IFile[];
	mentioned?: INotify[];
	notify: INotify[];
	reactions?: {
		reaction: number;
		amount: number;
		entityId: number;
	}[];
}

export interface ICommentParams {
	entityType: EntityType;
	entityId: number;
	page?: number;
	list?: number;
	q?: string;
	childList?: number;
	childPage?: number;
	pinned?: number;
	nextId?: number;
	lastId?: number;
	id?: number;
	sortBy?: {
		id: CommentSortType;
	};
}
