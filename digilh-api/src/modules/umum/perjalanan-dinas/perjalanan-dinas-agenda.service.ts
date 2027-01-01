import { STATUS } from '@core/constants/status';
import { formatTemplatePenomoran } from '@modules/umum/penomoran/penomoran.service';

import { findManyPerjalananDinasRegister } from './perjalanan-dinas-register.repository';

export interface GetPerjalananDinasRegisterOptions {
	skpdId: string;
	tahun: number;
	nomorUrut?: number;
}

export const getPerjalananDinasRegister = async (options: GetPerjalananDinasRegisterOptions) => {
	const { skpdId, tahun, nomorUrut } = options;

	const rows = await findManyPerjalananDinasRegister({ options: { skpdId, tahun, nomorUrut } });

	const entries: {
		id: string;
		noUrut: number;
		spdNoUrut: number;
		noTemplate: string | null;
		spdNoTemplate: string | null;
		klasifikasiKode: string | null;
		spdKlasifikasiKode: string | null;
		kode: string | null;
		kodeSkpd: string | null;
		spdKode: string | null;
		spdKodeSkpd: string | null;
		hasSt: boolean;
		hasSpd: boolean;
		tanggalSt: string | null;
		tanggalSpd: string | null;
		pelaksana: { nama: string; nip: string | null }[];
		tujuan: string;
		maksud: string;
		tanggalBerangkat: string;
		tanggalKembali: string;
		keterangan: string;
	}[] = [];

	for (const row of rows) {
		const hasSt =
			row.status === STATUS.REGISTERED && (nomorUrut === undefined || row.noUrut > nomorUrut);
		const hasSpd =
			row.withSpd === 1 &&
			row.spdStatus === STATUS.REGISTERED &&
			(nomorUrut === undefined || (row.spdNoUrut || 0) > nomorUrut);

		if (!hasSt && !hasSpd) continue;

		entries.push({
			id: row.id,
			noUrut: hasSt ? row.noUrut : 0,
			spdNoUrut: hasSpd ? row.spdNoUrut || 0 : 0,
			noTemplate: row.noTemplate || row.penomoran?.template || null,
			spdNoTemplate: row.spdNoTemplate || row.spdPenomoran?.template || null,
			klasifikasiKode: row.klasifikasi?.kode ?? null,
			spdKlasifikasiKode: row.spdKlasifikasi?.kode ?? row.klasifikasi?.kode ?? null,
			kode: row.penomoran?.kode ?? null,
			kodeSkpd: row.penomoran?.kodeSkpd ?? null,
			spdKode: row.spdPenomoran?.kode ?? row.penomoran?.kode ?? null,
			spdKodeSkpd: row.spdPenomoran?.kodeSkpd ?? row.penomoran?.kodeSkpd ?? null,
			hasSt,
			hasSpd,
			tanggalSt: hasSt ? row.tanggal : null,
			tanggalSpd: hasSpd ? row.spdTanggal : null,
			pelaksana: row.pelaksana.map((p) => ({ nama: p.nama, nip: p.nip })),
			tujuan: row.tempatTujuan,
			maksud: row.maksudPd,
			tanggalBerangkat: row.tanggalBerangkat,
			tanggalKembali: row.tanggalPulang,
			keterangan:
				row.pelaksana
					.map((p) => p.keterangan)
					.filter(Boolean)
					.join('; ') || ''
		});
	}

	entries.sort((a, b) => {
		const dateA = a.tanggalSt || a.tanggalSpd || '';
		const dateB = b.tanggalSt || b.tanggalSpd || '';
		if (dateA !== dateB) {
			return dateA.localeCompare(dateB);
		}
		const valA = a.noUrut || a.spdNoUrut;
		const valB = b.noUrut || b.spdNoUrut;
		return valA - valB;
	});

	const mappedEntries = entries.map((entry, idx) => ({
		nomorUrut: idx + 1,
		id: entry.id,
		nomorSt:
			entry.hasSt && entry.noTemplate
				? formatTemplatePenomoran({
						template: entry.noTemplate,
						context: {
							tanggal: entry.tanggalSt,
							klasifikasiKode: entry.klasifikasiKode,
							kode: entry.kode,
							kodeSkpd: entry.kodeSkpd,
							sifat: 'B',
							noUrut: entry.noUrut
						}
					})
				: null,
		tanggalSt: entry.tanggalSt,
		nomorSpd: entry.hasSpd
			? formatTemplatePenomoran({
					template: entry.spdNoTemplate,
					context: {
						tanggal: entry.tanggalSpd,
						klasifikasiKode: entry.spdKlasifikasiKode,
						kode: entry.spdKode,
						kodeSkpd: entry.spdKodeSkpd,
						sifat: 'B',
						noUrut: entry.spdNoUrut
					}
				})
			: null,
		tanggalSpd: entry.tanggalSpd,
		pelaksana: entry.pelaksana,
		tujuan: entry.tujuan,
		maksud: entry.maksud,
		tanggalBerangkat: entry.tanggalBerangkat,
		tanggalKembali: entry.tanggalKembali,
		keterangan: entry.keterangan
	}));

	return { items: mappedEntries };
};
