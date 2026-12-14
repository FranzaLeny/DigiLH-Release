import { AppError, resolveOrThrow } from '@core/utils/error';

import type { LapRkaBlSkpd, LapRkaBlSkpdItem, LapRkaBlSkpdQuery } from './rka-lap-bl-skpd.model';
import { findManyRinciTotalsForSkpd } from './rka-lap-bl-skpd.repository';
import { findManySubGiatForLaporan } from './rka-lap-bl-sub-giat.repository';
import { resolveLaporanSignatures } from './rka-lap-shared.constants';
import { findRkaSkpdByIdForLaporan } from './rka-lap-shared.repository';

const getUrusanPart = (kodeUrusan: string) => kodeUrusan;

const getBidurPart = (kodeBidur: string) => {
	const parts = kodeBidur.split('.');
	return parts[parts.length - 1] || '';
};

const getProgramPart = (kodeProgram: string) => {
	const parts = kodeProgram.split('.');
	return parts[parts.length - 1] || '';
};

const getKegiatanPart = (kodeGiat: string, kodeProgram: string) => {
	if (kodeGiat.startsWith(`${kodeProgram}.`)) {
		return kodeGiat.substring(kodeProgram.length + 1);
	}
	return kodeGiat;
};

const getSubGiatPart = (kodeSubGiat: string, kodeGiat: string) => {
	if (kodeSubGiat.startsWith(`${kodeGiat}.`)) {
		return kodeSubGiat.substring(kodeGiat.length + 1);
	}
	return kodeSubGiat;
};

const formatNumber = (val: string | number | null | undefined): number => {
	if (!val) return 0;
	return typeof val === 'number' ? val : Number(val) || 0;
};

interface TreeNode {
	id: string;
	group: number;
	kodeUrusan: string;
	kodeBidur: string;
	kodeProgram: string;
	kodeGiat: string;
	kodeSubGiat: string;
	kodeSubSkpd: string;
	namaSubSkpd: string;
	uraian: string;
	sumberDana: string;
	lokasi: string;

	paguNLalu: number;

	paguOperasiSebelum: number;
	paguModalSebelum: number;
	paguBttSebelum: number;
	paguTransferSebelum: number;
	paguJumlahSebelum: number;

	paguOperasiSesudah: number;
	paguModalSesudah: number;
	paguBttSesudah: number;
	paguTransferSesudah: number;
	paguJumlahSesudah: number;

	selisih: number;
	paguNDepan: number;

	children: Map<string, TreeNode>;
}

const fetchBlSkpdData = async (query: LapRkaBlSkpdQuery) => {
	const { rkaSkpdId, skpdId, jadwalId, withZeroData = true } = query;

	const rkaSkpd = await findRkaSkpdByIdForLaporan({
		id: rkaSkpdId,
		skpdId: rkaSkpdId ? undefined : skpdId,
		jadwalId: rkaSkpdId ? undefined : jadwalId
	});

	if (!rkaSkpd) {
		throw new AppError({
			message: 'Data laporan RKA belanja SKPD tidak ditemukan.',
			errorCode: 'DATA_NOT_FOUND',
			statusCode: 404
		});
	}

	const subKegiatanList = await findManySubGiatForLaporan({ rkaSkpdId: rkaSkpd.id, withZeroData });

	if (subKegiatanList.length === 0) {
		throw new AppError({
			message: 'Data laporan RKA belanja SKPD tidak ditemukan.',
			errorCode: 'DATA_NOT_FOUND',
			statusCode: 404
		});
	}

	const isPerubahan = rkaSkpd.jadwal?.isPerubahan === 1;

	return { rkaSkpd, subKegiatanList, isPerubahan };
};

