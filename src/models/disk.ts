/**
 * The shapes the Disk API answers with. Keys are snake_case both ways; a date is unix seconds, null is "none".
 * The contract is docs/backend-final.md in disk-frontend; § below are its sections.
 */

/** A drive by its code. A plain string: the backend may add sections without a change here. */
export type DiskSection = string;

export const COMPANY_SECTION = 'company';
export const PERSONAL_SECTION = 'personal';

/** Assembled views: what was shared with me, and what I touched last. They have no root, so nothing is created in them. */
export const SHARED_SECTION = 'shared';
export const RECENT_SECTION = 'recent';

/**
 * The one section all module drives live under. A drive in it is named by `entity_type`, sent as a value and never in
 * a path: the type is a customer's own name and may hold a slash (§10).
 */
export const MODULES_SECTION = 'modules';

/** The two drives that can hold a folder at their top. The server has the same rule. */
export type RootSection = typeof COMPANY_SECTION | typeof PERSONAL_SECTION;

export const isRootSection = (section: DiskSection): section is RootSection => section === COMPANY_SECTION || section === PERSONAL_SECTION;

/** Where a folder goes: into a folder, to the top of a drive, or to a group's root. Exactly one; the server refuses both. */
export type FolderDestination = { parent_id: number } | { section: RootSection } | IEntityRoot;

/** The root of a group's disk (§11). Only groups have one; any other `entity_type` is refused. */
export interface IEntityRoot {
	entity_type: string;
	entity_id: string;
}

export const isEntityRoot = (destination: FolderDestination | MoveDestination): destination is IEntityRoot =>
	'entity_id' in destination && !('source' in destination);

/** An entity's source an upload can land in, such as a group's «Завдання» (§11). Files only: a source has no folders. */
export interface IEntityDestination {
	entity_type: string;
	entity_id: string;
	source: string;
}

/** Everywhere an upload can land. */
export type UploadDestination = FolderDestination | IEntityDestination;

export const isEntityDestination = (destination: UploadDestination): destination is IEntityDestination => 'source' in destination;

/** A module drive as the place something is moved to. Only a move can name it: there is no root to create a folder in. */
export type ModuleDestination = { section: typeof MODULES_SECTION; entity_type: string };

/** Everywhere a move can end. */
export type MoveDestination = FolderDestination | ModuleDestination;

export const isModuleDestination = (destination: MoveDestination): destination is ModuleDestination =>
	'section' in destination && 'entity_type' in destination && destination.section === MODULES_SECTION;

/** Whether two destinations name the same place. */
export const sameDestination = (one?: MoveDestination | null, other?: MoveDestination | null): boolean => {
	if (!one || !other) {
		return false;
	}

	if ('parent_id' in one || 'parent_id' in other) {
		return 'parent_id' in one && 'parent_id' in other && one.parent_id === other.parent_id;
	}

	if (isEntityRoot(one) || isEntityRoot(other)) {
		return isEntityRoot(one) && isEntityRoot(other) && one.entity_type === other.entity_type && one.entity_id === other.entity_id;
	}

	if (isModuleDestination(one) || isModuleDestination(other)) {
		return isModuleDestination(one) && isModuleDestination(other) && one.entity_type === other.entity_type;
	}

	return one.section === other.section;
};

/**
 * Sort keys (§4): the sort menu and the table headers share them. `date` is the
 * section's date (change / share / last action); `size` of a folder is its subtree's.
 */
export type DiskSortKey = 'name' | 'date' | 'created_at' | 'size';

export type SortOrder = 'asc' | 'desc';

export interface ISortState {
	sort: DiskSortKey;
	order: SortOrder;
}

/** The server's order when a listing names none: newest first, folders ahead of files. */
export const DEFAULT_SORT: ISortState = { sort: 'date', order: 'desc' };

/** The sort menu's «Папки»: folders before files (default) or mixed with them. */
export type FolderOrder = 'first' | 'mixed';

export const DEFAULT_FOLDER_ORDER: FolderOrder = 'first';

/** A row of a page in display order (`sequence`, §2.2). */
export interface IRowRef {
	type: 'folder' | 'file';
	id: number;
}

