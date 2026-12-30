import { createInstance } from 'localforage';

// One instance per store: localforage hangs if one instance reconnects while another one of the same database is starting
const tables = new Map<string, LocalForage>();

const getTable = (name: string, storeName: string): LocalForage => {
	const key = `${name}/${storeName}`;
	if (!tables.has(key)) tables.set(key, createInstance({ name, storeName }));
	return tables.get(key);
};

/**
 * Default browser storage service
 */
export class BrowserStorageService {
	private table: LocalForage;
	constructor(
		private storeName: string,
		private name = 'Uspacy',
	) {
		this.table = getTable(this.name, this.storeName);
	}

	setItem<T>(key: string, value: T) {
		return this.table.setItem<T>(key, value);
	}

	getItem<T>(key: string) {
		return this.table.getItem<T>(key);
	}

	removeItem(key: string) {
		return this.table.removeItem(key);
	}

	/**
	 * IndexedDB did not open, and localforage works with localStorage until the page is reloaded
	 */
	isFallback() {
		return this.table.driver() !== this.table.INDEXEDDB;
	}
}