const calculateSubGiatSums = (
	rinciTotals: Awaited<ReturnType<typeof findManyRinciTotalsForSkpd>>,
	subGiatIds: string[],
	isPerubahan: boolean
) => {
	const subGiatSumsMap = new Map<
		string,
		{
			operasiSebelum: number;
			operasiSesudah: number;
			modalSebelum: number;
			modalSesudah: number;
			bttSebelum: number;
			bttSesudah: number;
			transferSebelum: number;
			transferSesudah: number;
		}
	>();

	for (const id of subGiatIds) {
		subGiatSumsMap.set(id, {
			operasiSebelum: 0,
			operasiSesudah: 0,
			modalSebelum: 0,
			modalSesudah: 0,
			bttSebelum: 0,
			bttSesudah: 0,
			transferSebelum: 0,
			transferSesudah: 0
		});
	}

	for (const rinci of rinciTotals) {
		const subGiatSum = subGiatSumsMap.get(rinci.rkaSubGiatId);
		if (!subGiatSum) continue;

		const totalHarga = formatNumber(rinci.totalHarga);
		const totalHargaMurni = isPerubahan ? formatNumber(rinci.totalHargaMurni) : 0;

		if (rinci.kodeAkun.startsWith('5.1')) {
			subGiatSum.operasiSesudah += totalHarga;
			subGiatSum.operasiSebelum += totalHargaMurni;
		} else if (rinci.kodeAkun.startsWith('5.2')) {
			subGiatSum.modalSesudah += totalHarga;
			subGiatSum.modalSebelum += totalHargaMurni;
		} else if (rinci.kodeAkun.startsWith('5.3')) {
			subGiatSum.bttSesudah += totalHarga;
			subGiatSum.bttSebelum += totalHargaMurni;
		} else if (rinci.kodeAkun.startsWith('5.4')) {
			subGiatSum.transferSesudah += totalHarga;
			subGiatSum.transferSebelum += totalHargaMurni;
		}
	}

	return subGiatSumsMap;
};

