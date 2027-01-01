import type { LaporanRakGroup, LaporanRakItem } from '../../schema';
import { sanitizeSheetName } from './helpers';

export type RakRekapNode = {
	id: string;
	level: number; // 0: Urusan, 1: Bidang, 2: SKPD, 3: Sub SKPD, 4: Program, 5: Kegiatan, 6: Sub Kegiatan, 7+: Akun
	kode: string;
	uraian: string;
	isGroup: boolean;
	anggaran: number;
	totalRak: number;
	rak: number[]; // 12 elements
	sheetLink?: string;
	subGiatIndex: number;
};

export const cleanUraian = (rawText?: string, codeToRemove?: string): string => {
	if (!rawText) return '';
	let text = rawText.trim();
	if (codeToRemove && text.startsWith(codeToRemove)) {
		text = text.slice(codeToRemove.length).trim();
		text = text.replace(/^[-–.]\s*/, '').trim();
	} else {
		text = text.replace(/^[\d.]+\s*[-–]?\s*/, '').trim();
	}
	return text;
};

type TreeNode = {
	id: string;
	level: number;
	kode: string;
	uraian: string;
	isGroup: boolean;
	anggaran: number;
	totalRak: number;
	rak: number[];
	sheetLink?: string;
	subGiatIndex: number;
	children: Map<string, TreeNode>;
	accountItems?: LaporanRakItem[];
};

