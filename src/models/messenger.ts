import { IFile } from './files';
import { IFormField, IFormLanguage, IPredefinedField } from './forms';

export interface IExternalLine {
	externalId: string;
	icon: string;
	id: string;
	name: string;
	phoneNumber: string;
	portal: string;
	timestamp: number;
}

export enum MessageType {
	DEFAULT = 'MESSAGE',
	AUDIO = 'AUDIO',
	VOICE = 'VOICE',
	VIDEO = 'VIDEO',
	GIF = 'GIF',
	FORM_SUBMISSION = 'FORM_SUBMISSION',
	SYSTEM = 'SYSTEM',
}

export enum ERelationsEntity {
	LEAD = 'lead',
	CONTACT = 'contact',
	DEAL = 'deal',
}

export enum ERelationsAction {
	CREATE = 'create',
}

export interface IRelations {
	action: ERelationsAction;
	service: string;
	entity: ERelationsEntity;
	name: string;
	entityId: number;
}

export enum EActiveEntity {
	CHATS = 'chats',
	CONTACTS = 'contacts',
	ACTIVE_EXTERNAL = 'activeExternal',
	UNDISTRIBUTED_EXTERNAL = 'undistributedExternal',
	INACTIVE_EXTERNAL = 'inactiveExternal',
}

export enum EMetaEntity {
	POST = 'post',
	STORY = 'story',
	REEL = 'reel',
	NOTE = 'note',
	MEMBER = 'member',
	/** a widget visitor rated the conversation (`meta.score`, `meta.comment`) */
	RATING = 'rating',
}

export enum EMetaType {
	COMMENT = 'comment',
	REACTION = 'reaction',
	DEFAULT = 'default',
	CREATED = 'created',
	UPDATED = 'updated',
	DELETED = 'deleted',
	ADDED = 'added',
	REMOVED = 'removed',
	LEFT = 'left',
}

export enum EMessageStatus {
	SENT = 'sent',
	DELIVERED = 'delivered',
	READ = 'read',
	ERROR = 'error',
}

export interface IMessageFormData {
	label: string;
	type: string;
	value: unknown;
}

export interface IMetaContact {
	avatarUrl?: string;
	firstName?: string;
	lastName?: string;
	phoneNumber?: string;
	telegramUserId?: number;
}

export interface IMessage {
	id: string;
	timestamp: number;
	updateTimestamp?: number;
	authorId: number;
	message: string;
	type: MessageType;
	chatId: string;
	parentMessage?: IMessage;
	refrenceId?: string;
	attachedFiles?: IFile[];
	readBy: number[];
	isFirstUnread?: boolean;
	showTime?: boolean;
	mentioned: number[];
	externalLine?: IExternalLine | string;
	externalAuthorId?: string;
	relations?: IRelations[];
	status?: EMessageStatus;
	statusText?: string;
	/** when the widget visitor saw this reply (ms); external widget chats only */
	clientReadAt?: number;
	/** when this reply went to the visitor's email because they missed it (ms) */
	emailedAt?: number;
	ref?: {
		chatId: string;
		authorId: number;
		refMessageId: string;
	};
	meta?: {
		entity: EMetaEntity;
		type: EMetaType;
		accountName: string;
		accountImage: string;
		eventType?: string;
		body: {
			text: string;
			attachedFiles: { url: string; type: string }[];
			url: string;
			entityId?: string;
		};
		contact?: IMetaContact;
		// comment moderation on Facebook/Instagram, ms timestamps: requests by an operator…
		externalDeleteRequestedAt?: number | null;
		externalHideRequestedAt?: number | null;
		// …and the state on Meta written back by meta-integration
		externalDeletedAt?: number | null;
		externalHiddenAt?: number | null;
		// authUserId of the operator who acted last
		externalModeratedBy?: number | null;
		/** sent automatically (welcome, auto-reply), not written by the author */
		is_automatic?: boolean;
		automatic_type?: string;
		/** EMetaEntity.RATING: the visitor's score (1–5) and comment */
		score?: number;
		comment?: string;
	};
	formData?: IMessageFormData[];
}

export enum ChatType {
	PRIVATE = 'PRIVATE',
	PUBLIC = 'PUBLIC',
	GROUP = 'GROUP',
	DIRECT = 'DIRECT',
	EXTERNAL = 'EXTERNAL',
}

