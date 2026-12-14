import { Resend } from 'resend';
export type OtpType = 'sign-in' | 'email-verification' | 'forget-password' | 'change-email';

const subjectMail: Record<OtpType, string> = {
	'sign-in': 'Kode Verifikasi Masuk',
	'email-verification': 'Verifikasi Alamat Email',
	'forget-password': 'Setel Ulang Kata Sandi',
	'change-email': 'Ubah Alamat Email'
};

const actionText: Record<OtpType, string> = {
	'sign-in': 'masuk ke akun Anda',
	'email-verification': 'memverifikasi email Anda',
	'forget-password': 'menyetel ulang kata sandi Anda',
	'change-email': 'mengubah email Anda'
};

export const sendVerificationOTP = async ({
	email,
	otp,
	type
}: {
	email: string;
	otp: string;
	type: OtpType;
}) => {
	const subject = subjectMail[type] || 'Kode OTP Verifikasi';
	const action = actionText[type] || 'melakukan verifikasi';
	// console.log({ subject, otp, type, email });
	// return;
	if (process.env.RESEND_API_KEY) {
		const resend = new Resend(process.env.RESEND_API_KEY);
		const senderEmail = process.env.RESEND_SENDER_EMAIL || 'onboarding@resend.dev';
		resend.emails
			.send({
				to: email,
				// from: ,
				from: senderEmail,
				subject,
				html: `
<div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 8px;">
	<h2 style="font-size: 20px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">Kode Verifikasi OTP</h2>
	<p style="font-size: 14px; color: #64748b; line-height: 1.5; margin-bottom: 24px;">
		Gunakan kode di bawah ini untuk ${action}:
	</p>
	<div style="font-size: 32px; font-weight: 800; letter-spacing: 6px; padding: 16px; background-color: #f8fafc; border-radius: 6px; text-align: center; color: #0f172a; border: 1px solid #e2e8f0; margin-bottom: 24px;">
		${otp}
	</div>
	<p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin-bottom: 8px;">
		Kode ini berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.
	</p>
	<p style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
		Jika Anda tidak meminta kode ini, silakan abaikan email ini secara aman.
	</p>
</div>
`
			})
			.catch((error) => {
				console.error(`[Resend] Gagal mengirim OTP email ke ${email}:`, error);
			});
	}
};