export const buildRakRekapTree = (groups: LaporanRakGroup[]): RakRekapNode[] => {
	const urusanMap = new Map<string, TreeNode>();

	groups.forEach((group, gIdx) => {
		const firstItem = group.laporan[0];
		const kodeSubGiat =
			firstItem?.kodeSubGiat ||
			(group.subKegiatan ? group.subKegiatan.split(' ')[0] : '') ||
			'0.00.00.0.00.0000';
		const parts = kodeSubGiat.split('.');

		// 0. Urusan (e.g. "2")
		const kodeUrusan = parts[0] || '0';
		const namaUrusan = cleanUraian(group.urusan, kodeUrusan) || 'URUSAN PEMERINTAHAN';
		let nodeUrusan = urusanMap.get(kodeUrusan);
		if (!nodeUrusan) {
			nodeUrusan = {
				id: `urusan-${kodeUrusan}`,
				level: 0,
				kode: kodeUrusan,
				uraian: namaUrusan,
				isGroup: true,
				anggaran: 0,
				totalRak: 0,
				rak: Array(12).fill(0),
				subGiatIndex: -1,
				children: new Map()
			};
			urusanMap.set(kodeUrusan, nodeUrusan);
		}

		// 1. Bidang Urusan (e.g. "2.11")
		const kodeBidur = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : kodeUrusan;
		const namaBidur = cleanUraian(group.bidangUrusan, kodeBidur) || 'BIDANG URUSAN';
		let nodeBidur = nodeUrusan.children.get(kodeBidur);
		if (!nodeBidur) {
			nodeBidur = {
				id: `bidur-${kodeBidur}`,
				level: 1,
				kode: kodeBidur,
				uraian: namaBidur,
				isGroup: true,
				anggaran: 0,
				totalRak: 0,
				rak: Array(12).fill(0),
				subGiatIndex: -1,
				children: new Map()
			};
			nodeUrusan.children.set(kodeBidur, nodeBidur);
		}

		// 2. SKPD (e.g. "2.11.0.00.0.00.01.0000")
		const kodeSkpd =
			firstItem?.kodeSkpd ||
			group.skpd?.split(' ')[0] ||
			firstItem?.kodeSubSkpd ||
			`${kodeBidur}.0.00.0.00.01.0000`;
		const namaSkpd = cleanUraian(group.skpd, kodeSkpd) || 'SKPD';
		let nodeSkpd = nodeBidur.children.get(kodeSkpd);
		if (!nodeSkpd) {
			nodeSkpd = {
				id: `skpd-${kodeSkpd}`,
				level: 2,
				kode: kodeSkpd,
				uraian: namaSkpd,
				isGroup: true,
				anggaran: 0,
				totalRak: 0,
				rak: Array(12).fill(0),
				subGiatIndex: -1,
				children: new Map()
			};
			nodeBidur.children.set(kodeSkpd, nodeSkpd);
		}

		// 3. Sub SKPD (Unit SKPD)
		const kodeSubSkpd = firstItem?.kodeSubSkpd || kodeSkpd;
		const namaSubSkpd = cleanUraian(group.subSkpd || group.skpd, kodeSubSkpd) || namaSkpd;
		const subSkpdKey = `${kodeSubSkpd}_sub`;
		let nodeSubSkpd = nodeSkpd.children.get(subSkpdKey);
		if (!nodeSubSkpd) {
			nodeSubSkpd = {
				id: `subskpd-${kodeSubSkpd}`,
				level: 3,
				kode: kodeSubSkpd,
				uraian: namaSubSkpd,
				isGroup: true,
				anggaran: 0,
				totalRak: 0,
				rak: Array(12).fill(0),
				subGiatIndex: -1,
				children: new Map()
			};
			nodeSkpd.children.set(subSkpdKey, nodeSubSkpd);
		}

		// 4. Program (e.g. "2.11.01")
		const kodeProgram =
			firstItem?.kodeProgram ||
			(parts.length >= 3 ? `${parts[0]}.${parts[1]}.${parts[2]}` : kodeBidur);
		const namaProgram = cleanUraian(group.program, kodeProgram) || 'PROGRAM';
		let nodeProgram = nodeSubSkpd.children.get(kodeProgram);
		if (!nodeProgram) {
			nodeProgram = {
				id: `program-${kodeProgram}`,
				level: 4,
				kode: kodeProgram,
				uraian: namaProgram,
				isGroup: true,
				anggaran: 0,
				totalRak: 0,
				rak: Array(12).fill(0),
				subGiatIndex: -1,
				children: new Map()
			};
			nodeSubSkpd.children.set(kodeProgram, nodeProgram);
		}

		// 5. Kegiatan (e.g. "2.11.01.2.01")
		const kodeGiat =
			firstItem?.kodeGiat ||
			(parts.length >= 5
				? `${parts[0]}.${parts[1]}.${parts[2]}.${parts[3]}.${parts[4]}`
				: kodeProgram);
		const namaGiat = cleanUraian(group.kegiatan, kodeGiat) || 'KEGIATAN';
		let nodeGiat = nodeProgram.children.get(kodeGiat);
		if (!nodeGiat) {
			nodeGiat = {
				id: `giat-${kodeGiat}`,
				level: 5,
				kode: kodeGiat,
				uraian: namaGiat,
				isGroup: true,
				anggaran: 0,
				totalRak: 0,
				rak: Array(12).fill(0),
				subGiatIndex: -1,
				children: new Map()
			};
			nodeProgram.children.set(kodeGiat, nodeGiat);
		}

		// 6. Sub Kegiatan (e.g. "2.11.01.2.01.0001")
		const numStr = String(gIdx + 1).padStart(2, '0');
		const subGiatCode = group.subKegiatan || 'SubGiat';
		const rawSheetName = `${numStr}_${subGiatCode}`;
		const sheetLink = sanitizeSheetName(rawSheetName);
		const namaSubGiat =
			cleanUraian(group.subKegiatan, kodeSubGiat) || firstItem?.namaSubGiat || 'SUB KEGIATAN';

		const nodeSubGiat: TreeNode = {
			id: `subgiat-${group.subGiatId || kodeSubGiat}-${gIdx}`,
			level: 6,
			kode: kodeSubGiat,
			uraian: namaSubGiat,
			isGroup: true,
			anggaran: 0,
			totalRak: 0,
			rak: Array(12).fill(0),
			sheetLink,
			subGiatIndex: gIdx + 1,
			children: new Map(),
			accountItems: group.laporan.filter((item) => item.kodeAkun !== '5')
		};

		nodeGiat.children.set(`${kodeSubGiat}-${gIdx}`, nodeSubGiat);
	});

	// Function to calculate node sums from leaf accounts
	const calculateSums = (node: TreeNode): { anggaran: number; totalRak: number; rak: number[] } => {
		if (node.accountItems && node.accountItems.length > 0) {
			// Sub Kegiatan node: sum from leaf accounts
			const leafAccounts = node.accountItems.filter((it) => !it.isGroup);
			const monthly = Array(12).fill(0);
			let totalPagu = 0;
			let totalR = 0;

			leafAccounts.forEach((leaf) => {
				const leafRak = leaf.rak || [];
				for (let m = 0; m < 12; m++) {
					monthly[m] += leafRak[m] || 0;
				}
				totalPagu += leaf.nilai || leaf.nilaiRak || 0;
				totalR += leaf.nilaiRak || leafRak.reduce((acc, curr) => acc + (curr || 0), 0);
			});

			node.anggaran = totalPagu;
			node.totalRak = totalR;
			node.rak = monthly;
			return { anggaran: totalPagu, totalRak: totalR, rak: monthly };
		}

		// Parent node: sum from child nodes
		const monthly = Array(12).fill(0);
		let totalPagu = 0;
		let totalR = 0;

		node.children.forEach((child) => {
			const childSums = calculateSums(child);
			totalPagu += childSums.anggaran;
			totalR += childSums.totalRak;
			for (let m = 0; m < 12; m++) {
				monthly[m] += childSums.rak[m];
			}
		});

		node.anggaran = totalPagu;
		node.totalRak = totalR;
		node.rak = monthly;
		return { anggaran: totalPagu, totalRak: totalR, rak: monthly };
	};

	// Calculate sums for all trees
	urusanMap.forEach((u) => calculateSums(u));

	// Flatten tree to array
	const result: RakRekapNode[] = [];

	const flattenNode = (node: TreeNode) => {
		result.push({
			id: node.id,
			level: node.level,
			kode: node.kode,
			uraian: node.uraian,
			isGroup: node.isGroup,
			anggaran: node.anggaran,
			totalRak: node.totalRak,
			rak: [...node.rak],
			sheetLink: node.sheetLink,
			subGiatIndex: node.subGiatIndex
		});

		// If this is a Sub Kegiatan, append its account rows
		if (node.accountItems && node.accountItems.length > 0) {
			node.accountItems.forEach((it) => {
				const segs = it.kodeAkun.split('.').length;
				const level = 5 + segs; // e.g. 5.1 -> 7, 5.1.02 -> 8, etc.
				const itemRak = Array(12).fill(0);
				for (let m = 0; m < 12; m++) {
					itemRak[m] = it.rak?.[m] || 0;
				}
				const leafRakTotal = it.nilaiRak || itemRak.reduce((acc, v) => acc + (v || 0), 0);

				result.push({
					id: `akun-${it.id || it.kodeAkun}`,
					level,
					kode: it.kodeAkun,
					uraian: it.namaAkun,
					isGroup: it.isGroup,
					anggaran: it.nilai || leafRakTotal,
					totalRak: leafRakTotal,
					rak: itemRak,
					subGiatIndex: node.subGiatIndex
				});
			});
		} else {
			// Otherwise visit children in sorted order
			const sortedChildren = [...node.children.values()].sort((a, b) => a.kode.localeCompare(b.kode));
			sortedChildren.forEach((child) => flattenNode(child));
		}
	};

	const sortedUrusan = [...urusanMap.values()].sort((a, b) => a.kode.localeCompare(b.kode));
	sortedUrusan.forEach((u) => flattenNode(u));

	return result;
};
