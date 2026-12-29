/**
 * @param email user email
 * @param password user password
 * @param token token from recover link
 * @param logoutInstalledApps end the sessions of apps that act as this user; the server keeps them when this is not sent.
 * An app with its own client credentials can sign in again
 */
export interface IResetPassordDto {
	email: string;
	password: string;
	token: string;
	logoutInstalledApps?: boolean;
}
