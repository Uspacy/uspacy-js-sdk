import 'reflect-metadata';

const API_URL = '/crm/v1/entities/deals';

const later = (run: () => void) => setImmediate(run);

// Just enough of IndexedDB for localforage: a database without tokens, or one that fails to open
const fakeIndexedDB = (opens: boolean) => {
	const transaction = () => {
		const tx = {
			oncomplete: () => undefined,
			objectStore: () => ({
				get: () => {
					const read = { result: undefined, onsuccess: () => undefined };
					later(() => read.onsuccess());
					return read;
				},
				delete: () => later(() => tx.oncomplete()),
			}),
		};
		return tx;
	};
	return {
		open: () => {
			const request = {
				result: { version: 2, objectStoreNames: { contains: () => true }, transaction },
				error: new Error('Internal error opening backing store for indexedDB.open.'),
				onsuccess: () => undefined,
				onerror: undefined as (event: object) => void,
			};
			later(() => (opens ? request.onsuccess() : request.onerror({ preventDefault: () => undefined })));
			return request;
		},
	};
};

const fakeLocalStorage = () => {
	const items: Record<string, string> = {};
	return {
		getItem: (key: string) => items[key] ?? null,
		setItem: (key: string, value: string) => void (items[key] = value),
		removeItem: (key: string) => void delete items[key],
		key: (index: number) => Object.keys(items)[index],
		get length() {
			return Object.keys(items).length;
		},
	};
};

const setup = (indexedDBOpens: boolean) => {
	const indexedDB = fakeIndexedDB(indexedDBOpens);
	const location = { hostname: 'portal.uspacy.test', origin: 'https://portal.uspacy.test', reload: () => undefined };
	Object.assign(globalThis, { indexedDB, IDBKeyRange: {}, localStorage: fakeLocalStorage(), window: { indexedDB, location } });

	const session = {
		remember: true,
		setRememberSession: () => undefined,
		removeRememberSession() {
			this.remember = false;
		},
		isSetRememberSession() {
			return this.remember;
		},
	};
	let client: import('axios').AxiosInstance;
	jest.isolateModules(() => {
		const { ConfigService } = require('../ConfigService');
		const { SessionStorage } = require('../SessionStorage');
		const { SessionService } = require('../SessionService');
		const { TokensService } = require('../TokensService');
		const { HttpClient } = require('../HttpClient');
		const config = new ConfigService({ sessionStorageService: session });
		const sessionService = new SessionService(new SessionStorage(config));
		client = new HttpClient(new TokensService(sessionService, config), config, sessionService).client;
	});
	client.defaults.adapter = async (config) => {
		const { AxiosError } = require('axios');
		const response = { status: 401, data: {}, statusText: '', headers: {}, config };
		throw new AxiosError('Request failed with status code 401', AxiosError.ERR_BAD_REQUEST, config, {}, response);
	};
	return { client, session };
};

// The page reload after a sign-out waits on a timer
beforeEach(() => jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] }));

afterEach(() => {
	jest.useRealTimers();
	['indexedDB', 'IDBKeyRange', 'localStorage', 'window'].forEach((key) => delete globalThis[key]);
});

describe('a session whose tokens are not in the storage', () => {
	it('is over when IndexedDB answers that there are none', async () => {
		const { client, session } = setup(true);

		await expect(client.get(API_URL)).rejects.toBeDefined();
		expect(session.remember).toBe(false);
	});

	it('is kept when IndexedDB did not open and localforage reads localStorage instead', async () => {
		const { client, session } = setup(false);

		await expect(client.get(API_URL)).rejects.toBeDefined();
		expect(session.remember).toBe(true);
	});
});
