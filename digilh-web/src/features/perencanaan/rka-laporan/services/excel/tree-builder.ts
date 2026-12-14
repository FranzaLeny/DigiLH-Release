import { sanitizeCellName } from '@/shared/utils/excel';
import type { LapRkaPendapatan, LapRkaSubGiat } from '../../types';
import { getGroupFormulaRange, getRinciGroupTotalsMap } from './helpers';

type RekapString = { formula: string } | string;

type RekapNumber = { formula: string } | number;

export type RekapNode = {
	id: string;
	group: number;
	kode: string;
	uraian: string;
	indexSubGiat: number;

	sumberDana: RekapString;
	lokasi: RekapString;
	sheetLink: string;
	rowName: string;
	paguNLalu: RekapNumber; //{formula : "pagu1N_SIndex_5", value : number};
	paguNDepan: RekapNumber; //{formula : "paguN1_SIndex_5", value : number};

	paguOperasiSebelum: RekapNumber; //{formula : "smblm_SIndex_5.1", value : number};
	paguModalSebelum: RekapNumber; //{formula : "smblm_SIndex_5.2", value : number};
	paguBttSebelum: RekapNumber; //{formula : "smblm_SIndex_5.3", value : number};
	paguTransferSebelum: RekapNumber; //{formula : "smblm_SIndex_5.4", value : number};
	// paguJumlahSebelum: number;

	paguOperasiSesudah: RekapNumber; //{formula : "SIndex_5.1", value : number};
	paguModalSesudah: RekapNumber; //{formula : "SIndex_5.2", value : number};
	paguBttSesudah: RekapNumber; //{formula : "SIndex_5.3", value : number};
	paguTransferSesudah: RekapNumber; //{formula : "SIndex_5.4", value : number};
	// paguJumlahSesudah: number;

	initialOperasi: number;
	initialModal: number;
	initialBtt: number;
	initialTransfer: number;
	initialJumlah: number;

	children: Map<string, RekapNode>;
};

const buildFormula = (params: Parameters<typeof sanitizeCellName>[0], callback = '0') => {
	return { formula: `=IFERROR(${sanitizeCellName(params)},${callback})` };
};

