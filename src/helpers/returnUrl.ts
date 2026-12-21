// Top-level sections of container-frontend's pages/AppRoutes.tsx a user may come back to after login: keep in sync
const RETURN_URL_SECTIONS = [
	'analytics',
	'automations',
	'chat',
	'company',
	'connectflow',
	'crm',
	'crm-intelligence',
	'email',
	'entity',
	'error-payment',
	'flatris',
	'ibiz-billing',
	'marketing',
	'marketplace',
	'migration',
	'newsfeed',
	'nnv-widget',
	'oauth',
	'plan-and-payment',
	'profile',
	'settings',
	'sms',
	'sms-stage',
	'success-payment',
	'tariff-and-payment',
	'tasks',
	'trash',
	'u-approval',
	'vodafone-sms',
	'warehouse',
	'webhooks',
];

/**
 * sessionStorage key shared by container-frontend (writes it before it opens the login page)
 * and auth-frontend (reads it to redirect to the portal after login) on the same origin
 */
export const RETURN_URL_STORAGE_KEY = 'returnUrl';

const decodePath = (path: string): string | null => {
	try {
		return decodeURIComponent(path);
	} catch {
		return null;
	}
};

const isUnsafePath = (path: string) => path.includes('//') || path.includes('\\') || path.split('/').includes('..');

/**
 * Validate a page to return to after login: it is appended to `https://<portal>`, so only a path to one of
 * our own sections (with its own query) passes. The hash is dropped: tokens appended after it would not reach
 * the query string. Browsers resolve `%2e%2e` as `..`, so the decoded path is checked too
 * @param url page to return to
 * @returns the url without its hash, or null when it is not allowed
 */
export const getSafeReturnUrl = (url?: string | null): string | null => {
	const withoutHash = url?.split('#')[0];
	const path = withoutHash?.split('?')[0];
	if (!path || !/^\/[\w\-./~%]*$/.test(path)) return null;
	const decoded = decodePath(path);
	if (!decoded || isUnsafePath(path) || isUnsafePath(decoded)) return null;
	return RETURN_URL_SECTIONS.includes(decoded.split('/')[1]) ? withoutHash : null;
};

// Storage access throws when the browser blocks it: losing the page must not break the login
const withStorage = <T>(action: (storage: Storage) => T, fallback: T): T => {
	try {
		return action(sessionStorage);
	} catch {
		return fallback;
	}
};

/**
 * Forget the remembered page
 */
export const clearReturnUrl = () => withStorage((storage) => storage.removeItem(RETURN_URL_STORAGE_KEY), undefined);

/**
 * Remember the page to return to after login, or forget the previous one when this page is not allowed
 * @param pathname requested page
 */
export const saveReturnUrl = (pathname: string) => {
	const url = getSafeReturnUrl(pathname);
	if (!url) return clearReturnUrl();
	withStorage((storage) => storage.setItem(RETURN_URL_STORAGE_KEY, url), undefined);
};

const readReturnUrl = () => getSafeReturnUrl(withStorage((storage) => storage.getItem(RETURN_URL_STORAGE_KEY), null));

/**
 * Read the remembered page once: it is removed from the storage
 */
export const takeReturnUrl = (): string | null => {
	const url = readReturnUrl();
	clearReturnUrl();
	return url;
};

/**
 * Page to return to without removing it: `?returnUrl=` (links from the site) wins over the remembered page
 * @param searchParams query of the login page
 */
export const getReturnUrl = (searchParams: URLSearchParams): string => getSafeReturnUrl(searchParams.get('returnUrl')) || readReturnUrl() || '';