const buildBlSkpdTree = (
	rkaSkpd: NonNullable<Awaited<ReturnType<typeof findRkaSkpdByIdForLaporan>>>,
	subKegiatanList: Awaited<ReturnType<typeof findManySubGiatForLaporan>>,
	subGiatSumsMap: Map<
		string,
		{
			operasiSebelum: number;
			operasiSesudah: number;
			modalSebelum: number;
			modalSesudah: number;
			bttSebelum: number;
			bttSesudah: number;
			transferSebelum: number;
			transferSesudah: number;
		}
	>
): TreeNode => {
	const rootNode: TreeNode = {
		id: rkaSkpd.id,
		group: 0,
		kodeUrusan: '',
		kodeBidur: '',
		kodeProgram: '',
		kodeGiat: '',
		kodeSubGiat: '',
		kodeSubSkpd: '',
		namaSubSkpd: '',
		uraian: subKegiatanList[0].namaSkpd,
		sumberDana: '',
		lokasi: '',
		paguNLalu: 0,
		paguOperasiSebelum: 0,
		paguModalSebelum: 0,
		paguBttSebelum: 0,
		paguTransferSebelum: 0,
		paguJumlahSebelum: 0,
		paguOperasiSesudah: 0,
		paguModalSesudah: 0,
		paguBttSesudah: 0,
		paguTransferSesudah: 0,
		paguJumlahSesudah: 0,
		selisih: 0,
		paguNDepan: 0,
		children: new Map()
	};

	for (const subGiat of subKegiatanList) {
		const sums = subGiatSumsMap.get(subGiat.id) || {
			operasiSebelum: 0,
			operasiSesudah: 0,
			modalSebelum: 0,
			modalSesudah: 0,
			bttSebelum: 0,
			bttSesudah: 0,
			transferSebelum: 0,
			transferSesudah: 0
		};

		const kodeSubSkpd = subGiat.kodeSubSkpd || '';
		const namaSubSkpd = subGiat.namaSubSkpd || '';
		const kodeUrusan = subGiat.kodeUrusan;
		const kodeBidur = subGiat.kodeBidur;
		const kodeProgram = subGiat.kodeProgram;
		const kodeGiat = subGiat.kodeGiat;
		const kodeSubGiat = subGiat.kodeSubGiat;

		let subSkpdNode = rootNode.children.get(kodeSubSkpd);
		if (!subSkpdNode) {
			subSkpdNode = {
				id: `${kodeSubSkpd}`,
				group: 1,
				kodeUrusan: '',
				kodeBidur: '',
				kodeProgram: '',
				kodeGiat: '',
				kodeSubGiat: '',
				kodeSubSkpd: kodeSubSkpd,
				namaSubSkpd: namaSubSkpd,
				uraian: namaSubSkpd,
				sumberDana: '',
				lokasi: '',
				paguNLalu: 0,
				paguOperasiSebelum: 0,
				paguModalSebelum: 0,
				paguBttSebelum: 0,
				paguTransferSebelum: 0,
				paguJumlahSebelum: 0,
				paguOperasiSesudah: 0,
				paguModalSesudah: 0,
				paguBttSesudah: 0,
				paguTransferSesudah: 0,
				paguJumlahSesudah: 0,
				selisih: 0,
				paguNDepan: 0,
				children: new Map()
			};
			rootNode.children.set(kodeSubSkpd, subSkpdNode);
		}

		let urusanNode = subSkpdNode.children.get(kodeUrusan);
		if (!urusanNode) {
			urusanNode = {
				id: `${kodeSubSkpd}-${kodeUrusan}`,
				group: 2,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeBidur: '',
				kodeProgram: '',
				kodeGiat: '',
				kodeSubGiat: '',
				kodeSubSkpd: kodeSubSkpd,
				namaSubSkpd: namaSubSkpd,
				uraian: subGiat.namaUrusan,
				sumberDana: '',
				lokasi: '',
				paguNLalu: 0,
				paguOperasiSebelum: 0,
				paguModalSebelum: 0,
				paguBttSebelum: 0,
				paguTransferSebelum: 0,
				paguJumlahSebelum: 0,
				paguOperasiSesudah: 0,
				paguModalSesudah: 0,
				paguBttSesudah: 0,
				paguTransferSesudah: 0,
				paguJumlahSesudah: 0,
				selisih: 0,
				paguNDepan: 0,
				children: new Map()
			};
			subSkpdNode.children.set(kodeUrusan, urusanNode);
		}

		let bidurNode = urusanNode.children.get(kodeBidur);
		if (!bidurNode) {
			bidurNode = {
				id: `${kodeSubSkpd}-${kodeBidur}`,
				group: 3,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeBidur: getBidurPart(kodeBidur),
				kodeProgram: '',
				kodeGiat: '',
				kodeSubGiat: '',
				kodeSubSkpd: kodeSubSkpd,
				namaSubSkpd: namaSubSkpd,
				uraian: subGiat.namaBidur,
				sumberDana: '',
				lokasi: '',
				paguNLalu: 0,
				paguOperasiSebelum: 0,
				paguModalSebelum: 0,
				paguBttSebelum: 0,
				paguTransferSebelum: 0,
				paguJumlahSebelum: 0,
				paguOperasiSesudah: 0,
				paguModalSesudah: 0,
				paguBttSesudah: 0,
				paguTransferSesudah: 0,
				paguJumlahSesudah: 0,
				selisih: 0,
				paguNDepan: 0,
				children: new Map()
			};
			urusanNode.children.set(kodeBidur, bidurNode);
		}

		let programNode = bidurNode.children.get(kodeProgram);
		if (!programNode) {
			programNode = {
				id: `${kodeSubSkpd}-${kodeProgram}`,
				group: 4,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeBidur: getBidurPart(kodeBidur),
				kodeProgram: getProgramPart(kodeProgram),
				kodeGiat: '',
				kodeSubGiat: '',
				kodeSubSkpd: kodeSubSkpd,
				namaSubSkpd: namaSubSkpd,
				uraian: subGiat.namaProgram,
				sumberDana: '',
				lokasi: '',
				paguNLalu: 0,
				paguOperasiSebelum: 0,
				paguModalSebelum: 0,
				paguBttSebelum: 0,
				paguTransferSebelum: 0,
				paguJumlahSebelum: 0,
				paguOperasiSesudah: 0,
				paguModalSesudah: 0,
				paguBttSesudah: 0,
				paguTransferSesudah: 0,
				paguJumlahSesudah: 0,
				selisih: 0,
				paguNDepan: 0,
				children: new Map()
			};
			bidurNode.children.set(kodeProgram, programNode);
		}

		let giatNode = programNode.children.get(kodeGiat);
		if (!giatNode) {
			giatNode = {
				id: `${kodeSubSkpd}-${kodeGiat}`,
				group: 5,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeBidur: getBidurPart(kodeBidur),
				kodeProgram: getProgramPart(kodeProgram),
				kodeGiat: getKegiatanPart(kodeGiat, kodeProgram),
				kodeSubGiat: '',
				kodeSubSkpd: kodeSubSkpd,
				namaSubSkpd: namaSubSkpd,
				uraian: subGiat.namaGiat,
				sumberDana: '',
				lokasi: '',
				paguNLalu: 0,
				paguOperasiSebelum: 0,
				paguModalSebelum: 0,
				paguBttSebelum: 0,
				paguTransferSebelum: 0,
				paguJumlahSebelum: 0,
				paguOperasiSesudah: 0,
				paguModalSesudah: 0,
				paguBttSesudah: 0,
				paguTransferSesudah: 0,
				paguJumlahSesudah: 0,
				selisih: 0,
				paguNDepan: 0,
				children: new Map()
			};
			programNode.children.set(kodeGiat, giatNode);
		}

		const lokasiStr =
			subGiat.rkaSubGiatLokasi
				?.map((l) =>
					[l.namaKabKota, l.namaCamat ? `Kec. ${l.namaCamat}` : null, l.namaLurah ? l.namaLurah : null]
						.filter(Boolean)
						.join(', ')
				)
				.filter(Boolean)
				.join('; ') || '';

		const sumberDanaStr =
			[...(subGiat.rkaSubGiatDana || [])]
				?.sort((a, b) => (a.sipdId || 0) - (b.sipdId || 0))
				.map((d) => d.nama)
				.filter(Boolean)
				.join(', ') || '';

		const subGiatNode: TreeNode = {
			id: subGiat.id,
			group: 6,
			kodeUrusan: getUrusanPart(kodeUrusan),
			kodeBidur: getBidurPart(kodeBidur),
			kodeProgram: getProgramPart(kodeProgram),
			kodeGiat: getKegiatanPart(kodeGiat, kodeProgram),
			kodeSubGiat: getSubGiatPart(kodeSubGiat, kodeGiat),
			kodeSubSkpd: kodeSubSkpd,
			namaSubSkpd: namaSubSkpd,
			uraian: subGiat.namaSubGiat,
			sumberDana: sumberDanaStr,
			lokasi: lokasiStr,

			paguNLalu: formatNumber(subGiat.paguNLalu),

			paguOperasiSebelum: sums.operasiSebelum,
			paguModalSebelum: sums.modalSebelum,
			paguBttSebelum: sums.bttSebelum,
			paguTransferSebelum: sums.transferSebelum,
			paguJumlahSebelum:
				sums.operasiSebelum + sums.modalSebelum + sums.bttSebelum + sums.transferSebelum,

			paguOperasiSesudah: sums.operasiSesudah,
			paguModalSesudah: sums.modalSesudah,
			paguBttSesudah: sums.bttSesudah,
			paguTransferSesudah: sums.transferSesudah,
			paguJumlahSesudah:
				sums.operasiSesudah + sums.modalSesudah + sums.bttSesudah + sums.transferSesudah,

			selisih: 0,
			paguNDepan: formatNumber(subGiat.paguNDepan),
			children: new Map()
		};

		subGiatNode.selisih = subGiatNode.paguJumlahSesudah - subGiatNode.paguJumlahSebelum;
		giatNode.children.set(kodeSubGiat, subGiatNode);
	}

	return rootNode;
};

