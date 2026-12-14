import { AppError, resolveOrThrow } from '@core/utils/error';
import { findManyAkunByCodes } from '@modules/perencanaan/akun/akun.repository';

import type {
	LapRkaPendapatan,
	LapRkaPendapatanAkunNode,
	LapRkaPendapatanItemRaw,
	LapRkaPendapatanQuery,
	LapRkaPendapatanRinciItem
} from './rka-lap-pendapatan.model';
import { findManyRkaPendapatanForLaporan } from './rka-lap-pendapatan.repository';
import { resolveLaporanSignatures } from './rka-lap-shared.constants';
import { findRkaSkpdByIdForLaporan } from './rka-lap-shared.repository';

const GROUP_LEVEL = {
	URAIAN: 7,
	KETERANGAN: 8,
	ITEM_DETAIL: 9,
	JUMLAH: 10,
	MAX_AKUN_PARENT: 6
} as const;

const DEFAULT_RINCIAN_ROW = {
	kode: '',
	volume: 0,
	satuan: '',
	nilai: 0,
	volumeMurni: 0,
	satuanMurni: '',
	nilaiMurni: 0,
	koefisien: '',
	koefisienMurni: ''
};

const formatNumber = (val: string | number | null | undefined): number => {
	if (!val) return 0;
	return typeof val === 'number' ? val : Number(val) || 0;
};

const buildPendapatanAkunTree = (
	items: LapRkaPendapatanItemRaw[],
	akunLookup: Map<string, { namaAkun: string; level: number }>
): Map<string, LapRkaPendapatanAkunNode> => {
	const roots = new Map<string, LapRkaPendapatanAkunNode>();

	for (const item of items) {
		const parts = item.kodeAkun.split('.');
		let currentParent: LapRkaPendapatanAkunNode | null = null;

		for (let lvl = 1; lvl <= parts.length; lvl++) {
			const currentCode = parts.slice(0, lvl).join('.');
			const akunMeta = akunLookup.get(currentCode) || {
				namaAkun: item.namaAkun,
				level: item.akunLevel
			};

			if (lvl === 1) {
				let rootNode = roots.get(currentCode);
				if (!rootNode) {
					rootNode = {
						kode: currentCode,
						nama: akunMeta.namaAkun,
						level: 1,
						totalHarga: 0,
						totalHargaMurni: 0,
						selisih: 0,
						children: new Map(),
						items: []
					};
					roots.set(currentCode, rootNode);
				}
				currentParent = rootNode;
			} else {
				if (currentParent) {
					let childNode: LapRkaPendapatanAkunNode | undefined = currentParent.children.get(currentCode);
					if (!childNode) {
						childNode = {
							kode: currentCode,
							nama: akunMeta.namaAkun,
							level: lvl,
							totalHarga: 0,
							totalHargaMurni: 0,
							selisih: 0,
							children: new Map(),
							items: []
						};
						currentParent.children.set(currentCode, childNode);
					}
					currentParent = childNode;
				}
			}
		}

		if (currentParent) {
			currentParent.items.push(item);
		}
	}

	return roots;
};

const calculatePendapatanTotals = (
	roots: Map<string, LapRkaPendapatanAkunNode>
): { totalHarga: number; totalHargaMurni: number } => {
	let globalTotalHarga = 0;
	let globalTotalHargaMurni = 0;

	const processNode = (node: LapRkaPendapatanAkunNode) => {
		let sumHarga = 0;
		let sumHargaMurni = 0;

		for (const childNode of node.children.values()) {
			processNode(childNode);
			sumHarga += childNode.totalHarga;
			sumHargaMurni += childNode.totalHargaMurni;
		}

		for (const item of node.items) {
			sumHarga += formatNumber(item.total);
			sumHargaMurni += formatNumber(item.totalMurni);
		}

		node.totalHarga = sumHarga;
		node.totalHargaMurni = sumHargaMurni;
		node.selisih = node.totalHarga - node.totalHargaMurni;

		if (node.level === 1) {
			globalTotalHarga += node.totalHarga;
			globalTotalHargaMurni += node.totalHargaMurni;
		}
	};

	for (const rootNode of roots.values()) {
		processNode(rootNode);
	}

	return { totalHarga: globalTotalHarga, totalHargaMurni: globalTotalHargaMurni };
};