export const buildRekapTree = (
	data: LapRkaSubGiat,
	options: { hasRincianSheet?: boolean; excelFormulaType?: 'sum' | 'subtotal' } = {}
): RekapNode[] => {
	const { hasRincianSheet = true, excelFormulaType = 'subtotal' } = options;
	const defaultValue = {
		sumberDana: '',
		lokasi: '',
		paguBttSebelum: 0,
		paguBttSesudah: 0,

		// paguJumlahSesudah: 0,
		// paguJumlahSebelum: 0,
		paguModalSebelum: 0,
		paguModalSesudah: 0,
		paguOperasiSebelum: 0,
		paguOperasiSesudah: 0,
		paguTransferSebelum: 0,
		paguTransferSesudah: 0,
		paguNLalu: 0,
		paguNDepan: 0,
		initialOperasi: 0,
		initialModal: 0,
		initialBtt: 0,
		initialTransfer: 0,
		initialJumlah: 0,
		sheetLink: '',
		rowName: ''
	};

	const rootNode: RekapNode = {
		id: 'root',
		group: 0,
		uraian: '',
		indexSubGiat: 0,
		kode: `${data.rkaSkpd?.kodeSkpd || ''}  ${data.rkaSkpd?.namaSkpd}`,
		...defaultValue,
		children: new Map()
	};

	data.subKegiatanList?.forEach((sub, i) => {
		const kSkpd = sub.kodeSubSkpd || '';
		const indexStr = i + 1;

		let nodeSkpd = rootNode.children.get(kSkpd);
		if (!nodeSkpd) {
			nodeSkpd = {
				id: kSkpd,
				group: 1,
				kode: `${sub.kodeSubSkpd || ''}  ${sub.namaSubSkpd}`,
				uraian: '',
				indexSubGiat: 0,
				...defaultValue,
				children: new Map()
			};
			rootNode.children.set(kSkpd, nodeSkpd);
		}

		let nodeUrusan = nodeSkpd.children.get(sub.kodeUrusan);
		if (!nodeUrusan) {
			nodeUrusan = {
				id: sub.kodeUrusan,
				group: 2,
				kode: sub.kodeUrusan,
				uraian: sub.namaUrusan || '',
				indexSubGiat: 0,
				...defaultValue,
				children: new Map()
			};
			nodeSkpd.children.set(sub.kodeUrusan, nodeUrusan);
		}

		let nodeBidur = nodeUrusan.children.get(sub.kodeBidur);
		if (!nodeBidur) {
			nodeBidur = {
				id: sub.kodeBidur,
				group: 3,
				kode: sub.kodeBidur,
				uraian: sub.namaBidur || '',
				indexSubGiat: 0,
				...defaultValue,
				children: new Map()
			};
			nodeUrusan.children.set(sub.kodeBidur, nodeBidur);
		}

		let nodeProgram = nodeBidur.children.get(sub.kodeProgram);
		if (!nodeProgram) {
			nodeProgram = {
				id: sub.kodeProgram,
				group: 4,
				kode: sub.kodeProgram,
				uraian: sub.namaProgram || '',
				indexSubGiat: 0,
				...defaultValue,
				children: new Map()
			};
			nodeBidur.children.set(sub.kodeProgram, nodeProgram);
		}

		let nodeGiat = nodeProgram.children.get(sub.kodeGiat);
		if (!nodeGiat) {
			nodeGiat = {
				id: sub.kodeGiat,
				group: 5,
				kode: sub.kodeGiat,
				uraian: sub.namaGiat || '',
				indexSubGiat: 0,
				children: new Map(),
				...defaultValue
			};
			nodeProgram.children.set(sub.kodeGiat, nodeGiat);
		}
		// if (isFormula) {
		if (!nodeGiat.children.has(sub.kodeSubGiat)) {
			const groupTotals = hasRincianSheet
				? getRinciGroupTotalsMap(sub.rincian, excelFormulaType)
				: new Map<string, number>();
			const initialOperasi = groupTotals.get('5.1') ?? 0;
			const initialModal = groupTotals.get('5.2') ?? 0;
			const initialBtt = groupTotals.get('5.3') ?? 0;
			const initialTransfer = groupTotals.get('5.4') ?? 0;

			nodeGiat.children.set(sub.kodeSubGiat, {
				id: sub.id,
				group: 6,
				kode: sub.kodeSubGiat,
				uraian: sub.namaSubGiat || '',
				indexSubGiat: indexStr,
				children: new Map(),
				sheetLink: sanitizeCellName({ idx: indexStr, suffix: 'rinciSub' }),
				rowName: sanitizeCellName({ idx: indexStr, suffix: 'rekap' }),
				sumberDana: buildFormula({ idx: indexStr, suffix: 'dana' }, '""'),
				lokasi: buildFormula({ idx: indexStr, suffix: 'lokasi' }, '""'),
				paguNLalu: buildFormula({ idx: indexStr, suffix: 'paguNLalu' }),
				paguNDepan: buildFormula({ idx: indexStr, suffix: 'paguNDepan' }),
				paguBttSebelum: buildFormula({ isSblm: true, idx: indexStr, suffix: '5.3' }),
				paguOperasiSebelum: buildFormula({ isSblm: true, idx: indexStr, suffix: '5.1' }),
				paguModalSebelum: buildFormula({ isSblm: true, idx: indexStr, suffix: '5.2' }),
				paguTransferSebelum: buildFormula({ isSblm: true, idx: indexStr, suffix: '5.4' }),
				paguBttSesudah: buildFormula({ idx: indexStr, suffix: '5.3' }),
				paguOperasiSesudah: buildFormula({ idx: indexStr, suffix: '5.1' }),
				paguModalSesudah: buildFormula({ idx: indexStr, suffix: '5.2' }),
				paguTransferSesudah: buildFormula({ idx: indexStr, suffix: '5.4' }),
				initialOperasi,
				initialModal,
				initialBtt,
				initialTransfer,
				initialJumlah: initialOperasi + initialModal + initialBtt + initialTransfer
			});
		}
		// } else {
		// 	const sumberDanaStr = (sub.dana || [])
		// 		.map((d) => d.nama)
		// 		.filter(Boolean)
		// 		.join(', ');
		// 	const lokasiStr = (sub.lokasi || []).join(', ');

		// 	let op = 0;
		// 	let mod = 0;
		// 	let btt = 0;
		// 	let trf = 0;
		// 	let opM = 0;
		// 	let modM = 0;
		// 	let bttM = 0;
		// 	let trfM = 0;

		// 	sub.rincian?.forEach((r) => {
		// 		if (r.group > 8 && r.group < 10) {
		// 			const val = r.totalHarga || 0;
		// 			const valM = r.totalHargaMurni || val;
		// 			const k = r.kode || '';
		// 			if (k.startsWith('5.1')) op += val;
		// 			else if (k.startsWith('5.2')) mod += val;
		// 			else if (k.startsWith('5.3')) btt += val;
		// 			else if (k.startsWith('5.4')) trf += val;
		// 			else op += val;

		// 			if (k.startsWith('5.1')) opM += valM;
		// 			else if (k.startsWith('5.2')) modM += valM;
		// 			else if (k.startsWith('5.3')) bttM += valM;
		// 			else if (k.startsWith('5.4')) trfM += valM;
		// 			else opM += valM;
		// 		}
		// 	});

		// 	if (!nodeGiat.children.has(sub.kodeSubGiat)) {
		// 		nodeGiat.children.set(sub.kodeSubGiat, {
		// 			id: sub.id,
		// 			group: 6,
		// 			kode: sub.kodeSubGiat,
		// 			uraian: sub.namaSubGiat || '',
		// 			indexSubGiat: indexStr,
		// 			children: new Map(),
		// 			sumberDana: sumberDanaStr,
		// 			lokasi: lokasiStr,
		// 			paguNLalu: sub.paguNLalu || 0,
		// 			paguNDepan: sub.paguNDepan || 0,
		// 			paguBttSebelum: bttM,
		// 			paguOperasiSebelum: opM,
		// 			paguModalSebelum: modM,
		// 			paguTransferSebelum: trfM,
		// 			paguBttSesudah: btt,
		// 			paguOperasiSesudah: op,
		// 			paguModalSesudah: mod,
		// 			paguTransferSesudah: trf
		// 		});
		// 	}
		// }
	});

	const flatten = (node: RekapNode, list: RekapNode[] = []) => {
		if (node.group > 0) list.push(node);
		const sorted = [...node.children.values()].sort((a, b) => a.kode.localeCompare(b.kode));
		for (const child of sorted) flatten(child, list);
		return list;
	};

	const flatList = flatten(rootNode);

	for (let i = flatList.length - 1; i >= 0; i--) {
		const item = flatList[i];
		if (item.group === 6) continue;

		const bounds = getGroupFormulaRange({ items: flatList, currentIndex: i, startDataRow: 0 });
		if (!bounds) continue;

		let op = 0;
		let mod = 0;
		let btt = 0;
		let trf = 0;

		for (let k = bounds.nextIndex; k <= bounds.endIndex; k++) {
			if (flatList[k].group === 6) {
				op += flatList[k].initialOperasi;
				mod += flatList[k].initialModal;
				btt += flatList[k].initialBtt;
				trf += flatList[k].initialTransfer;
			}
		}

		item.initialOperasi = op;
		item.initialModal = mod;
		item.initialBtt = btt;
		item.initialTransfer = trf;
		item.initialJumlah = op + mod + btt + trf;
	}

	return flatList;
};

