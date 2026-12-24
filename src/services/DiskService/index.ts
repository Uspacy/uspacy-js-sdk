import axios from 'axios';
import { injectable } from 'tsyringe';

import { HttpClient } from '../../core/HttpClient';
import {
	DiskSection,
	DiskSortKey,
	Disposition,
	FolderDestination,
	FolderOrder,
	IAccessSettings,
	IAccessState,
	IAccessUpdate,
	IArchiveJob,
	IDiskListing,
	IEntityRootListing,
	IExternalLink,
	IExternalLinkPayload,
	IFile,
	IFolder,
	IFolderLocation,
	IFolderTreeEntry,
	IMassMoveDestination,
	IMassMoveResult,
	IMassResult,
	IModuleListing,
	IPeriods,
	ISelection,
	ISharedFile,
	IUndoable,
	IUpload,
	IUploadPartResult,
	IUploadStart,
	MODULES_SECTION,
	ShareableId,
	ShareableType,
	SortOrder,
	UploadDestination,
} from '../../models/disk';
import {
	IMassRestoreResult,
	IQuota,
	IStorageItems,
	IStorageItemsParams,
	IStorageUsage,
	ITrashListing,
	ITrashParams,
	ITrashSweep,
} from '../../models/disk-storage';

/** A page and an order. The server clamps `list` to 200. */
export interface IPageParams {
	page?: number;
	list?: number;
	sort?: DiskSortKey;
	order?: SortOrder;
	/** «Папки» in the sort menu; `first` is the server's default. */
	folders?: FolderOrder;
}

/** The page and the filters; a date filter is a list of `[from, to]` pairs. */
export type IListingParams = IPageParams & { [filter: string]: string | number | IPeriods | undefined };

/** A name and exactly one destination, flat on the wire: `{ name, parent_id }` or `{ name, section }`. */
export type ICreateFolder = { name: string } & FolderDestination;

/**
 * Where an object's access lives: by id in the path, or by type and id in the query for a module's entity,
 * whose type is a customer's own name.
 */
const accessRoute = (type: ShareableType, id: ShareableId): { path: string; params?: Record<string, string> } =>
	typeof id === 'object'
		? { path: `/disk/${MODULES_SECTION}/entity`, params: { entity_type: id.entity_type, entity_id: id.entity_id } }
		: { path: `/disk/${type}/${id}` };

/**
 * A client of its own for the parts of an upload: they go to the storage, and the API's token must not go with them.
 * `axios.create()` still takes the global defaults, so an Authorization a host put there is taken off every part.
 */
const partClient = axios.create({ withCredentials: false });

partClient.interceptors.request.use((config) => {
	config.headers?.delete?.('Authorization');

	return config;
});

/**
 * The Disk's API (files-backend). Keys travel in snake_case, both ways; only an upload answers in camelCase.
 * The contract is docs/backend-final.md in disk-frontend; § below are its sections.
 */
@injectable()
export class DiskService {
	private readonly namespace = '/files/v1';

	constructor(private readonly httpClient: HttpClient) {}

	// ---------------------------------------------------------------- listing

	/** A section's top; with `q` or a filter — a search through the whole section (§2.2). */
	listSection(section: DiskSection, params: IListingParams = {}) {
		return this.httpClient.client.get<IDiskListing>(`${this.namespace}/disk/${encodeURIComponent(section)}`, { params });
	}

	/** A folder; with `q` or a filter — a search through it and its subfolders (§2.2). */
	listFolder(section: DiskSection, folderId: number, params: IListingParams = {}) {
		return this.httpClient.client.get<IDiskListing>(`${this.namespace}/disk/${encodeURIComponent(section)}/folders/${folderId}`, { params });
	}

	// ---------------------------------------------------------------- modules

	/** Every module drive the space has, with the drives a grouping one holds as `children`. */
	moduleDrives(params: IPageParams = {}) {
		return this.httpClient.client.get<IModuleListing>(`${this.namespace}/disk/${MODULES_SECTION}/drives`, { params });
	}

	/** The things in one module drive, as folders. The type goes in the query: it is a customer's own name. */
	moduleEntities(entityType: string, params: IPageParams = {}) {
		return this.httpClient.client.get<IModuleListing>(`${this.namespace}/disk/${MODULES_SECTION}/entities`, {
			params: { ...params, entity_type: entityType },
		});
	}

	/** One entity's files — or, with `source`, the files of one of its sources (a group's posts or tasks). */
	moduleEntityFiles(entityType: string, entityId: string, params: IListingParams = {}, source?: string) {
		return this.httpClient.client.get<IDiskListing>(`${this.namespace}/disk/${MODULES_SECTION}`, {
			params: { ...params, entity_type: entityType, entity_id: entityId, ...(source !== undefined && { source }) },
		});
	}

