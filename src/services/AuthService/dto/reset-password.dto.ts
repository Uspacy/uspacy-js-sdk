/**
 * @param email user email
 * @param password user password
 * @param token token from recover link
 * @param logoutInstalledApps disconnect the apps the user installed, on every portal; the server keeps them when this is not sent
 */
export interface IResetPassordDto {
	email: string;
	password: string;
	token: string;
	logoutInstalledApps?: boolean;
}
