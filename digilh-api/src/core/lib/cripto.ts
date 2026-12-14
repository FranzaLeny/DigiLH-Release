import { createVerify } from 'node:crypto';

interface VerifyPayloadSignature<T> {
	payload: T;
	signature?: string;
	publicKey?: string;
}

export const verifyPayloadSignature = <T>(params: VerifyPayloadSignature<T>): boolean => {
	const { payload, signature, publicKey } = params;
	if (!signature || !publicKey) {
		return false;
	}
	try {
		const verify = createVerify('SHA256');
		verify.update(JSON.stringify(payload));
		return verify.verify(publicKey, signature, 'base64');
	} catch {
		return false;
	}
};
