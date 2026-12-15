import { injectable } from 'tsyringe';

import { HttpClient } from '../../core/HttpClient';
import {
	FetchMessagesRequest,
	GoToMessageRequest,
	IChat,
	IChatNote,
	ICreateQuickAnswerDTO,
	ICreateWidgetData,
	ICursorPaginatedChats,
	IFetchChatsParams,
	IGetQuickAnswerParams,
	IQuickAnswer,
	IRelatedChatItem,
	IUserSettings,
} from '../../models/messenger';
import { ITask } from '../../models/tasks';

/**
 * Messenger service
 */
@injectable()
export class MessengerService {
	private namespace = '/messenger/v1';
	constructor(private readonly httpClient: HttpClient) {}

	/**
	 * Get chats
	 * @returns list of chats
	 */
	async getChats(props: IFetchChatsParams) {
		return this.httpClient.client.get<IChat[]>(`${this.namespace}/chats`, {
			params: { ...props },
		});
	}

	/**
	 * Get a cursor (keyset) paginated page of external chats for one status bucket.
	 * Hits the same `/chats` endpoint but engages cursor mode (`cursor`/`limit` present)
	 * and returns ICursorPaginatedChats: `{ pinned?, data, nextCursor, hasNext }`.
	 * Pass `externalStatuses` as a single status ('active' | 'undistributed' | 'inactive').
	 * Omit `cursor` for the first page (which also returns the `pinned` block).
	 */
	async getExternalChatsPage(props: IFetchChatsParams) {
		return this.httpClient.client.get<ICursorPaginatedChats>(`${this.namespace}/chats`, {
			// `type` set last so a caller-supplied `type` (incl. explicit undefined) can't override it.
			params: { ...props, type: 'EXTERNAL' },
		});
	}

	/**
	 * Get messages
	 * @param chatId chat id
	 * @param limit fetch messages count
	 * @param lastTimestamp for :id urlParams
	 * @param firstTimestamp for :id urlParams
	 * @returns list of messages for chat
	 */
	async getMessages(props: FetchMessagesRequest) {
		return this.httpClient.client.get(`${this.namespace}/messages/`, {
			params: { ...props },
		});
	}

	/**
	 * Go to message
	 * @param id message id
	 * @returns out message ( and 10 next and 10 previous messages if we don't have our message in store )
	 */
	async goToMessage({ id }: GoToMessageRequest) {
		return this.httpClient.client.get(`${this.namespace}/messages/${id}/goToMessage/`);
	}

	/**
	 * Get pinned messages
	 * @param chatId chat id
	 * @returns pinned messages for chat
	 */
	async getPinnedMessages(chatId: IChat['id']) {
		return this.httpClient.client.get(`${this.namespace}/messages/getPinnedMessages/`, {
			params: { chatId },
		});
	}

	/**
	 * readAllMessages
	 * @param chatId chat id
	 */
	async readAllMessages(chatId: IChat['id']) {
		return this.httpClient.client.post(`${this.namespace}/messages/readAll/`, { chatId });
	}

	/**
	 * create widget
	 * @param data create widget payload
	 * @returns created widget data
	 */
	createWidget(data: ICreateWidgetData) {
		return this.httpClient.client.post(`${this.namespace}/widgets`, data);
	}

	/**
	 * create widget
	 * @param data create widget payload
	 * @returns created widget data
	 */
	getWidgets(limit?: number, page?: number) {
		return this.httpClient.client.get(`${this.namespace}/widgets`, { params: { limit, page } });
	}

	/**
	 * delete widget
	 * @param id widget id
	 */
	deleteWidgets(id: ICreateWidgetData['id']) {
		return this.httpClient.client.delete(`${this.namespace}/widgets/${id}`);
	}

	/**
	 * update widget
	 * @param data update widget payload
	 * @returns updated widget data
	 */
	updateWidget(data: ICreateWidgetData) {
		return this.httpClient.client.patch(`${this.namespace}/widgets/${data.id}`, data);
	}

	/**
	 * get quick answers
	 * @returns list of quick answers
	 */
	getQuickAnswers(reqParams: IGetQuickAnswerParams) {
		return this.httpClient.client.get(`${this.namespace}/quick-replies`, {
			params: { ...reqParams },
		});
	}

	/**
	 * get quick answer by id
	 * @returns quick answer
	 */
	getQuickAnswerById(id: string): Promise<{ data: IQuickAnswer }> {
		return this.httpClient.client.get(`${this.namespace}/quick-replies/${id}`);
	}

	/**
	 * create quick answer
	 * @returns created quick answer
	 */
	createQuickAnswer(data: ICreateQuickAnswerDTO) {
		return this.httpClient.client.post(`${this.namespace}/quick-replies`, data);
	}

