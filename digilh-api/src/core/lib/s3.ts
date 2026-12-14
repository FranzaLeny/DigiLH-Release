import {
	DeleteObjectCommand,
	HeadObjectCommand,
	PutObjectCommand,
	S3Client
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const createS3Client = () =>
	new S3Client({
		region: 'auto',
		endpoint: process.env.STORAGE_API_ENDPOINT,
		credentials: {
			accessKeyId: process.env.STORAGE_ACCESS_KEY_ID || '',
			secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY || ''
		}
	});

export const getPublicUrl = (key: string) => {
	const baseUrl = process.env.STORAGE_BASE_URL || '';

	// Hapus semua '/' di bagian akhir baseUrl
	const cleanBaseUrl = baseUrl.replace(/\/+$/, '');

	// Hapus semua '/' di bagian awal key
	const cleanKey = key.replace(/^\/+/, '');

	return `${cleanBaseUrl}/${cleanKey}`;
};

export interface DeleteFileParams {
	key: string;
	bucket?: string;
}

export const deleteFile = async (params: DeleteFileParams) => {
	const { key, bucket = process.env.STORAGE_BUCKET || '' } = params;

	const client = createS3Client();
	const command = new DeleteObjectCommand({ Bucket: bucket, Key: key });
	await client.send(command);
};

export interface PresignedPostParams {
	key: string;
	contentType: string;
	contentLength: number;
	bucket?: string;
	expiresIn?: number;
	metadata?: Record<string, string>;
	contentDisposition?: string;
}

export const generatePresignedUrl = async (params: PresignedPostParams) => {
	const {
		key,
		contentType,
		contentLength,
		bucket = process.env.STORAGE_BUCKET || '',
		expiresIn = 300,
		metadata,
		contentDisposition
	} = params;
	const client = createS3Client();

	const command = new PutObjectCommand({
		Bucket: bucket,
		Key: key,
		ContentType: contentType,
		ContentLength: contentLength,
		...(metadata ? { Metadata: metadata } : {}),
		...(contentDisposition ? { ContentDisposition: contentDisposition } : {})
	});

	const url = await getSignedUrl(client, command, { expiresIn });

	return { url };
};

export interface CheckFileParams {
	key: string;
	bucket?: string;
}

export const checkFileExists = async (params: CheckFileParams): Promise<boolean> => {
	const { key, bucket = process.env.STORAGE_BUCKET || '' } = params;
	const client = createS3Client();
	const command = new HeadObjectCommand({ Bucket: bucket, Key: key });

	try {
		await client.send(command);
		return true;
	} catch (error: unknown) {
		// @ts-expect-error
		if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
			return false;
		}
		throw error;
	}
};