/** Who reaches a row, by the widest of what lets them in; `participants` are the entity's. */
export type AccessCode = 'space' | 'private' | 'role' | 'structure' | 'users' | 'participants';

/** The «Доступ» column's account of a row; its words are built from the code and the ids. */
export interface IAccessSummary {
	code: AccessCode;
	/** With `role`: the roles chosen. */
	role_ids?: number[];
	/** With `structure`: the departments chosen. */
	department_ids?: number[];
	/** Whether somebody besides the owner reaches it through a grant or its entity: the «shared» mark on a tile. */
	shared?: boolean;
}

/** Where an object lives, «Розташування»: its folder, or its drive when `folder_id` is null. `label` is printed as sent. */
export interface IObjectLocation {
	label: string;
	section: DiskSection;
	folder_id: number | null;
	/** In a module: the drive, so the chip opens it… */
	entity_type?: string | null;
	/** …and the entity, when the place is one. */
	entity_id?: string | null;
}

/** What a viewer can last have done with a file or a folder. */
export type RecentAction = 'opened' | 'uploaded' | 'modified' | 'created';

export interface IFolder {
	id: number;
	name: string;
	section: DiskSection;
	owner_id: number | null;
	creator_id: number | null;
	created_at: number | null;
	updated_at: number | null;
	/** Who can reach the folder: the «ДОСТУП» column (§3.1), drawn when at least one row has it. */
	access?: IAccessSummary | null;
	/** The folder or drive this one sits in (§3.1); see IObjectLocation. */
	place?: IObjectLocation | null;
	/** The module thing the folder belongs to: its group, or a module drive (`id: null`). Null for a folder of no module. */
	entity?: IEntityRef | null;
	/** Who last changed the folder or what is in it — «Ким змінено». */
	modified_by?: number | null;
	/** Bytes in the subtree, trash excluded — «Розмір папки», and the Storage tab's size column. */
	size?: number | null;
	/** Direct children of both kinds, trash excluded: 0 draws the empty folder's tile in the grid. */
	file_count?: number;
	/** True when the drive's own rule is switched off for this folder — see IAccessState. */
	restricted?: boolean;
	/** What this viewer may do with the folder; the menus offer only that. */
	permissions?: IRowPermissions | null;
	/** When this viewer last opened the folder. */
	last_opened_at?: number | null;
	/** What this viewer last did with it and when: «Останні» (§2.4). */
	last_action?: RecentAction | null;
	last_action_at?: number | null;
	/** «Доступні мені»: when the grant that brought it here was made, and by whom. */
	shared_at?: number | null;
	shared_by?: number | null;
}

/**
 * `url` is a permanent public address or the authenticated delivery route, depending on a backend flag.
 * To open or save a file, use `DiskService.signedUrl`.
 */
export interface IFile {
	id: number;
	upload_id: string | null;
	owner_id: number | null;
	creator_id: number | null;
	original_filename: string;
	/** When the file was last replaced, renamed or moved. */
	last_modified: number | null;
	size: number;
	url: string;
	width: number | null;
	height: number | null;
	/** Who can reach the file — the «ДОСТУП» column (§3.1); see IFolder.access. */
	access?: IAccessSummary | null;
	/** The folder or drive the file sits in (§3.1); see IObjectLocation. */
	place?: IObjectLocation | null;
	/** When the record was created — the panel's «Створено». */
	created_at?: number | null;
	/** When this viewer last opened the file — the panel's «Відкрито». Null when they never have. */
	last_opened_at?: number | null;
	/** What this viewer last did with it and when: «Останні» (§2.4). */
	last_action?: RecentAction | null;
	last_action_at?: number | null;
	/** Who last replaced, renamed or moved the file — «Ким змінено». */
	modified_by?: number | null;
	/** A signed, short-lived preview for the grid's tile; null until generated, and for types with none. */
	thumbnail_url?: string | null;
	/** The module thing the file hangs off — the entity chip. Null for a file of no module. */
	entity: IEntityRef | null;
	restricted?: boolean;
	permissions?: IRowPermissions | null;
	attachable?: boolean;
	shared_at?: number | null;
	shared_by?: number | null;
}

/** What this viewer may do with one object, resolved by the server with the listing. `full` is what lets its access be managed. */
export interface IRowPermissions {
	verbs: ShareVerb[];
}

