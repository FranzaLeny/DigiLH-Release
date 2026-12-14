// POST https://sipd-ri.kemendagri.go.id/api/auth/auth/login
export type LoginSipdPayload = {
	username: string;
	id_daerah: number;
	password: string;
	tahun: number;
};
// POST https://sipd-ri.kemendagri.go.id/api/auth/auth/login
export type LoginSipdResponse = { token: string; refresh_token: string };

// GET https://sipd-ri.kemendagri.go.id/api/master/user/getuserbytoken
export interface UserByTokenSipdPayload {
	id_daerah: number;
	id_user: number;
	id_level: number;
}

// GET https://sipd-ri.kemendagri.go.id/api/master/user/getuserbytoken
export type UserByTokenSipd = {
	address: Address;
	authToken?: string;
	communication: Communication;
	companyName: string;
	doubleJob: number;
	email: string;
	emailSettings: EmailSettings;
	firstname: string;
	fullname: string;
	id_prop: number;
	id: number;
	is_prop: number;
	kode_skpd: string;
	language: string;
	lastname: string;
	nama_daerah: string;
	occupation: string;
	phone: string;
	pic: string;
	profile: number;
	refreshToken: string;
	roles: number;
	securityRole: string;
	setwRoles: boolean;
	skpd: string;
	skpdList: string;
	socialNetworks: SocialNetworks;
	timeZone: string;
	unit: number;
	updatesFromKeenthemes: UpdatesFromKeenthemes;
	username: string;
	website: string;
};

type SocialNetworks = { facebook: string; instagram: string; linkedIn: string; twitter: string };

type UpdatesFromKeenthemes = {
	newsAboutKeenthemesProductsAndFeatureUpdates: boolean;
	newsAboutMetronicOnPartnerProductsAndOtherServices: boolean;
	thingsYouMissedSindeYouLastLoggedIntoKeen: boolean;
	tipsOnGettingMoreOutOfKeen: boolean;
	tipsOnMetronicBusinessProducts: boolean;
};

type EmailSettings = {
	activityRelatesEmail: ActivityRelatesEmail;
	emailNotification: boolean;
	sendCopyToPersonalEmail: boolean;
};

type ActivityRelatesEmail = {
	memberRegistration: boolean;
	newMembershipApproval: boolean;
	someoneAddsYouAsAsAConnection: boolean;
	uponNewOrder: boolean;
	youAreSentADirectMessage: boolean;
	youHaveNewNotifications: boolean;
};

type Communication = { email: boolean; phone: boolean; sms: boolean };

type Address = { addressLine: string; city: string; postCode: string; state: string };
