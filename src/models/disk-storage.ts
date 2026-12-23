/** The shapes of the quota, the trash and the storage dashboard: §12 and §13 of docs/backend-final.md in disk-frontend. */

import { DiskSection, IAccessSummary, IBreadcrumb, IEntityRef, IFile, IFolder, IMassResult, IObjectLocation, IPeriods, IRowRef } from './disk';

/** The page window of the trash and the storage listings: all four fields are always there. */
export interface IPageMeta {
	page: number;
	list: number;
	total: number;
	last_page: number;
}

// ------------------------------------------------------------------ trash

/** One page of the trash: what was deleted itself, without the contents of a deleted folder (§12). */
export interface ITrashListing {
	folders: ITrashedFolder[];
	files: ITrashedFile[];
	/** The rows in display order: the newest deletion first, folders and files together. */
	sequence?: IRowRef[];
	meta: IPageMeta;
	/** How long the trash keeps a row before destroying it — the notice over the table. */
	retention_days?: number;
	/** Inside a trashed folder: that folder, and the trashed ones above it. See `DiskService.trashFolder`. */
	folder?: ITrashedFolder | null;
	breadcrumbs?: IBreadcrumb[];
}

/** The thing a trashed object hung off — the «СУТНІСТЬ» chip. The same reference a file carries in a listing. */
export type ITrashEntity = IEntityRef;

/** What the trash adds to a row (§12). Optional, so a row without it still renders. */
export interface ITrashMark {
	/** When the object was deleted. The «ДАТА ВИДАЛЕННЯ» column. */
	deleted_at?: number | null;
	entity?: ITrashEntity | null;
}

export type ITrashedFolder = IFolder & ITrashMark;

export type ITrashedFile = IFile & ITrashMark;

/** The page, the search and the filters, as in every listing (§4, §12). An unknown parameter is a 422. */
export interface ITrashParams {
	page?: number;
	list?: number;
	q?: string;
	type?: string;
	owner_id?: string;
	access?: string;
	updated_at_period?: IPeriods;
	created_at_period?: IPeriods;
}

/**
 * Where a restored object is now. `relocated`: its old folder is gone, so it came back to the top of its drive.
 * A null `folder_id` alone does not mean that: the object may have been at the top before.
 */
export interface IRestoreOutcome {
	type?: 'folder' | 'file';
	id?: number;
	folder_id: number | null;
	/** The drive the object is in now. */
	section?: DiskSection | null;
	/** Where it is now, for the notice's «Перейти» (§3.1). Unlike a folder id, it can name a group's root or a module drive. */
	place?: IObjectLocation | null;
	relocated: boolean;
}

/** Restoring a selection from the trash: the mass result, and where each object came back to. */
export interface IMassRestoreResult extends IMassResult {
	restored: (IRestoreOutcome & { type: 'folder' | 'file'; id: number })[];
}

/** The emptying of the trash, run by the server. `skipped`: what this caller sees but may not destroy; it stays. */
export interface ITrashSweep {
	status: 'running' | 'done';
	total: number;
	purged: number;
	skipped: number;
}

// ------------------------------------------------------------------ stats

/**
 * What a consumption figure is about. `key` goes back to the server unchanged: never build or split it, an entity type
 * may hold a colon. `kind` is `section`, `module` or `trash`; a string, so a new kind still renders.
 */
export interface IUsageScope {
	key: string;
	kind: string;
	value: string;
}

/**
 * Where the space stands against its limit. `exhausted` and `not_initialised` both refuse uploads: there is no room left,
 * or billing has not sent the limit yet.
 */
export type QuotaLevel = 'not_initialised' | 'ok' | 'warning' | 'exhausted';

/** The ways out the server names, in the quota and in a refused upload's 413. */
export const QUOTA_CTA = {
	purchaseStorage: 'purchase_storage',
	freeUpSpace: 'free_up_space',
} as const;

/** The space's figures and level, for every member (§13.3). */
export interface IQuota {
	level: QuotaLevel;
	used_bytes: number;
	/** Null when the space has no limit set. */
	quota_bytes: number | null;
	ctas: string[];
}

/** «Вільно 37,4 ГБ»: what the limit leaves, never below nothing; null with no limit. */
export const availableBytes = (quota: Pick<IQuota, 'used_bytes' | 'quota_bytes'>): number | null =>
	quota.quota_bytes === null ? null : Math.max(quota.quota_bytes - quota.used_bytes, 0);

/** The bar, 0..1 and past 1 when over the limit; null with no limit to measure against. */
export const usedFraction = (quota: Pick<IQuota, 'used_bytes' | 'quota_bytes'>): number | null =>
	quota.quota_bytes === null || quota.quota_bytes <= 0 ? null : quota.used_bytes / quota.quota_bytes;

// ---------------------------------------------------------------- storage tab

/** One kind of content inside a place: `video`, `documents`, `photo`, `other`, or a newer one under its `label`. */
export interface IStorageTypeUsage {
	type: string;
	label: string;
	used_bytes: number;
}

/**
 * One place's share: a drive, a module or the trash. Every byte is in exactly one segment, so segments add up to
 * `IStorageUsage.used_bytes`, and `types` to the segment.
 */
export interface IStorageUsageSegment {
	scope: IUsageScope;
	label: string;
	label_resolved: boolean;
	used_bytes: number;
	types: IStorageTypeUsage[];
}

/** `GET /disk/stats/usage` — the Storage tab's headline, bar and legend. */
export interface IStorageUsage {
	used_bytes: number;
	/** Null while the space has no quota: the bar then has no remainder to draw. */
	quota_bytes: number | null;
	segments: IStorageUsageSegment[];
}

/** Where an item of the storage-wide listing lives: the segment it is counted in. */
export interface IStorageLocation {
	scope: IUsageScope;
	label: string;
	label_resolved: boolean;
}

export type { IAccessSummary };

interface IStorageItemFields {
	location: IStorageLocation;
}

export type IStorageFolder = IFolder & IStorageItemFields;

export type IStorageFile = IFile & IStorageItemFields;

/** `GET /disk/stats/items` — folders and files across every drive, or inside one segment. */
export interface IStorageItems {
	/** The segment the listing was narrowed to, with its name; null for the whole space. */
	segment: Pick<IStorageUsageSegment, 'scope' | 'label' | 'label_resolved'> | null;
	folders: IStorageFolder[];
	files: IStorageFile[];
	/** The page's rows in display order. */
	sequence?: IRowRef[];
	meta: IPageMeta;
}

/** `scope` is a segment's key, sent back unchanged; the rest is as in every listing. */
export interface IStorageItemsParams {
	scope?: string;
	page?: number;
	list?: number;
	sort?: string;
	order?: 'asc' | 'desc';
	q?: string;
	[filter: string]: string | number | IPeriods | undefined;
}
