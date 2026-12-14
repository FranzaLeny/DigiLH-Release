import {
	_default,
	enum as _enum,
	array,
	boolean,
	email,
	type input,
	maxLength,
	minLength,
	nullable,
	number,
	object,
	type output,
	partial,
	refine,
	regex,
	string,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { STATUS } from '@/shared/constants/status';
import { zTahunEnum } from '@/shared/utils/validation/enum';
import { messages } from '@/shared/utils/validation/messages';
import { roles } from './auth-access';

const messagePassword = {
	error:
		'Kata sandi minimal 8 karakter, minimal satu huruf kecil, satu huruf besar, satu angka dan satu simbol'
};
const passwordValidation = string(messagePassword).check(
	trim(),
	minLength(8, messagePassword),
	regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])[A-Za-z\d\S]{8,}$/, messagePassword)
);
// const passwordValidation = string(messagePassword);
const messageConfirmPassword = { error: 'Konfirmasi kata sandi tidak sama dengan kata sandi baru' };

const ROLES = Object.keys(roles) as Role[];
const roleSchema = _enum(ROLES);

const UserFields = {
	name: string(messages.string).check(
		trim(),
		minLength(1, messages.string),
		maxLength(127, messages.maxLength(127))
	),
	email: email(messages.email),
	password: passwordValidation,
	role: union([roleSchema, array(roleSchema)]),
	status: number(messages.number),
	username: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.string),
			maxLength(31, messages.maxLength(31))
		)
	),
	displayUsername: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.string),
			maxLength(31, messages.maxLength(31))
		)
	)
};

export const SigninSchema = object({
	password: string({ error: 'Harus berupa alfanumerik' }).check(
		trim(),
		minLength(1, { error: 'Tidak boleh kosong' })
	),
	tahun: zTahunEnum(),
	identifier: string(messages.string).check(trim(), minLength(1, messages.string)),
	rememberMe: boolean()
});

export const UpdatePasswordSchema = object({
	confirmPassword: string(messageConfirmPassword).check(
		trim(),
		minLength(8, messageConfirmPassword)
	),
	newPassword: passwordValidation,
	currentPassword: string().check(trim(), minLength(1))
}).check(
	refine(({ confirmPassword, newPassword }) => confirmPassword === newPassword, {
		message: messageConfirmPassword.error,
		path: ['confirmPassword']
	})
);

export const UpdateEmailSchema = object({ newEmail: email(messages.email) });

export const UpdateProfileSchema = object({
	name: UserFields.name,
	displayUsername: UserFields.displayUsername,
	username: UserFields.username
});

export type InputUpdateProfileSchema = input<typeof UpdateProfileSchema>;
export type OutputUpdateProfileSchema = output<typeof UpdateProfileSchema>;

export type InputUpdatePasswordSchema = input<typeof UpdatePasswordSchema>;
export type OutputUpdatePasswordSchema = output<typeof UpdatePasswordSchema>;

export type InputUpdateEmailSchema = input<typeof UpdateEmailSchema>;
export type OutputUpdateEmailSchema = output<typeof UpdateEmailSchema>;

export type InputSigninSchema = input<typeof SigninSchema>;
export type OutputSigninSchema = output<typeof SigninSchema>;

export const UserCreateSchema = object({
	...UserFields,
	role: _default(UserFields.role, ROLES[0]),
	status: _default(UserFields.status, STATUS.ACTIVE),
	username: _default(UserFields.username, null),
	displayUsername: _default(UserFields.displayUsername, null)
});

export const UserUpdateSchema = partial(
	object({
		name: UserFields.name,
		username: UserFields.username,
		displayUsername: UserFields.displayUsername,
		email: UserFields.email,
		role: UserFields.role,
		emailVerified: boolean()
	})
);

export const UserPegawaiSchema = object({ pegawaiId: uuidv7(messages.uuid) });

export type InputUserCreateSchema = input<typeof UserCreateSchema>;
export type OutputUserCreateSchema = output<typeof UserCreateSchema>;
export type InputUserUpdateSchema = input<typeof UserUpdateSchema>;
export type OutputUserUpdateSchema = output<typeof UserUpdateSchema>;

export const RequestOtpSchema = object({ email: email(messages.email) });

export const ResetPasswordSchema = object({
	email: email(messages.email),
	otp: string({ error: 'OTP harus diisi' }).check(
		trim(),
		minLength(6, { error: 'OTP harus 6 digit' }),
		maxLength(6, { error: 'OTP harus 6 digit' })
	),
	newPassword: passwordValidation,
	confirmPassword: string(messageConfirmPassword).check(trim(), minLength(8, messageConfirmPassword))
}).check(
	refine(({ confirmPassword, newPassword }) => confirmPassword === newPassword, {
		message: messageConfirmPassword.error,
		path: ['confirmPassword']
	})
);

export type InputRequestOtpSchema = input<typeof RequestOtpSchema>;
export type OutputRequestOtpSchema = output<typeof RequestOtpSchema>;

export type InputResetPasswordSchema = input<typeof ResetPasswordSchema>;
export type OutputResetPasswordSchema = output<typeof ResetPasswordSchema>;

export const VerifyEmailSchema = object({
	newEmail: email(messages.email),
	otp: string({ error: 'OTP harus berupa teks' }).check(
		minLength(6, { error: 'OTP harus 6 digit' }),
		maxLength(6, { error: 'OTP harus 6 digit' })
	)
});

export type InputVerifyEmailSchema = input<typeof VerifyEmailSchema>;
export type OutputVerifyEmailSchema = output<typeof VerifyEmailSchema>;