/** The thing a file hangs off, as its owning service names it. */
export interface IEntityRef {
	/** A string: a chat message's id is not a number. Null for an object in a module drive without an entity of its own. */
	id: string | null;
	/** Which kind of thing: `tasks`, `leads`, `chat`, `groups`, a smart object's table… — the drive itself when `id` is null. */
	entity_code: string;
	/** Its name from the owning service; the drive's when `id` is null. */
	title: string;
}

/** A file as the shared `/files` routes answer it, an upload included: camelCase, unlike the Disk's own routes. */
export interface ISharedFile {
	id: number;
	entityType?: string | null;
	entityId?: string | null;
	uploadId?: string | null;
	ownerId?: number | null;
	creatorId?: number | null;
	originalFilename: string;
	lastModified?: number | null;
	size: number;
	url: string;
	width?: number | null;
	height?: number | null;
}

/** Just enough of an ancestor to draw the path bar. */
export interface IBreadcrumb {
	id: number;
	name: string;
	/** What the viewer may do in this folder — which entries its right-click menu offers. */
	permissions?: IRowPermissions | null;
}

/** The page a listing came from. `list` is the size the server used: it clamps to 200, so count pages from this. */
export interface IListingMeta {
	page: number;
	list: number;
	total: number;
	last_page: number;
	[key: string]: unknown;
}

export interface IDiskListing {
	section: DiskSection;
	folder: IFolder | null;
	breadcrumbs: IBreadcrumb[];
	/** True when the trail is cut at the first ancestor the viewer may not see. */
	breadcrumbs_truncated: boolean;
	folders: IFolder[];
	files: IFile[];
	/** The page's rows in display order; absent means folders then files. */
	sequence?: IRowRef[];
	meta: IListingMeta;
	/** With `entity_id` (§10.3): the entity whose files these are. */
	entity?: IModuleNode | null;
}

/**
 * An entry of the modules listing: a drive, or an entity inside one when `entity_id` is set.
 * `name` is the server's label, or only the identifier when `name_resolved` is false.
 */
export interface IModuleNode {
	/** The address, never the title. Rendering this shows a service identifier. */
	entity_type: string;
	/** Null on a drive; the entity's own id one level down. Opaque, and a string. */
	entity_id: string | null;
	name: string;
	/** False when `name` is the identifier because nobody could resolve one. */
	name_resolved: boolean;
	/** Files under this node *this viewer may see*, which is not the total. */
	file_count: number;
	/** The drives this one groups, such as those under «Центр комунікацій»; absent on a leaf. */
	children?: IModuleNode[];
	/** When its files were last touched; absent where the listing does not carry it. */
	modified_at?: number | null;
	/** Who touched them last. */
	owner_id?: number | null;
	/** Who can reach the entity's files — its participants — and so whether its tile carries the «shared» mark. */
	access?: IAccessSummary | null;
	/** What the viewer may do with the entity: open it always; share it only with `full`. */
	permissions?: IRowPermissions | null;
	/** For «Про папку»: the bytes of its files the viewer sees. */
	size?: number;
	/** For «Розташування»: the module drive it is in. */
	place?: IObjectLocation | null;
	/** Who added or changed its newest file. */
	modified_by?: number | null;
	/** When the viewer last opened it on the Disk. */
	last_opened_at?: number | null;
	/** Who added its first file, and when. */
	creator_id?: number | null;
	created_at?: number | null;
}

export interface IModuleListing {
	section: DiskSection;
	/** Null at the top, where the entries are drives; the opened drive one level in. */
	drive: IModuleNode | null;
	entries: IModuleNode[];
	meta: IListingMeta;
}

/** How storage serves a signed URL: shown in place, or saved. */
export type Disposition = 'inline' | 'attachment';

export type ShareableType = 'file' | 'folder' | 'drive' | 'entity';

/** A module's thing, shared as the folder it is drawn as: addressed by its type and id, never in a path. */
export interface IEntityKey {
	entity_type: string;
	entity_id: string;
}

/** What names the thing being shared: an id, a whole drive's section, or an entity's key. */
export type ShareableId = number | RootSection | IEntityKey;

/**
 * What «Доступ» can allow: see and download, add inside, change, delete.
 * `full` is all of these and managing the access itself; the other four together are not `full`.
 */