	/** Where an entity's files come from, as folders: a group's «Стрічка новин» and «Завдання». */
	moduleEntitySources(entityType: string, entityId: string, params: IListingParams = {}) {
		return this.httpClient.client.get<IEntityRootListing>(`${this.namespace}/disk/${MODULES_SECTION}/sources`, {
			params: { ...params, entity_type: entityType, entity_id: entityId },
		});
	}

	/** «Відображати: Усі файли» — a drive's files in one flat list, a grouping drive's with its children's. */
	moduleDriveFiles(entityType: string, params: IListingParams = {}) {
		return this.httpClient.client.get<IDiskListing>(`${this.namespace}/disk/${MODULES_SECTION}`, {
			params: { ...params, entity_type: entityType },
		});
	}

	// ---------------------------------------------------------------- folders

	createFolder(name: string, destination: FolderDestination) {
		const body: ICreateFolder = { name, ...destination };

		return this.httpClient.client.post<IFolder>(`${this.namespace}/folders`, body);
	}

	/** A dropped folder's whole tree in one transaction. Parents come first in `paths`; same names are allowed (§6.3). */
	createFolderTree(destination: FolderDestination, paths: string[]) {
		return this.httpClient.client.post<{ folders: IFolderTreeEntry[] }>(`${this.namespace}/folders/tree`, { ...destination, paths });
	}

	renameFolder(folderId: number, name: string) {
		return this.httpClient.client.patch<IFolder>(`${this.namespace}/folders/${folderId}`, { name });
	}

	/**
	 * A namesake at the destination is no obstacle. `new_folder` makes the folder and moves this one into it
	 * in one transaction; the undo takes both back (§6.1).
	 */
	moveFolder(folderId: number, destination: IMassMoveDestination) {
		return this.httpClient.client.post<{ folder: IFolder } & IUndoable>(`${this.namespace}/folders/${folderId}/move`, destination);
	}

	/** With its subtree, beside the original or in the copier's «Мій диск» — the server picks (§6.5). */
	copyFolder(folderId: number) {
		return this.httpClient.client.post<IFolder>(`${this.namespace}/folders/${folderId}/copy`);
	}

	/** Into the trash, with the subtree. */
	// TODO: not in release 1 — the trash is reached through `massDelete`.
	deleteFolder(folderId: number) {
		return this.httpClient.client.delete<IUndoable>(`${this.namespace}/folders/${folderId}`);
	}

	/** Past the trash, with the subtree; answers 204 and has no undo (§7.2). */
	deleteFolderPermanently(folderId: number) {
		return this.httpClient.client.delete<void>(`${this.namespace}/folders/${folderId}/permanent`);
	}

	// ------------------------------------------------------------------ files

	/** Which section a folder is in for this viewer. A link to a folder carries no section, so the page asks first. */
	locateFolder(folderId: number) {
		return this.httpClient.client.get<IFolderLocation>(`${this.namespace}/disk/folders/${folderId}/locate`);
	}

	getFile(fileId: number) {
		return this.httpClient.client.get<IFile>(`${this.namespace}/disk/files/${fileId}`);
	}

	/**
	 * One file per request: the queue shows progress and cancels each on its own, and quota is reserved per file.
	 * An aborted `signal` stores nothing and releases the reservation. `onProgress` reports 0..100.
	 */
	uploadFile(file: File, destination: UploadDestination, onProgress?: (percent: number) => void, signal?: AbortSignal) {
		const form = new FormData();
		form.append('files[]', file);

		Object.entries(destination).forEach(([key, value]) => form.append(key, String(value)));

		return this.httpClient.client.post<ISharedFile[]>(`${this.namespace}/files`, form, {
			signal,
			onUploadProgress: (event) => {
				// `total` is absent when the length is not known; leave the bar
				// where it is rather than animate it backwards to zero.
				if (onProgress && event.total) {
					onProgress(Math.round((event.loaded * 100) / event.total));
				}
			},
		});
	}

	// ------------------------------------------------------- uploads in parts

	/**
	 * Starts an upload in parts (§6.4.1): the place, the size and the quota are checked before a byte is sent, and the
	 * space is reserved. The same `client_upload_key` finds the same upload (200) instead of starting another (201).
	 */
	startUpload(start: IUploadStart) {
		return this.httpClient.client.post<{ data: IUpload }>(`${this.namespace}/disk/uploads`, start);
	}

	/** The uploads still going, for «Незавершені завантаження» after a reload; without their sessions. */
	listUploads() {
		return this.httpClient.client.get<{ data: IUpload[] }>(`${this.namespace}/disk/uploads`);
	}