	/**
	 * update quick answer
	 * @returns updated quick answer
	 */
	updateQuickAnswer(id: string, data: Partial<IQuickAnswer>): Promise<{ data: IQuickAnswer }> {
		return this.httpClient.client.patch(`${this.namespace}/quick-replies/${id}`, data);
	}

	/**
	 * update status
	 * @returns updated quick answer
	 */
	updateQuickAnswerStatus(id: string, status: string): Promise<{ data: IQuickAnswer }> {
		return this.httpClient.client.patch(`${this.namespace}/quick-replies/${id}/status/${status}`);
	}

	/**
	 * delete quick answer
	 */
	deleteQuickAnswer(id: string) {
		return this.httpClient.client.delete(`${this.namespace}/quick-replies/${id}`);
	}

	/**
	 * get chat relations
	 * @param chatId chat id
	 * @param entityType type of related entities: 'task' by default, a crm entity code, null for every type
	 * @returns list of related entities
	 */
	getChatRelations({
		chatId,
		entityType = 'task',
	}: {
		chatId: IChat['id'];
		entityType?: IRelatedChatItem['entityType'] | null;
	}): Promise<{ data: IRelatedChatItem[] }> {
		return this.httpClient.client.get(`${this.namespace}/chat-entity-relations`, {
			params: { chatId, ...(entityType !== null && { entityType }) },
		});
	}

	/**
	 * get task relations
	 * @param entityId task id
	 * @returns list of related chats
	 */
	getTaskRelations(props: { entityId: ITask['id'] }): Promise<{ data: IChat[] }> {
		return this.httpClient.client.get(`${this.namespace}/chat-entity-relations/chats-by-entity`, {
			params: { ...props, entityType: 'task' },
		});
	}

	/**
	 * create chat relation
	 * @param chatId chat id
	 * @param entityId related entity id
	 * @param entityType type of the related entity: 'task' by default or a crm entity code
	 * @returns created relation
	 */
	createChatRelation({
		chatId,
		entityId,
		entityType = 'task',
	}: {
		chatId: IChat['id'];
		entityId: ITask['id'] | number;
		entityType?: IRelatedChatItem['entityType'];
	}): Promise<{ data: IRelatedChatItem }> {
		return this.httpClient.client.post(`${this.namespace}/chat-entity-relations`, {
			chatId,
			entityId: String(entityId),
			entityType,
		});
	}

	// /chat-entity-relations/by-entity?entityType=task&entityId=123
	/**
	 * delete chat relation
	 * @param chatId chat id
	 * @param entityId related entity id
	 * @param entityType type of the related entity: 'task' by default or a crm entity code
	 */
	deleteChatRelation({
		chatId,
		entityId,
		entityType = 'task',
	}: {
		chatId: IChat['id'];
		entityId: ITask['id'] | number;
		entityType?: IRelatedChatItem['entityType'];
	}): Promise<{ data: IRelatedChatItem }> {
		return this.httpClient.client.delete(`${this.namespace}/chat-entity-relations/by-entity`, {
			params: {
				chatId,
				entityId: String(entityId),
				entityType,
			},
		});
	}

	/**
	 * get users settings
	 * @returns users settings
	 */
	getSettings(): Promise<{ data: IUserSettings }> {
		return this.httpClient.client.get(`${this.namespace}/user-settings`);
	}

	/**
	 * update users settings
	 * @param settings new settings
	 * @returns updated users settings
	 */
	updateSettings(settings: Partial<Omit<IUserSettings, 'authUserId'>>): Promise<{ data: IUserSettings }> {
		return this.httpClient.client.patch(`${this.namespace}/user-settings`, settings);
	}

	/**
	 * get notes for chat
	 * @param chatId chat id
	 * @returns list of notes for chat
	 */
	getChatNotes(chatId: IChat['id']): Promise<{ data: IChatNote[] }> {
		return this.httpClient.client.get(`${this.namespace}/notes`, {
			params: { chatId },
		});
	}

	/**
	 * create note for chat
	 * @param chatId chat id
	 * @param text note text
	 * @returns created note
	 */
	createChatNote(chatId: IChat['id'], text: string): Promise<{ data: IChatNote }> {
		return this.httpClient.client.post(`${this.namespace}/notes`, { chatId, text });
	}

	/**
	 * delete note for chat
	 * @param noteId note id
	 * @returns deleted note
	 */
	deleteChatNote(noteId: IChatNote['id']): Promise<{ data: IChatNote }> {
		return this.httpClient.client.delete(`${this.namespace}/notes/${noteId}`);
	}

	/**
	 * update note for chat
	 * @param noteId note id
	 * @param text new note text
	 * @returns updated note
	 */
	updateChatNote(noteId: IChatNote['id'], text: string): Promise<{ data: IChatNote }> {
		return this.httpClient.client.patch(`${this.namespace}/notes/${noteId}`, { text });
	}
}