export type ShareVerb = 'view' | 'create' | 'edit' | 'delete' | 'full';

export const SHARE_VERBS: ShareVerb[] = ['view', 'create', 'edit', 'delete', 'full'];

/** What «Доступ» can allow on a kind of object: everything but `create` on a file, which has no inside. */
export const verbsFor = (type: ShareableType): ShareVerb[] => (type === 'file' ? SHARE_VERBS.filter((verb) => verb !== 'create') : [...SHARE_VERBS]);

/** Who the sharing panel lets in (§8.1): the owner alone, chosen roles, departments or people, or the whole space. */
export type AccessMode = 'private' | 'role' | 'structure' | 'users' | 'space';

/** The three ways «Вибір користувачів» offers. */
export type ChooseMode = Extract<AccessMode, 'role' | 'structure' | 'users'>;

export const CHOOSE_MODES: ChooseMode[] = ['role', 'structure', 'users'];

export const isChooseMode = (mode: AccessMode | null | undefined): mode is ChooseMode => CHOOSE_MODES.includes(mode as ChooseMode);

/** Who is chosen and what they may do. Only the mode's own list is filled; `permissions` is one for all of them. */
export interface IAccessSettings {
	mode: AccessMode;
	role_ids: number[];
	department_ids: number[];
	user_ids: number[];
	permissions: ShareVerb[];
}

/** Nobody chosen, nothing allowed: the lists a mode leaves empty, to spread a mode's own over. */
export const NO_ONE: Omit<IAccessSettings, 'mode' | 'permissions'> = { role_ids: [], department_ids: [], user_ids: [] };

/** An external link with its own term and switch. It has one level of access: look and download. */
export interface IExternalLink {
	id: number;
	url: string;
	/** Null is "no term": the link stands until it is switched off or deleted. */
	expires_at: number | null;
	active: boolean;
}

/** What a link is created with, or what a saved panel says about one. */
export interface IExternalLinkPayload {
	expires_at?: number | null;
	active?: boolean;
}

/** A link as the panel saves it: which one, and everything it should now say. */
export type IExternalLinkSettings = { id: number } & Required<IExternalLinkPayload>;

/** Everything the sharing panel shows. A save replaces it whole: what is left out is removed. */
export interface IAccessState extends IAccessSettings {
	/** Whose object it is — named under «Лише ви» when the viewer may not choose it. */
	owner_id: number | null;
	/** Whether the viewer may choose «Лише ви»: the owner and an admin may, a holder of `full` may not. */
	can_make_private: boolean;
	external_links: IExternalLink[];
	/** Access that reaches the object from a folder above it or from its drive, said in a sentence. */
	inherited?: { label: string; from: IObjectLocation } | null;
}

/** The body of a save: the settings and every link as it should now stand. */
export interface IAccessUpdate extends IAccessSettings {
	external_links: IExternalLinkSettings[];
}

/** «Завантажити» over a selection: the archive is built in the background, and its job is polled until it is ready. */
export interface IArchiveJob {
	id: string;
	status: 'running' | 'done' | 'failed';
	/** 0–100. */
	progress: number;
	/** The signed address of the finished archive; null until `done`. */
	url: string | null;
}

// ------------------------------------------------------------ uploads in parts

/** Where an upload in parts stands (§6.4.1). */
export type UploadState = 'open' | 'finalized' | 'aborted' | 'expired';

/** The start of an upload in parts: the client's own key for the file, its name and size, and where it goes. */
export type IUploadStart = { client_upload_key: string; name: string; size: number; md5?: string } & UploadDestination;

/** Where an upload in parts goes, as it was started. */
export interface IUploadDestination {
	parent_id: number | null;
	section: string | null;
	entity_type: string | null;
	entity_id: string | null;
	source: string | null;
}

/** What the storage answered a part: whether the object is whole, and how many bytes it holds when it said so. */
export interface IUploadPartResult {
	complete: boolean;
	/** Null where the answer did not say or the browser does not let it be read. */
	persisted: number | null;
}