const aggregateBlSkpdTree = (node: TreeNode): void => {
	if (node.children.size === 0) return;

	for (const child of node.children.values()) {
		aggregateBlSkpdTree(child);

		node.paguNLalu += child.paguNLalu;

		node.paguOperasiSebelum += child.paguOperasiSebelum;
		node.paguModalSebelum += child.paguModalSebelum;
		node.paguBttSebelum += child.paguBttSebelum;
		node.paguTransferSebelum += child.paguTransferSebelum;
		node.paguJumlahSebelum += child.paguJumlahSebelum;

		node.paguOperasiSesudah += child.paguOperasiSesudah;
		node.paguModalSesudah += child.paguModalSesudah;
		node.paguBttSesudah += child.paguBttSesudah;
		node.paguTransferSesudah += child.paguTransferSesudah;
		node.paguJumlahSesudah += child.paguJumlahSesudah;

		node.paguNDepan += child.paguNDepan;
	}

	node.selisih = node.paguJumlahSesudah - node.paguJumlahSebelum;
};

const flattenBlSkpdTree = (rootNode: TreeNode): LapRkaBlSkpdItem[] => {
	const flatList: LapRkaBlSkpdItem[] = [];

	const mapToItem = (n: TreeNode): LapRkaBlSkpdItem => ({
		id: n.id,
		group: n.group,
		kodeUrusan: n.kodeUrusan,
		kodeBidur: n.kodeBidur,
		kodeProgram: n.kodeProgram,
		kodeGiat: n.kodeGiat,
		kodeSubGiat: n.kodeSubGiat,
		kodeSubSkpd: n.kodeSubSkpd,
		namaSubSkpd: n.namaSubSkpd,
		uraian: n.uraian,
		sumberDana: n.sumberDana,
		lokasi: n.lokasi,
		paguNLalu: n.paguNLalu,
		paguOperasiSebelum: n.paguOperasiSebelum,
		paguModalSebelum: n.paguModalSebelum,
		paguBttSebelum: n.paguBttSebelum,
		paguTransferSebelum: n.paguTransferSebelum,
		paguJumlahSebelum: n.paguJumlahSebelum,
		paguOperasiSesudah: n.paguOperasiSesudah,
		paguModalSesudah: n.paguModalSesudah,
		paguBttSesudah: n.paguBttSesudah,
		paguTransferSesudah: n.paguTransferSesudah,
		paguJumlahSesudah: n.paguJumlahSesudah,
		selisih: n.selisih,
		paguNDepan: n.paguNDepan
	});

	const flatten = (n: TreeNode) => {
		flatList.push(mapToItem(n));

		if (n.children.size > 0) {
			const sortedKeys = [...n.children.keys()].sort((a, b) => a.localeCompare(b));
			for (const key of sortedKeys) {
				flatten(n.children.get(key)!);
			}
		}
	};

	flatten(rootNode);

	return flatList;
};