export interface IChat {
	id?: string;
	timestamp: number;
	originalTimestamp?: number;
	ownerId?: number;
	name: string;
	pictureUrl?: string;
	type: ChatType;
	groupId?: number;
	portals?: string[];
	members: number[];
	file?: File;
	pinned: boolean;
	pinnedTimestamp?: number;
	lastMessage?: IMessage;
	externalLines?: {
		externalId: string;
		icon: string;
		id: string;
		name: string;
		phoneNumber: string;
		portal: string;
		timestamp: number;
	}[];
	active?: boolean;
	externalChatStatus?: EActiveEntity.ACTIVE_EXTERNAL | EActiveEntity.UNDISTRIBUTED_EXTERNAL | EActiveEntity.INACTIVE_EXTERNAL;
	meta?: {
		type: string;
		value: string;
	}[];
	settings?: {
		muteUntil?: number;
	};
	generalSettings?: {
		anyoneCanChangeMembers?: boolean;
	};
	unreadCount?: number;
	unreadMentions: string[];
	isInviteChat?: boolean;
	assigned?: boolean;
	customer_contact?: ICrmConnectEntity;
	firstReplyAt?: number;
	operatorReactionTime?: number;
	createdAt?: number;
	responder?: number[];
	/** the email the widget visitor gave in the widget form */
	clientEmail?: string;
	/** when an operator last closed the chat (ms) */
	closedAt?: number;
	/** the website-widget client's rating; a later close's rating replaces it */
	rating?: IChatRating;
}

export interface IFetchChatsParams {
	lastMessageFrom?: number;
	lastMessageTo?: number;
	createdAtFrom?: number;
	createdAtTo?: number;
	firstReplyAtFrom?: number;
	firstReplyAtTo?: number;
	operatorReactionTimeFrom?: number;
	operatorReactionTimeTo?: number;
	externalLineIds?: string[];
	name?: string;
	type?: 'EXTERNAL';
	all?: boolean;
	include?: string;
	page?: number;
	list?: number;
	withoutAnswers?: boolean;
	// Filter by external statuses (comma-separated active,inactive,undistributed).
	// In cursor mode this must be a single folder: 'active' | 'undistributed' | 'inactive' | 'pinned'.
	// 'pinned' is one page with the user's pinned chats of every status (no `pinned` block, no cursor).
	externalStatuses?: IExternalChatFolder | string;
	// Filter by member ids (comma-separated)
	members?: string;
	// Filter by responder ids (comma-separated)
	responder?: string;
	withoutOperatorReaction?: boolean;
	// Cursor pagination (external chats). When `cursor` or `limit` is set, the endpoint
	// returns ICursorPaginatedChats instead of a bare IChat[] — use getExternalChatsPage.
	cursor?: string;
	limit?: number;
}

export type IExternalChatStatus = 'active' | 'undistributed' | 'inactive';

/** A folder of the external chats page: a status, or the chats the user pinned in any status. */
export type IExternalChatFolder = IExternalChatStatus | 'pinned';

/**
 * Cursor (keyset) paginated external chats response.
 * `pinned` is present only on the first page (no `cursor`).
 */
export interface ICursorPaginatedChats {
	pinned?: IChat[];
	data: IChat[];
	nextCursor: string | null;
	hasNext: boolean;
}

export interface IMessagesGroup {
	items: IMessage[];
	chatId: string;
	lastTimestamp?: number;
	firstTimestamp?: number;
	loading: boolean;
	init?: boolean;
	editableMessageId?: string;
	parentMessageId?: string;
	scrollPosition?: number;
	draftMessage: string;
}

export enum EMessengerType {
	INTERNAL_CHAT = 'internalChat',
	EXTERNAL_LINES = 'externalLines',
	MAIL = 'mail',
}

export type FetchMessagesRequest = {
	chatId: string;
	limit?: number;
	reconnect?: boolean;
	lastTimestamp?: number;
	firstTimestamp?: number;
	push?: boolean;
	dir?: 'next' | 'prev';
	unreadFirst?: boolean;
};

export type GoToMessageRequest = {
	chatId?: string;
	id: string;
};

export interface IExternalChatsItems {
	active: IChat[];
	undistributed: IChat[];
	inactive: IChat[];
}

export enum ETimeFormShow {
	FIRST_TIME = 'firstTime',
	AFTER_MESSAGE = 'afterMessage',
}

export enum WidgetSocialView {
	VERTICAL = 'vertical',
	HORIZONTAL = 'horizontal',
}

export enum WidgetPosition {
	BOTTOM_LEFT = 'bottom-left',
	BOTTOM_RIGHT = 'bottom-right',
	BOTTOM_CENTER = 'bottom-center',
}

export interface IWidgetSocialItem {
	id?: string;
	order: number;
	icon: {
		type: string;
		icon?: string;
		iconColor?: string;
		backgroundColor?: string;
	};
	canal: string;
	link: string;
	active?: boolean;
	invalidData?: {
		icon?: boolean;
		canal?: boolean;
		link?: boolean;
	};
}

export enum CreateCrmEntityType {
	LEAD = 'lead',
	CONTACT = 'contact',
	DEAL = 'deal',
	CONTACT_WITH_DEAL = 'contactWithDeal',
}

