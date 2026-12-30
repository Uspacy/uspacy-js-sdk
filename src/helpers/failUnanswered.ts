import { AxiosError, AxiosResponse } from 'axios';

/**
 * Status 0 is not an answer: Firefox 152+ ends the requests of a page that is being left with `loadend` alone,
 * and axios before 1.20 resolves them with an empty body. Fails such a response the way axios 1.20 does
 */
export const failUnanswered = <T>(response: AxiosResponse<T>): AxiosResponse<T> => {
	if (response.status === 0) throw new AxiosError('Request aborted', AxiosError.ECONNABORTED, response.config, response.request);
	return response;
};
