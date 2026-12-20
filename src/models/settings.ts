export interface IInstalledApp {
	code: string;
	integration_token: string;
}

export interface IPortalSettings {
	nameFormat: string;
	lang: string;
	timeFormat: string;
	dateFormat: string;
	timezone: string;
	firstDay: string;
	country: string;
	phoneFormat: string;
	availableCurrencies: string[];
	defaultCurrency: string;
	weekends: string[];
	workhoursMode: string;
	workhours: {};
	themeCustomization: boolean;
	themeAccentColor: string;
	themeDecor: string;
	themeName: string;
	holidays: { id: number; date: string; name: string }[];
	logo: string;
	thumbnail: string;
	click2callUrl?: string;
	click2callEnabled?: boolean | null;
	installedApps: IInstalledApp[];
	hideFiredEmployees?: boolean;
	/**
	 * users of the portal can sign in only with Google; owners and admins change it
	 */
	passwordSignInDisabled?: boolean;
}