export interface IConnectedCrmEntities {
	enabled: boolean;
	createFromUnknown: {
		enabled: boolean;
		entityType: CreateCrmEntityType;
		source: string;
		responsibleUserId: number;
	};
	createFromKnown: {
		enabled: boolean;
		entityType: CreateCrmEntityType;
		source: string;
		responsibleUserId: number;
	};
}

export type WidgetDistributionMethod = 'all' | 'sequential';

export interface IWidgetAccessMember {
	id: number;
	authUserId: number;
}

export interface IWidgetAccessSettings {
	allUsers: boolean;
	distributionMethod: WidgetDistributionMethod;
	members: IWidgetAccessMember[];
}

// the widget events sent to the site's Google Analytics (gtag, or dataLayer when gtag is absent)
export type WidgetAnalyticsEventKey = 'chatOpened' | 'firstMessage' | 'formSubmitted' | 'socialClick';

export interface IWidgetAnalyticsEventParam {
	key: string;
	value: string;
}

export interface IWidgetAnalyticsEvent {
	active: boolean;
	// the GA4 event name, e.g. `generate_lead`
	name: string;
	params: IWidgetAnalyticsEventParam[];
}

export interface IWidgetAnalyticsSettings {
	enabled: boolean;
	events: Record<WidgetAnalyticsEventKey, IWidgetAnalyticsEvent>;
}

export interface ICreateWidgetData {
	id?: string;
	name: string;
	nameExternalLine?: string;
	entryPoint?: string;
	active?: boolean;
	authUserId?: number;
	externalLine?: string;
	settings: {
		icon?: string;
		welcomeMessage?: string;
		operatorName?: string;
		iconColor?: string;
		backgroundColor?: string;
		operatorAvatar?: string;
		showSignature?: boolean;
		position?: WidgetPosition;
		// the language of the widget and of its contact data form, the browser one when not set
		language?: IFormLanguage;
		// ask the visitor to rate the chat after an operator closes it, off by default
		askRating?: boolean;
	};
	config?: {
		crmEntity: 'lead' | 'contact' | 'empty';
		predefinedFields: IPredefinedField[];
		fields: IFormField[];
		showForm: boolean;
		timeShowForm: ETimeFormShow;
		formWelcomeMessage: string;
		messageAfterFormSend: string;
		connectedCrmEntities?: IConnectedCrmEntities;
		disableSendMessageWhileFormNotSuccess?: boolean;
	};
	socialSettings?: {
		view?: WidgetSocialView;
		items: IWidgetSocialItem[];
	};
	accessSettings?: IWidgetAccessSettings;
	analytics?: IWidgetAnalyticsSettings;
}

export interface ICrmConnectEntity {
	entity: 'leads' | 'contacts' | 'companies' | 'deals';
	id: number;
	owner: number;
	title: string;
	kanban_stage_id?: number;
}

export enum EQuickAnswerType {
	MESSENGER = 'messenger',
	MAIL = 'mail',
}

export enum EQuickAnswerMessageFormat {
	MARKDOWN = 'markdown',
	HTML = 'html',
	HTML_TEMPLATE = 'html_template',
}

export interface IQuickAnswer {
	name: string;
	message: string;
	availableForUsers: number[];
	availableInExternalLines: [];
	ownerId: number;
	portal: string;
	status: string;
	createdAt: number;
	updatedAt: number;
	id: string;
	isOutOfQuota?: boolean;
	type?: EQuickAnswerType;
	mailTheme?: string;
	attachmentFiles?: IFile[];
	messageFormat?: EQuickAnswerMessageFormat;
}

export interface IGetQuickAnswerParams {
	page?: number;
	availableInExternalLines?: number[];
	statuses?: string[];
	availableForUsers?: number[];
	list?: number | 'all';
	createdAt?: number[][];
	ownerId?: number[];
	boolean_operator?: 'AND' | 'OR';
	q?: string;
	includeOutOfQuota?: boolean;
	type?: EQuickAnswerType;
}

export interface ICreateQuickAnswerDTO {
	name: string;
	message?: string;
	availableForUsers?: number[];
	availableInExternalLines?: [];
	type?: 'messenger' | 'mail';
	mailTheme?: string;
	attachmentFiles?: IFile[];
	messageFormat?: EQuickAnswerMessageFormat;
}

export interface IRelatedChatItem {
	chatId: string;
	createdAt: number;
	createdBy: number;
	entityId: string;
	// 'task' or a crm entity code (table_name) of a smart object
	entityType: 'task' | (string & {});
	id: string;
	portal: string;
}

export interface IUserSettings {
	id: string;
	authUserId: number;
	isInternalMsgSoundEnabled: boolean;
	isExternalMsgSoundEnabled: boolean;
}