const flattenPendapatanHierarchy = (
	roots: Map<string, LapRkaPendapatanAkunNode>,
	isPerubahan: boolean
): LapRkaPendapatanRinciItem[] => {
	const rincianRows: LapRkaPendapatanRinciItem[] = [];
	let noUrut = 1;

	const addAkunRow = (node: LapRkaPendapatanAkunNode) => {
		rincianRows.push({
			...DEFAULT_RINCIAN_ROW,
			id: `akun_${node.kode}`,
			noUrut: noUrut++,
			uraian: node.nama,
			group: node.level,
			kode: node.kode,
			totalHarga: node.totalHarga,
			totalHargaMurni: isPerubahan ? node.totalHargaMurni : 0,
			selisih: isPerubahan ? node.selisih : 0,
			isDeleted: !node.totalHarga && !node.totalHargaMurni
		});

		const sortedChildCodes = [...node.children.keys()].sort();
		for (const childCode of sortedChildCodes) {
			const childNode = node.children.get(childCode);
			if (childNode) {
				addAkunRow(childNode);
			}
		}

		const sortedItems = [...node.items].sort((a, b) => a.uraian.localeCompare(b.uraian));
		for (const item of sortedItems) {
			const totalVal = formatNumber(item.total);
			const totalMurniVal = isPerubahan ? formatNumber(item.totalMurni) : 0;

			rincianRows.push({
				...DEFAULT_RINCIAN_ROW,
				id: `uraian_${item.id}`,
				noUrut: noUrut++,
				uraian: item.uraian,
				group: GROUP_LEVEL.URAIAN,
				totalHarga: totalVal,
				totalHargaMurni: totalMurniVal,
				selisih: isPerubahan ? totalVal - totalMurniVal : 0,
				isDeleted: !totalVal && !totalMurniVal
			});

			if (item.keterangan) {
				rincianRows.push({
					...DEFAULT_RINCIAN_ROW,
					id: `ket_${item.id}`,
					noUrut: noUrut++,
					uraian: item.keterangan,
					group: GROUP_LEVEL.KETERANGAN,
					totalHarga: totalVal,
					totalHargaMurni: totalMurniVal,
					selisih: isPerubahan ? totalVal - totalMurniVal : 0,
					isDeleted: !totalVal && !totalMurniVal
				});
			}
			const hasVolume = !!totalVal;
			const hasVolumeMurni = !!totalMurniVal;
			rincianRows.push({
				...DEFAULT_RINCIAN_ROW,
				id: item.id,
				noUrut: noUrut++,
				uraian: item.uraian,
				group: GROUP_LEVEL.ITEM_DETAIL,
				volume: hasVolume ? item.volume || 1 : 0,
				satuan: hasVolume ? 'Tahun' : '',
				nilai: hasVolume ? formatNumber(item.nilai) : 0,
				koefisien: hasVolume ? '1 Tahun' : '',
				koefisienMurni: hasVolumeMurni ? '1 Tahun' : '',
				totalHarga: totalVal,
				volumeMurni: hasVolumeMurni ? item.volumeMurni || 1 : 0,
				satuanMurni: hasVolumeMurni ? 'Tahun' : '',
				nilaiMurni: hasVolumeMurni ? formatNumber(item.nilaiMurni) : 0,
				totalHargaMurni: totalMurniVal,
				selisih: isPerubahan ? totalVal - totalMurniVal : 0,
				isDeleted: !totalVal && !totalMurniVal
			});
		}
	};

	const sortedRootCodes = [...roots.keys()].sort();
	for (const rootCode of sortedRootCodes) {
		const rootNode = roots.get(rootCode);
		if (rootNode) {
			addAkunRow(rootNode);
		}
	}

	return rincianRows;
};

const fetchPendapatanData = async (query: LapRkaPendapatanQuery) => {
	const { rkaSkpdId, skpdId, jadwalId } = query;

	const rkaSkpd = await findRkaSkpdByIdForLaporan({
		id: rkaSkpdId,
		skpdId: rkaSkpdId ? undefined : skpdId,
		jadwalId: rkaSkpdId ? undefined : jadwalId
	});

	if (!rkaSkpd) {
		throw new AppError({
			message: 'Data RKA SKPD tidak ditemukan.',
			errorCode: 'DATA_NOT_FOUND',
			statusCode: 404
		});
	}

	const pendapatanItems = await findManyRkaPendapatanForLaporan({ rkaSkpdId, skpdId, jadwalId });

	const allAkunCodes = new Set<string>();
	const akunLookup = new Map<string, { namaAkun: string; level: number }>();

	for (const item of pendapatanItems) {
		const parts = item.kodeAkun.split('.');
		akunLookup.set(item.kodeAkun, { namaAkun: item.namaAkun, level: item.akunLevel });
		for (let i = 1; i < parts.length; i++) {
			allAkunCodes.add(parts.slice(0, i).join('.'));
		}
	}

	const akunList = await findManyAkunByCodes({ codes: [...allAkunCodes] });
	for (const a of akunList) {
		akunLookup.set(a.kodeAkun, { namaAkun: a.namaAkun, level: a.level });
	}

	return { rkaSkpd, pendapatanItems, akunLookup };
};

export const getLaporanRkaPendapatan = async (
	query: LapRkaPendapatanQuery
): Promise<LapRkaPendapatan> => {
	return await resolveOrThrow(async () => {
		const { rkaSkpd, pendapatanItems, akunLookup } = await fetchPendapatanData(query);

		const roots = buildPendapatanAkunTree(pendapatanItems, akunLookup);

		const isPerubahan = rkaSkpd.jadwal?.isPerubahan === 1;
		const globalTotal = calculatePendapatanTotals(roots);

		const rincianRows = flattenPendapatanHierarchy(roots, isPerubahan);

		const maxNoUrut = rincianRows.length > 0 ? rincianRows[rincianRows.length - 1].noUrut : 0;
		rincianRows.push({
			...DEFAULT_RINCIAN_ROW,
			id: 'jumlah',
			noUrut: maxNoUrut + 1,
			uraian: 'JUMLAH',
			group: GROUP_LEVEL.JUMLAH,
			totalHarga: globalTotal.totalHarga,
			totalHargaMurni: isPerubahan ? globalTotal.totalHargaMurni : 0,
			selisih: isPerubahan ? globalTotal.totalHarga - globalTotal.totalHargaMurni : 0,
			isDeleted: false
		});

		const signatures = resolveLaporanSignatures(rkaSkpd);

		return {
			rincian: rincianRows,
			rkaSkpd: { id: rkaSkpd.id, kodeSkpd: rkaSkpd.skpd.kode, namaSkpd: rkaSkpd.skpd.nama },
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
