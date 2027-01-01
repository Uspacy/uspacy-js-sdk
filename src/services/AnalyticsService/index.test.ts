import 'reflect-metadata';

import { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

import { ConfigService } from '../../core/ConfigService';
import { HttpClient } from '../../core/HttpClient';
import { SessionService } from '../../core/SessionService';
import { SessionStorage } from '../../core/SessionStorage';
import { TokensService } from '../../core/TokensService';
import { AnalyticsService } from './index';

const PORTAL = 'https://portal.uspacy.test';
const PAGE = `${PORTAL}/analytics/reports/`;

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
// jwt-decode only reads the payload, so the signature doesn't matter here
const TOKEN = `${encode({ alg: 'HS256' })}.${encode({ exp: Math.floor(Date.now() / 1000) + 3600, domain: 'portal.uspacy.test' })}.signature`;

const setup = (token: string | null) => {
	const storageService = {
		getItem: async <T>(key: string) => (key === 'token' ? token : null) as T,
		setItem: async <T>(_: string, value: T) => value,
		removeItem: async () => undefined,
	};
	const config = new ConfigService({ storageService });
	const session = new SessionService(new SessionStorage(config));
	const http = new HttpClient(new TokensService(session, config), config, session);
	const { client } = http;
	const addresses: string[] = [];
	client.defaults.adapter = async (request: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
		// A browser resolves an address without a host against the open page
		addresses.push(new URL(client.getUri(request), PAGE).href);
		return { status: 200, statusText: '', data: {}, headers: {}, config: request };
	};
	return { service: new AnalyticsService(http), addresses };
};

describe('AnalyticsService', () => {
	it.each([
		['with a token', TOKEN],
		['without a token', null],
	])('asks the server and not the folder of the open page %s', async (_, token) => {
		const { service, addresses } = setup(token);

		await service.getAnalyticsReportList({ page: 1, list: 20 }, new AbortController().signal);
		await service.getGoalsList({ page: 1, list: 20 });
		await service.getDashboardsLists();
		await service.getAnalyticReport('7');

		expect(addresses).toEqual([
			`${PORTAL}/analytics-backend/v1/reports/?page=1&list=20`,
			`${PORTAL}/analytics-backend/v1/goals/?page=1&list=20`,
			`${PORTAL}/analytics-backend/v1/dashboards/`,
			`${PORTAL}/analytics-backend/v1/reports/7`,
		]);
	});
});