/** An upload going straight into storage in parts (§6.4.1). */
export interface IUpload {
	id: string;
	state: UploadState;
	name: string;
	/** The size declared at the start, in bytes. */
	size: number;
	/** The storage session the parts go to: only while open, and only from startUpload and getUpload. A credential — never log or show it. */
	upload_url: string | null;
	/** Every part but the last is exactly this long. */
	chunk_bytes: number;
	/** What the storage holds; null when not asked, or when the storage lost the session (getUpload with `renew`). */
	persisted_bytes: number | null;
	/** The space the upload holds until it is finalized, cancelled or expires. */
	reserved_bytes: number;
	file_id: number | null;
	destination: IUploadDestination;
	/** Unix seconds. After it the upload is cancelled and its space given back. */
	expires_at: number;
}

// ------------------------------------------------------------ mass actions

export type IPeriods = [number, number][];

/** The listing a «Вибрати всі» was made in, with its search and filters, so the server finds the objects itself. */
export interface ISelectionScope {
	section?: DiskSection;
	folder_id?: number | null;
	entity_type?: string;
	entity_id?: string;
	source?: string;
	/** With `entity_type`: the drive's things as the rows — the «Відображати: Завдання» level — not its files. */
	entities?: boolean;
	q?: string;
	[filter: string]: string | number | IPeriods | boolean | null | undefined;
}

/**
 * What a mass action is about, as in CRM: the ticked ids, or a whole listing minus the unticked.
 * A folder stands for its subtree.
 */
export type ISelection =
	| {
			all: false;
			folder_ids: number[];
			file_ids: number[];
			/** A module drive's things, ticked as rows — their files, for «Надати доступ» and «Завантажити». */
			entity_keys?: IEntityKey[];
	  }
	| {
			all: true;
			scope: ISelectionScope;
			except_folder_ids: number[];
			except_file_ids: number[];
			/** With `scope.entities`: the things unticked after «Вибрати всі». */
			except_entity_keys?: IEntityKey[];
	  };

/** One object a mass action could not act on, and why, in the refusal's own terms. */
export interface IMassFailure {
	type: 'folder' | 'file' | 'entity';
	/** A folder's or a file's id; for a module's thing, `tasks:5062`. */
	id: number | string;
	name: string;
	code: string;
	message: string;
}

/** What was done, what was not and why, and how to take it back. One refusal does not stop the rest. */
export interface IMassResult {
	done: { folders: number[]; files: number[]; entities?: IEntityKey[] };
	failed: IMassFailure[];
	/** Hand to `undo` while the notice is up; null when there is nothing to take back. */
	undo_token: string | null;
}

/** «Створити нову папку» over a selection: the folder is made and everything moved into it, at once. */
export interface INewFolderDestination {
	new_folder: { name: string } & FolderDestination;
}

export type IMassMoveDestination = MoveDestination | INewFolderDestination;

export interface IMassMoveResult extends IMassResult {
	/** The folder «Створити нову папку» made; absent for an ordinary move. */
	folder?: IFolder;
}

/** What a reversible single action answers with: the token its notice's «Скасувати» sends back. */
export interface IUndoable {
	undo_token: string | null;
}

/** One folder of a tree made in one request, by the path it was asked for under. */
export interface IFolderTreeEntry {
	path: string;
	folder: IFolder;
}

/**
 * A place an entity's files come from, drawn as a folder: a group's «Стрічка новин» and «Завдання».
 * `code` narrows the files request.
 */
export interface IEntitySource {
	code: string;
	name: string;
	file_count: number;
	owner_id: number | null;
	created_at: number | null;
	updated_at: number | null;
	access?: IAccessSummary | null;
}

/** Where a folder is for the viewer (§2.5): its drive, and for a group's folder the group. */
export interface IFolderLocation {
	section: DiskSection;
	folder_id: number;
	entity_type?: string | null;
	entity_id?: string | null;
}

/** The top of a group's disk (§11): its sources, then its own folders and files. `permissions` are the viewer's at the root. */
export interface IEntityRootListing {
	/** The group itself (§11): its name for the path, «Про папку», its rights. */
	group?: IModuleNode | null;
	sources: IEntitySource[];
	folders: IFolder[];
	files: IFile[];
	/** The root's own rows in display order; the sources always come first. */
	sequence?: IRowRef[];
	meta: IListingMeta;
	permissions?: IRowPermissions | null;
}
