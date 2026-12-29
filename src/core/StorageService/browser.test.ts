import { createInstance } from 'localforage';

import { BrowserStorageService } from './browser';

jest.mock('localforage', () => ({ createInstance: jest.fn((options) => ({ options, getItem: async () => options.storeName })) }));

describe('BrowserStorageService', () => {
	it('opens one localforage instance per store, however many services use it', async () => {
		const tokens = [new BrowserStorageService('tokens'), new BrowserStorageService('tokens'), new BrowserStorageService('tokens')];
		const notifications = new BrowserStorageService('notifications');

		expect(createInstance).toHaveBeenCalledTimes(2);
		expect(await Promise.all(tokens.map((storage) => storage.getItem('token')))).toEqual(['tokens', 'tokens', 'tokens']);
		expect(await notifications.getItem('token')).toBe('notifications');
	});

	it('does not share a store between databases', () => {
		(createInstance as jest.Mock).mockClear();
		new BrowserStorageService('tokens', 'Other');

		expect(createInstance).toHaveBeenCalledWith({ name: 'Other', storeName: 'tokens' });
	});
});