export const buildRingkasanTree = (subGiat: LapRkaSubGiat, pendapatan: LapRkaPendapatan) => {
	const codes = new Set<string>();
	const uraianMap = new Map<string, string>();

	pendapatan.rincian?.forEach((r) => {
		if (r.kode.startsWith('4')) {
			const parts = r.kode.split('.');
			let current = '';
			parts.forEach((p) => {
				current = current ? `${current}.${p}` : p;
				if (current.split('.').length <= 3) {
					codes.add(current);
					uraianMap.set(current, current === r.kode ? r.uraian : uraianMap.get(current) || current);
				}
			});
		}
	});

	subGiat.subKegiatanList?.forEach((sg) => {
		sg.rincian?.forEach((r) => {
			if (r.kode.startsWith('5')) {
				const parts = r.kode.split('.');
				let current = '';
				parts.forEach((p) => {
					current = current ? `${current}.${p}` : p;
					if (current.split('.').length <= 3) {
						codes.add(current);
						uraianMap.set(current, current === r.kode ? r.uraian : uraianMap.get(current) || current);
					}
				});
			}
		});
	});

	uraianMap.set('4', 'PENDAPATAN DAERAH');
	uraianMap.set('5', 'BELANJA DAERAH');
	uraianMap.set('6', 'PEMBIAYAAN DAERAH');

	return Array.from(codes)
		.sort()
		.map((k) => ({ kode: k, group: k.split('.').length, uraian: uraianMap.get(k) || k }));
};