export const getLaporanRkaBlSkpd = async (query: LapRkaBlSkpdQuery): Promise<LapRkaBlSkpd> => {
	return await resolveOrThrow(async () => {
		const { rkaSkpd, subKegiatanList, isPerubahan } = await fetchBlSkpdData(query);

		const subGiatIds = subKegiatanList.filter((d) => d.pagu || d.paguMurni).map((s) => s.id);
		const rinciTotals = await findManyRinciTotalsForSkpd({ subGiatIds });

		const subGiatSumsMap = calculateSubGiatSums(rinciTotals, subGiatIds, isPerubahan);
		const rootNode = buildBlSkpdTree(rkaSkpd, subKegiatanList, subGiatSumsMap);

		aggregateBlSkpdTree(rootNode);

		const flatList = flattenBlSkpdTree(rootNode);
		const signatures = resolveLaporanSignatures(rkaSkpd);

		return {
			belanjaList: flatList,
			rkaSkpd: {
				id: rkaSkpd.id,
				kodeSkpd: subKegiatanList[0].kodeSkpd,
				namaSkpd: subKegiatanList[0].namaSkpd,
				batasanPagu: rkaSkpd.batasanPagu,
				pagu: rkaSkpd.pagu ?? 0,
				paguMurni: rkaSkpd.paguMurni ?? 0
			},
			namaDaerah: rkaSkpd.daerah.namaDaerah?.replace('Kab. ', 'Kabupaten ') || '',
			kepalaSkpd: signatures.kepalaSkpd,
			anggotaTapd: signatures.anggotaTapd,
			rkaJadwal: {
				id: rkaSkpd.jadwal.id,
				namaSubTahap: rkaSkpd.jadwal.namaSubTahap,
				isPerubahan: rkaSkpd.jadwal.isPerubahan,
				tahun: rkaSkpd.jadwal.tahun,
				waktuMulai: rkaSkpd.jadwal.waktuMulai,
				waktuSelesai: rkaSkpd.jadwal.waktuSelesai
			}
		};
	});
};