export interface IChatNote {
	id: string;
	chatId: string;
	text: string;
	authorId: number;
	createdAt: number;
	messageId?: string;
}

/** When a widget visitor counts as away, for the email fallback. */
export enum EVisitorAwayWhen {
	/** no open chat window in a visible tab */
	TAB_HIDDEN = 'tabHidden',
	/** no open chat window, wherever the tab is */
	CHAT_CLOSED = 'chatClosed',
	/** no page with the widget open */
	SITE_CLOSED = 'siteClosed',
}

/** Email fallback of a widget: replies the visitor missed go to their email. */
export interface IWidgetEmailFallback {
	widgetId: string;
	enabled: boolean;
	awayWhen: EVisitorAwayWhen;
	/** minutes a reply stays unread before it is emailed */
	delayMinutes: number;
	/** email-client mailbox the letters go from */
	mailboxId: number | null;
	mailboxEmail: string | null;
	/** the user the letters go out on behalf of (who turned the option on) */
	senderUserId: number | null;
	/** why the last letter failed, e.g. "Email client answered 403" */
	lastError: string | null;
}

export interface IUpdateWidgetEmailFallback {
	enabled: boolean;
	awayWhen?: EVisitorAwayWhen;
	/** 1–1440 */
	delayMinutes?: number;
	/** required when enabling */
	mailboxId?: number;
}

/** A widget client's rating of a closed chat. */
export interface IChatRating {
	/** 1–5 */
	score: number;
	/** plain text, at most 1000 characters */
	comment?: string;
	ratedAt: number;
	/** the chat closedAt this rating is for */
	closedAt: number;
	/** the chat members when it was rated */
	operatorIds: number[];
}

/** `meta.automatic_type` of a message an external line sent by itself (`meta.is_automatic`). */
export enum EAutomaticMessageType {
	WELCOME = 'welcome',
	RECEIVED = 'received',
	OFF_HOURS = 'offHours',
	CLOSED = 'closed',
}

export interface IAutoReplyMessage {
	enabled: boolean;
	/** at most 1000 characters; required when enabled */
	text?: string;
}

export interface IWorkingInterval {
	/** 0 = Sunday … 6 = Saturday */
	day: number;
	/** HH:mm */
	from: string;
	/** HH:mm or 24:00, exclusive, later than from */
	to: string;
}

export interface IHoliday {
	/** YYYY-MM-DD in the line timezone */
	date: string;
	name?: string;
}

export interface IUpdateAutoReplySettings {
	/** IANA timezone of the working hours and holidays */
	timezone: string;
	workingHours: {
		enabled: boolean;
		days: IWorkingInterval[];
	};
	/** up to 100 */
	holidays: IHoliday[];
	/** once per conversation, on the client's first message */
	received: IAutoReplyMessage;
	/** once per off period, on a client message outside working hours or on a holiday */
	offHours: IAutoReplyMessage;
	/** when an operator completes the chat */
	closed: IAutoReplyMessage;
}

/** Auto-replies of an external line (widget, Telegram, …). */
export interface IAutoReplySettings extends IUpdateAutoReplySettings {
	externalLineId: string;
}

export enum EScheduledMessageStatus {
	PENDING = 'pending',
	SENDING = 'sending',
	SENT = 'sent',
	FAILED = 'failed',
	CANCELLED = 'cancelled',
}

export enum EScheduledMessageError {
	CHAT_NOT_FOUND = 'chat_not_found',
	NO_ACCESS = 'no_access',
	AUTHOR_INACTIVE = 'author_inactive',
	SEND_FAILED = 'send_failed',
}

/** A message its author scheduled; only the author sees it. */
export interface IScheduledMessage {
	/** the sent message gets the same id */
	id: string;
	chatId: string;
	portal: string;
	authorId: number;
	message: string;
	attachedFiles: IFile[];
	parentMessage?: string;
	mentioned: number[];
	externalLine?: string;
	/** ms */
	sendAt: number;
	status: EScheduledMessageStatus;
	sentMessageId?: string;
	error?: EScheduledMessageError;
	createdAt: number;
	updatedAt: number;
}

export interface ICreateScheduledMessage {
	/** e.g. the entityId its files were uploaded with; generated when left out */
	id?: string;
	/** may be empty when attachedFiles are given */
	message?: string;
	attachedFiles?: IFile[];
	parentMessage?: string;
	mentioned?: number[];
	/** external chats: one of the chat's externalLines, the first one by default */
	externalLine?: string;
	/** ms, from 1 minute to 365 days from now */
	sendAt: number;
}

export type IUpdateScheduledMessage = Partial<Pick<ICreateScheduledMessage, 'message' | 'attachedFiles' | 'mentioned' | 'sendAt'>>;