	/** How far an upload has got (`persisted_bytes`); `renew` opens a new session when the storage lost the old one. */
	getUpload(uploadId: string, renew = false) {
		return this.httpClient.client.get<{ data: IUpload }>(`${this.namespace}/disk/uploads/${encodeURIComponent(uploadId)}`, {
			params: renew ? { renew: 1 } : undefined,
		});
	}

	/** Records the file once the storage holds all of it; sent again, answers with the same file. */
	finalizeUpload(uploadId: string) {
		return this.httpClient.client.post<{ data: IFile }>(`${this.namespace}/disk/uploads/${encodeURIComponent(uploadId)}/finalize`);
	}

	/** Cancels an upload and gives its space back; an upload already over is left as it is. */
	cancelUpload(uploadId: string) {
		return this.httpClient.client.delete<void>(`${this.namespace}/disk/uploads/${encodeURIComponent(uploadId)}`);
	}

	/**
	 * Sends one part of an upload straight to its storage session — not through the API: no token, no base URL, the
	 * session address is the credential. `start` is the part's first byte in the file, `total` the file's size.
	 * `onProgress` reports the part's bytes sent so far. Answers whether the object is complete (200/201) or more is to
	 * come (308), and, where the storage said it and the browser lets it be read, how many bytes it holds: it may keep
	 * fewer than were sent. Anything else rejects, and getUpload says where to go on from.
	 */
	async uploadPart(
		uploadUrl: string,
		part: Blob,
		start: number,
		total: number,
		onProgress?: (loaded: number) => void,
		signal?: AbortSignal,
	): Promise<IUploadPartResult> {
		const response = await partClient.put(uploadUrl, part, {
			signal,
			headers: {
				'Content-Type': 'application/octet-stream',
				'Content-Range': `bytes ${start}-${start + part.size - 1}/${total}`,
			},
			onUploadProgress: (event) => onProgress?.(event.loaded),
			validateStatus: (status) => status === 308 || status === 200 || status === 201,
		});

		if (response.status !== 308) {
			return { complete: true, persisted: total };
		}

		// `bytes=0-N`: N+1 bytes are in. Null without the header — none taken, or hidden from the page: the two
		// cannot be told apart here, and getUpload answers either.
		const range = response.headers?.range;
		const held = typeof range === 'string' ? /^bytes=0-(\d+)$/.exec(range) : null;

		return { complete: false, persisted: held ? Number(held[1]) + 1 : null };
	}

	renameFile(fileId: number, name: string) {
		return this.httpClient.client.patch<IFile>(`${this.namespace}/files/${fileId}/name`, { name });
	}

	/** As moveFolder: a namesake is no obstacle, and `new_folder` makes the folder with the move. */
	moveFile(fileId: number, destination: IMassMoveDestination) {
		return this.httpClient.client.post<{ file: IFile } & IUndoable>(`${this.namespace}/files/${fileId}/move`, destination);
	}

	/** Beside the original or in the copier's «Мій диск» — the server picks and names it «… (копія)» (§6.5). */
	copyFile(fileId: number) {
		return this.httpClient.client.post<IFile>(`${this.namespace}/files/${fileId}/copy`);
	}

	// TODO: in release 1 `DELETE /files/{id}` is the shared route and answers no `undo_token`; delete through `massDelete`.
	deleteFile(fileId: number) {
		return this.httpClient.client.delete<IUndoable>(`${this.namespace}/files/${fileId}`);
	}

	/** Past the trash; no undo (§7.2). */
	deleteFilePermanently(fileId: number) {
		return this.httpClient.client.delete<void>(`${this.namespace}/files/${fileId}/permanent`);
	}

	/** A short-lived address to show the file (`inline`) or save it (`attachment`). Asking records the file as opened. */
	signedUrl(fileId: number, disposition: Disposition) {
		return this.httpClient.client.get<{ url: string }>(`${this.namespace}/files/${fileId}/signed-url`, { params: { disposition } });
	}

	// ----------------------------------------------------------- mass actions

	/** «Видалити» over a selection — into the trash, or past it. */
	massDelete(selection: ISelection, permanent = false) {
		return this.httpClient.client.post<IMassResult>(`${this.namespace}/disk/mass_deletion`, { selection, permanent });
	}

	/** `destination` may name a new folder («Створити нову папку»), made in the same transaction. */
	massMove(selection: ISelection, destination: IMassMoveDestination) {
		return this.httpClient.client.post<IMassMoveResult>(`${this.namespace}/disk/mass_move`, { selection, destination });
	}

