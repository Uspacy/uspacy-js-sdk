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
	// In cursor mode this must be a single status: 'active' | 'undistributed' | 'inactive'.
	externalStatuses?: IExternalChatStatus | string;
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
	};
	config?: {
		crmEntity: 'lead' | 'contact' | 'empty';
		predefinedFields: IPredefinedField[];
		fields: IFormField[];
		showForm: boolean;
		timeShowForm: ETimeFormShow;
		formWelcomeMessage: string;
		messageAfterFormSend: string;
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
