import { formatNumber } from '@core/utils/number';

import type { LapRkaBlSkpdItem } from './rka-lap-bl-skpd.model';
import type { findManyRinciTotalsForSkpd } from './rka-lap-bl-skpd.repository';
import type { findManySubGiatForLaporan } from './rka-lap-bl-sub-giat.repository';
import type { findRkaSkpdByIdForLaporan } from './rka-lap-shared.repository';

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

export interface SubGiatSum {
	operasiSebelum: number;
	operasiSesudah: number;
	modalSebelum: number;
	modalSesudah: number;
	bttSebelum: number;
	bttSesudah: number;
	transferSebelum: number;
	transferSesudah: number;
}

export interface TreeNode {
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

const createTreeNode = (
	fields: Partial<Omit<TreeNode, 'children'>> & Pick<TreeNode, 'id' | 'group' | 'uraian'>
): TreeNode => ({
	kodeUrusan: '',
	kodeBidur: '',
	kodeProgram: '',
	kodeGiat: '',
	kodeSubGiat: '',
	kodeSubSkpd: '',
	namaSubSkpd: '',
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
	...fields,
	children: new Map()
});

export const calculateSubGiatSums = (
	rinciTotals: Awaited<ReturnType<typeof findManyRinciTotalsForSkpd>>,
	subGiatIds: string[],
	isPerubahan: boolean
): Map<string, SubGiatSum> => {
	const subGiatSumsMap = new Map<string, SubGiatSum>();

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

export const buildBlSkpdTree = (
	rkaSkpd: NonNullable<Awaited<ReturnType<typeof findRkaSkpdByIdForLaporan>>>,
	subKegiatanList: Awaited<ReturnType<typeof findManySubGiatForLaporan>>,
	subGiatSumsMap: Map<string, SubGiatSum>
): TreeNode => {
	const rootNode = createTreeNode({ id: rkaSkpd.id, group: 0, uraian: subKegiatanList[0].namaSkpd });

	for (const subGiat of subKegiatanList) {
		const sums: SubGiatSum = subGiatSumsMap.get(subGiat.id) || {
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
			subSkpdNode = createTreeNode({
				id: `${kodeSubSkpd}`,
				group: 1,
				kodeSubSkpd,
				namaSubSkpd,
				uraian: namaSubSkpd
			});
			rootNode.children.set(kodeSubSkpd, subSkpdNode);
		}

		let urusanNode = subSkpdNode.children.get(kodeUrusan);
		if (!urusanNode) {
			urusanNode = createTreeNode({
				id: `${kodeSubSkpd}-${kodeUrusan}`,
				group: 2,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeSubSkpd,
				namaSubSkpd,
				uraian: subGiat.namaUrusan
			});
			subSkpdNode.children.set(kodeUrusan, urusanNode);
		}

		let bidurNode = urusanNode.children.get(kodeBidur);
		if (!bidurNode) {
			bidurNode = createTreeNode({
				id: `${kodeSubSkpd}-${kodeBidur}`,
				group: 3,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeBidur: getBidurPart(kodeBidur),
				kodeSubSkpd,
				namaSubSkpd,
				uraian: subGiat.namaBidur
			});
			urusanNode.children.set(kodeBidur, bidurNode);
		}

		let programNode = bidurNode.children.get(kodeProgram);
		if (!programNode) {
			programNode = createTreeNode({
				id: `${kodeSubSkpd}-${kodeProgram}`,
				group: 4,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeBidur: getBidurPart(kodeBidur),
				kodeProgram: getProgramPart(kodeProgram),
				kodeSubSkpd,
				namaSubSkpd,
				uraian: subGiat.namaProgram
			});
			bidurNode.children.set(kodeProgram, programNode);
		}

		let giatNode = programNode.children.get(kodeGiat);
		if (!giatNode) {
			giatNode = createTreeNode({
				id: `${kodeSubSkpd}-${kodeGiat}`,
				group: 5,
				kodeUrusan: getUrusanPart(kodeUrusan),
				kodeBidur: getBidurPart(kodeBidur),
				kodeProgram: getProgramPart(kodeProgram),
				kodeGiat: getKegiatanPart(kodeGiat, kodeProgram),
				kodeSubSkpd,
				namaSubSkpd,
				uraian: subGiat.namaGiat
			});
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

		const paguJumlahSebelum =
			sums.operasiSebelum + sums.modalSebelum + sums.bttSebelum + sums.transferSebelum;
		const paguJumlahSesudah =
			sums.operasiSesudah + sums.modalSesudah + sums.bttSesudah + sums.transferSesudah;

		const subGiatNode = createTreeNode({
			id: subGiat.id,
			group: 6,
			kodeUrusan: getUrusanPart(kodeUrusan),
			kodeBidur: getBidurPart(kodeBidur),
			kodeProgram: getProgramPart(kodeProgram),
			kodeGiat: getKegiatanPart(kodeGiat, kodeProgram),
			kodeSubGiat: getSubGiatPart(kodeSubGiat, kodeGiat),
			kodeSubSkpd,
			namaSubSkpd,
			uraian: subGiat.namaSubGiat,
			sumberDana: sumberDanaStr,
			lokasi: lokasiStr,
			paguNLalu: formatNumber(subGiat.paguNLalu),
			paguOperasiSebelum: sums.operasiSebelum,
			paguModalSebelum: sums.modalSebelum,
			paguBttSebelum: sums.bttSebelum,
			paguTransferSebelum: sums.transferSebelum,
			paguJumlahSebelum,
			paguOperasiSesudah: sums.operasiSesudah,
			paguModalSesudah: sums.modalSesudah,
			paguBttSesudah: sums.bttSesudah,
			paguTransferSesudah: sums.transferSesudah,
			paguJumlahSesudah,
			selisih: paguJumlahSesudah - paguJumlahSebelum,
			paguNDepan: formatNumber(subGiat.paguNDepan)
		});

		giatNode.children.set(kodeSubGiat, subGiatNode);
	}

	return rootNode;
};

export const aggregateBlSkpdTree = (node: TreeNode): void => {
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

export const flattenBlSkpdTree = (rootNode: TreeNode): LapRkaBlSkpdItem[] => {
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
