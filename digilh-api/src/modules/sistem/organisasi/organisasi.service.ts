import db, { type DbTransaction } from '@core/lib/db';
import { AppError, resolveOrThrow } from '@core/utils/error';

import type {
	OrganisasiDetail,
	OrganisasiRow,
	OrganisasiUpdateInput,
	SubOrganisasiCreateInput,
	SubOrganisasiRow,
	SubOrganisasiUpdateInput
} from './organisasi.model';
import {
	acquireOrganisasiSingletonLock,
	deleteSubOrganisasi as deleteSubOrganisasiRepo,
	findFirstOrganisasi,
	findSubOrganisasiById,
	findSubOrganisasiList,
	insertOrganisasi,
	insertSubOrganisasi as insertSubOrganisasiRepo,
	updateOrganisasi as updateOrganisasiRepo,
	updateSubOrganisasi as updateSubOrganisasiRepo
} from './organisasi.repository';

const DEFAULT_ORGANISASI_PAYLOAD = {
	nama: 'Nama Organisasi',
	singkatan: 'Singkat',
	deskripsi: 'Deskripsi Organisasi.',
	visi: 'Visi Organisasi',
	misi: ['Misi 1 Organisasi', 'Misi 2 Organisasi.'],
	pengumuman: 'Pengumuman',
	alamatJalan: 'Nama Jalan Organisasi',
	desaKel: 'Lewoleba Tengah',
	kecamatan: 'Nubatukan',
	kabupatenKota: 'Lembata',
	provinsi: 'Nusa Tenggara Timur',
	kodePos: '86611',
	notelp: '(0383) 2343335',
	whatsapp: '6281234567890',
	email: 'dinaslingkunganhidup2016@gmail.com',
	logoUrl: '/images/logo/app-logo.webp',
	facebookUrl: 'https://facebook.com/dlhlembata',
	instagramUrl: 'https://instagram.com/dlhlembata',
	youtubeUrl: 'https://youtube.com/@dlhlembata',
	twitterUrl: 'https://twitter.com/dlhlembata',
	heroBannerUrl: '/images/landing/hero-lembata.webp',
	heroTitle: 'Dinas Lingkungan Hidup Kabupaten Lembata',
	heroDeskripsi: 'Aksi Nyata untuk Lembata Lestari, Jaga Bumi Lomblen Hari Ini dan Nanti.',
	latitude: '-8.392526772110958',
	longitude: '123.41397774603502',
	mapUrl: 'https://maps.google.com/?q=-8.392526772110958,123.41397774603502'
};

const ensureOrganisasiInTx = async (tx: DbTransaction): Promise<OrganisasiDetail> => {
	const existing = await findFirstOrganisasi({ client: tx });
	if (existing) return existing;

	await acquireOrganisasiSingletonLock({ client: tx });
	const rechecked = await findFirstOrganisasi({ client: tx });
	if (rechecked) return rechecked;

	await insertOrganisasi({ data: DEFAULT_ORGANISASI_PAYLOAD, client: tx });
	return resolveOrThrow(() => findFirstOrganisasi({ client: tx }), {
		notFoundMessage: 'Data profil organisasi tidak ditemukan.'
	});
};

export const getOrganisasi = async (): Promise<OrganisasiDetail> => {
	const existing = await findFirstOrganisasi();
	if (!existing) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Data profil organisasi tidak ditemukan.'
		});
	}
	return existing;
};

export const updateOrganisasi = async (params: {
	data: OrganisasiUpdateInput;
	userId?: string;
}): Promise<OrganisasiRow> => {
	return await db.transaction(async (tx) => {
		const current = await ensureOrganisasiInTx(tx);

		return resolveOrThrow(
			() =>
				updateOrganisasiRepo({
					id: current.id,
					data: { ...params.data, updatedBy: params.userId },
					client: tx
				}),
			{ notFoundMessage: 'Data profil organisasi tidak ditemukan.' }
		);
	});
};

export const getSubOrganisasiList = async (): Promise<{ items: SubOrganisasiRow[] }> => {
	const items = await findSubOrganisasiList();
	return { items };
};

export const getSubOrganisasiById = async (id: string): Promise<SubOrganisasiRow> => {
	const record = await findSubOrganisasiById({ id });
	if (!record) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Data sub-organisasi tidak ditemukan.'
		});
	}
	return record;
};

export const createSubOrganisasi = async (params: {
	data: SubOrganisasiCreateInput;
	userId?: string;
}): Promise<SubOrganisasiRow> => {
	return await db.transaction(async (tx) => {
		let organisasiId = params.data.organisasiId;

		if (!organisasiId) {
			const org = await ensureOrganisasiInTx(tx);
			organisasiId = org.id;
		}

		return await insertSubOrganisasiRepo({
			data: { ...params.data, organisasiId, createdBy: params.userId, updatedBy: params.userId },
			client: tx
		});
	});
};

export const updateSubOrganisasi = async (params: {
	id: string;
	data: SubOrganisasiUpdateInput;
	userId?: string;
}): Promise<SubOrganisasiRow> => {
	return await db.transaction(async (tx) => {
		return resolveOrThrow(
			() =>
				updateSubOrganisasiRepo({
					id: params.id,
					data: { ...params.data, updatedBy: params.userId },
					client: tx
				}),
			{ notFoundMessage: 'Data sub-organisasi tidak ditemukan.' }
		);
	});
};

export const deleteSubOrganisasi = async (id: string): Promise<{ deleted: true }> => {
	const deleted = await deleteSubOrganisasiRepo({ id });
	if (!deleted) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Data sub-organisasi tidak ditemukan.'
		});
	}
	return { deleted: true };
};