	/**
	 * «Надати доступ» over a selection.
	 * TODO: off for now — not in the selection bar or in docs/backend-final.md; kept to bring back.
	 */
	massAccess(selection: ISelection, access: IAccessSettings) {
		return this.httpClient.client.post<IMassResult>(`${this.namespace}/disk/mass_access`, { selection, access });
	}

	/** Starts the archive of a selection or one folder (§5.3). A single file answers `done` at once with its own address. */
	archive(selection: ISelection) {
		return this.httpClient.client.post<IArchiveJob>(`${this.namespace}/disk/archive`, { selection });
	}

	/** How far an archive has got; its signed address once it is `done`. */
	archiveJob(jobId: string) {
		return this.httpClient.client.get<IArchiveJob>(`${this.namespace}/disk/archive/${encodeURIComponent(jobId)}`);
	}

	/** Takes back what the notice's token names: a move, or a delete to the trash. */
	undo(token: string) {
		return this.httpClient.client.post<void>(`${this.namespace}/disk/undo/${encodeURIComponent(token)}`);
	}

	// ------------------------------------------------------------------ access

	/** Everything the sharing panel shows: its mode, who is chosen, what they may do, the external links. */
	access(type: ShareableType, id: ShareableId) {
		const { path, params } = accessRoute(type, id);

		return this.httpClient.client.get<IAccessState>(`${this.namespace}${path}/access`, { params });
	}

	/** «Зберегти»: the panel's whole new state in one transaction; what is left out is removed. */
	saveAccess(type: ShareableType, id: ShareableId, update: IAccessUpdate) {
		const { path, params } = accessRoute(type, id);

		return this.httpClient.client.put<IAccessState>(`${this.namespace}${path}/access`, update, { params });
	}

	/** «Налаштувати» / «Додати зовнішнє посилання»: made at once, so its address can be copied before saving. */
	createExternalLink(type: ShareableType, id: ShareableId, payload?: IExternalLinkPayload) {
		const { path, params } = accessRoute(type, id);

		return this.httpClient.client.post<IExternalLink>(`${this.namespace}${path}/external-links`, payload, { params });
	}

	// ------------------------------------------------------- picker and attach

	/** Disk files onto an entity as second records over the same content; the originals stay where they are. */
	massAttach(fileIds: number[], entityType: string, entityId: string) {
		return this.httpClient.client.post<IMassResult & { files: IFile[] }>(`${this.namespace}/files/mass_attach`, {
			file_ids: fileIds,
			entity_type: entityType,
			entity_id: entityId,
		});
	}

	// ------------------------------------------------------------------ quota

	/** The space's figures, level and notice — for every member, in one request. */
	quota() {
		return this.httpClient.client.get<IQuota>(`${this.namespace}/disk/quota`);
	}

	// ------------------------------------------------------------------ trash

	trash(params: ITrashParams = {}) {
		return this.httpClient.client.get<ITrashListing>(`${this.namespace}/disk/trash`, { params });
	}

	/** Inside a trashed folder, read-only. */
	trashFolder(folderId: number, params: ITrashParams = {}) {
		return this.httpClient.client.get<ITrashListing>(`${this.namespace}/disk/trash/folders/${folderId}`, { params });
	}

	/** «Відновити» over one row or many, each under its own name (§12). Explicit ids only: `all: false`. */
	restoreFromTrash(selection: ISelection) {
		return this.httpClient.client.post<IMassRestoreResult>(`${this.namespace}/disk/trash/mass_restore`, { selection });
	}

	/** «Видалити остаточно» over one row or many — final, nothing to take back (§12). Explicit ids only: `all: false`. */
	purgeFromTrash(selection: ISelection) {
		return this.httpClient.client.post<IMassResult>(`${this.namespace}/disk/trash/mass_deletion`, { selection });
	}

	/** «Очистити кошик»: the server empties it on its own; `trashSweep` reports how far it got. */
	emptyTrash() {
		return this.httpClient.client.delete<ITrashSweep>(`${this.namespace}/disk/trash`);
	}

	trashSweep() {
		return this.httpClient.client.get<ITrashSweep>(`${this.namespace}/disk/trash/sweep`);
	}

	// ---------------------------------------------------------------- storage

	/** The Storage tab's bar: every stored byte in exactly one segment, by kind inside each. */
	storageUsage() {
		return this.httpClient.client.get<IStorageUsage>(`${this.namespace}/disk/stats/usage`);
	}

	/** The Storage tab's table: folders and files from every drive, or one segment's. */
	storageItems(params: IStorageItemsParams = {}) {
		return this.httpClient.client.get<IStorageItems>(`${this.namespace}/disk/stats/items`, { params });
	}
}
