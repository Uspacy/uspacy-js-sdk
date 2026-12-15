/* eslint-disable @typescript-eslint/no-explicit-any */
import { EntityType } from './entity';
import { FieldTypes, IField } from './field';

export type FormFieldCode =
	| 'title'
	| 'email'
	| 'phone'
	| 'logo'
	| 'header'
	| 'subheader'
	| 'privacyPolicy'
	| 'submitButton'
	| 'companyLogo'
	| 'banner'
	| 'divider'
	| (string & {});

export interface IFormField {
	fieldCode: FormFieldCode;
	type: FieldTypes;
	order?: number;
	label: string;
	hint: string;
	placeholder: string;
	field?: Partial<IField> & { entity: EntityType };
	selected?: boolean;
	required?: boolean;
	secondHintText?: string;
	multiple?: boolean;
	// widget only: multiplicity is disabled in the widget form, the entity field stays multiple
	disableMultiple?: boolean;
	localFieldCounter?: number;
}

export interface IFormOther {
	fieldCode: FormFieldCode;
	isOther?: boolean;
	order?: number;
	ico?: any;
	value?: string;
	previewTitle?: string;
	selected?: boolean;
	formLogoValue?: string;
	formLogoColor?: string;
	isOutsideSort?: boolean;
	privacyPolicySettings?: {
		value: string;
		required: boolean;
		defaultCheck: boolean;
		color: string;
	};
	buttonSettings?: {
		text: string;
		showIco: boolean;
		ico: string;
		background: string;
	};
}

export interface IFormAfterSubmit {
	showMessage: boolean;
	fields: IFormOther[];
	redirectUrl: string | null;
	timeBeforeRedirect: number | null;
}

export interface IFormDesign {
	generalColors: {
		pageBg: string;
		pageBgImage?: string;
		pageBgImageName?: string;
		formBg: string | null;
	};
	button: {
		style: 'contained' | 'outlined' | 'text';
		borderRadius: number;
		size: 'small' | 'medium' | 'large';
		textSize: number;
		textLetterSpacing: 'standard' | 'wide';
	};
	fields: {
		style: 'outlined' | 'standard';
		borderRadius: number;
		size: 'small' | 'medium';
		textSize: number;
		hideFieldLabel: boolean;
	};
	additional: {
		formPosition: 'top' | 'center';
		showUspacyBrand: boolean;
	};
	otherSettings?: {
		logoIsInTheFormHeader: boolean;
		currenciesOptions?: string[];
	};
}

export interface IPredefinedField {
	type: string;
	value: any;
	multiple?: boolean;
}

export interface IFormQueryParam {
	fieldCode: string;
	queryParamName: string;
	isPredefined?: boolean;
	fieldItemName?: string;
	// type and multiple of a hidden field: it is not in the form or predefinedFields, the public form prepares the value by them
	fieldType?: FieldTypes;
	multiple?: boolean;
}

export enum EFormLanguageMode {
	// the language of the portal (space) the form was configured in
	SPACE = 'space',
	// the language of the visitor's browser
	BROWSER = 'browser',
}

export interface IFormLanguage {
	mode: EFormLanguageMode;
	// portal language code, used when mode is `space`
	lng?: string;
}

export interface IFormRecaptchaSettings {
	enabled: boolean;
	siteKey?: string;
	// returned only to the form owner, never written to the public form files
	secretKey?: string;
}

export interface IFormHoneypotSettings {
	enabled: boolean;
	// submits faster than this (seconds, 1..60, default 3) are dropped as bots
	minFillSeconds?: number;
}

export interface IFormEmailDomainsSettings {
	enabled: boolean;
	mode?: 'block';
	// lowercase domains; a domain also blocks its subdomains
	blocked?: string[];
}

export interface IFormSpamProtection {
	recaptcha?: IFormRecaptchaSettings;
	honeypot?: IFormHoneypotSettings;
	emailDomains?: IFormEmailDomainsSettings;
}

export interface IForm {
	id?: string;
	name: string;
	active: boolean;
	config: {
		crmEntity: 'lead' | 'contact' | string;
		predefinedFields: IPredefinedField[];
		fields: IFormField[];
		other: IFormOther[];
		after?: IFormAfterSubmit;
		design?: IFormDesign;
		queryParams?: IFormQueryParam[];
		language?: IFormLanguage;
		spamProtection?: IFormSpamProtection;
	};
	creared_at?: number;
	updated_at?: number;
	entryPoint?: string;
	portal?: string;
	type?: string;
	userId?: number;
}
