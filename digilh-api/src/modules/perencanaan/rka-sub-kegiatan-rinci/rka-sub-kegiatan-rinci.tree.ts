const GROUP_LEVEL = {
	KELOMPOK: 7,
	KETERANGAN: 8,
	ITEM_DETAIL: 9,
	JUMLAH_SUB_KEGIATAN: 10,
	MAX_AKUN_PARENT: 6
} as const;

export interface RkaSubGiatRinciTreeDanaInput {
	id: string;
	nama: string;
	sipdId: number | null;
	sipdSumberDanaId: number | null;
	pagu: number;
}

export interface RkaSubGiatRinciTreeItemInput {
	id: string;
	kodeAkun: string;
	namaStandarHarga: string | null;
	spek: string | null;
	koefisien: string | null;
	koefisienMurni: string | null;
	sat1: string | null;
	sat2: string | null;
	sat3: string | null;
	sat4: string | null;
	vol1: number | null;
	vol2: number | null;
	vol3: number | null;
	vol4: number | null;
	volume: number | null;
	volumeMurni: number | null;
	hargaSatuan: number;
	hargaSatuanMurni: number;
	pajak: number | null;
	pajakMurni: number | null;
	totalHarga: number | null;
	totalHargaMurni: number | null;
	kelompokId: string | null;
	keteranganId: string | null;
	akunLevel: number | null;
	akunNama: string | null;
	kelompokNama: string | null;
	kelompokIsPaket?: number | null;
	sipdDanaId: number | null;
	keteranganNama: string | null;
	rkaSubGiatDanaId: string | null;
	sipdId: number | null;
	jenisBl?: string | null;
	lokusAkunTeks?: string | null;
}

export interface RkaSubGiatRinciKelompokNode {
	id: string;
	nama: string;
	isPaket: number;
	rkaSubGiatDanaId: string;
	sipdDanaId: number | null;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	keterangans: Map<string, RkaSubGiatRinciKeteranganNode>;
}

export interface RkaSubGiatRinciKeteranganNode {
	id: string;
	nama: string;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	items: RkaSubGiatRinciTreeItemInput[];
}

export interface RkaSubGiatRinciAkunNode {
	kodeSubGiat: string;
	kode: string;
	nama: string;
	level: number;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	children: Map<string, RkaSubGiatRinciAkunNode>;
	groups: Map<string, RkaSubGiatRinciKelompokNode>;
}

export interface RkaSubGiatRinciTreeRow {
	id: string;
	keteranganId: string;
	kelompokId: string;
	kode: string;
	namaDana: string;
	spek: string;
	koefisien: string;
	koefisienMurni: string;
	hargaSatuan: number;
	hargaSatuanMurni: number;
	pajak: number;
	pajakMurni: number;
	satuan: string;
	satuanMurni: string;
	volume: number[];
	volumeMurni: number;
	isPaket: number;
	lokusAkunTeks: string | null;
	jenisBl: string | null;
	noUrut: number;
	uraian: string;
	group: number;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	isDeleted: boolean;
	isSipdDanaMismatch: boolean;
}

export const formatNumber = (val: string | number | null | undefined): number => {
	if (!val) return 0;
	return typeof val === 'number' ? val : Number(val) || 0;
};

const DEFAULT_RINCIAN_ROW = {
	kode: '',
	namaDana: '',
	spek: '',
	koefisien: '',
	koefisienMurni: '',
	hargaSatuan: 0,
	hargaSatuanMurni: 0,
	pajak: 0,
	pajakMurni: 0,
	satuan: '',
	satuanMurni: '',
	volume: [] as number[],
	volumeMurni: 0,
	isPaket: 0,
	lokusAkunTeks: null as string | null,
	jenisBl: null as string | null,
	isSipdDanaMismatch: false
};

const matchDana = (
	rkaSubGiatDanaList: RkaSubGiatRinciTreeDanaInput[],
	rkaSubGiatDanaId?: string | null,
	sipdDanaId?: number | null
): RkaSubGiatRinciTreeDanaInput | undefined => {
	if (rkaSubGiatDanaList.length === 0) return undefined;

	if (rkaSubGiatDanaId) {
		const match = rkaSubGiatDanaList.find((d) => d.id === rkaSubGiatDanaId);
		if (match) return match;
	}

	return rkaSubGiatDanaList.find(
		(d) => d.sipdSumberDanaId === sipdDanaId || d.sipdId === sipdDanaId
	);
};

export const buildAkunHierarchyTree = <T extends RkaSubGiatRinciTreeDanaInput>({
	subGiatRinciItems,
	akunLookup,
	rkaSubGiatDanaList,
	kodeSubGiat
}: {
	subGiatRinciItems: RkaSubGiatRinciTreeItemInput[];
	kodeSubGiat: string;
	akunLookup: Map<string, { namaAkun: string; level: number }>;
	rkaSubGiatDanaList: T[];
}): {
	roots: Map<string, RkaSubGiatRinciAkunNode>;
	mappedDanaList: Array<T & { paguRinci: number }>;
} => {
	const roots = new Map<string, RkaSubGiatRinciAkunNode>();
	const danaTotals = new Map<string, number>();

	for (const item of subGiatRinciItems) {
		const matchedDana = matchDana(rkaSubGiatDanaList, item.rkaSubGiatDanaId, item.sipdDanaId);
		if (matchedDana?.id) {
			const currentTotal = danaTotals.get(matchedDana.id) || 0;
			danaTotals.set(matchedDana.id, currentTotal + formatNumber(item.totalHarga));
		}

		const parts = item.kodeAkun.split('.');
		let currentParent: RkaSubGiatRinciAkunNode | undefined;

		for (let lvl = 1; lvl <= parts.length; lvl++) {
			const currentCode = parts.slice(0, lvl).join('.');
			const akunMeta = akunLookup.get(currentCode) || {
				namaAkun: item.akunNama,
				level: item.akunLevel
			};

			if (lvl === 1) {
				let rootNode = roots.get(currentCode);
				if (!rootNode) {
					rootNode = {
						kodeSubGiat,
						kode: currentCode,
						nama: akunMeta.namaAkun || '-',
						level: 1,
						totalHarga: 0,
						totalHargaMurni: 0,
						selisih: 0,
						children: new Map(),
						groups: new Map()
					};
					roots.set(currentCode, rootNode);
				}
				currentParent = rootNode;
			} else {
				const parent = currentParent!;
				let childNode = parent.children.get(currentCode);
				if (!childNode) {
					childNode = {
						kodeSubGiat,
						kode: currentCode,
						nama: akunMeta.namaAkun || '-',
						level: lvl,
						totalHarga: 0,
						totalHargaMurni: 0,
						selisih: 0,
						children: new Map(),
						groups: new Map()
					};
					parent.children.set(currentCode, childNode);
				}
				currentParent = childNode;
			}
		}

		const leafNode = currentParent!;
		const kelId = item.kelompokId;
		const groupKey = `${item.rkaSubGiatDanaId || item.sipdDanaId || 'none'}_${kelId}`;
		let kelNode = leafNode.groups.get(groupKey);
		if (!kelNode) {
			kelNode = {
				id: kelId || '0',
				nama: item.kelompokNama || '-',
				isPaket: item.kelompokIsPaket ?? 0,
				rkaSubGiatDanaId: item.rkaSubGiatDanaId || '0',
				sipdDanaId: item.sipdDanaId || 0,
				totalHarga: 0,
				totalHargaMurni: 0,
				selisih: 0,
				keterangans: new Map()
			};
			leafNode.groups.set(groupKey, kelNode);
		}

		const ketId = item.keteranganId;
		let ketNode = kelNode.keterangans.get(ketId || '0');
		if (!ketNode) {
			ketNode = {
				id: ketId || '0',
				nama: item.keteranganNama || '-',
				totalHarga: 0,
				totalHargaMurni: 0,
				selisih: 0,
				items: []
			};
			kelNode.keterangans.set(ketId || '0', ketNode);
		}
		ketNode.items.push(item);
	}

	const mappedDanaList = rkaSubGiatDanaList.map((d) => ({
		...d,
		paguRinci: danaTotals.get(d.id) || 0
	}));

	return { roots, mappedDanaList };
};

export const calculateBottomUpTotals = (
	roots: Map<string, RkaSubGiatRinciAkunNode>
): { globalTotalHarga: number; globalTotalHargaMurni: number } => {
	let globalTotalHarga = 0;
	let globalTotalHargaMurni = 0;

	const processAkunNode = (node: RkaSubGiatRinciAkunNode) => {
		let sumHarga = 0;
		let sumHargaMurni = 0;

		if (node.children.size > 0) {
			for (const childNode of node.children.values()) {
				processAkunNode(childNode);
				sumHarga += childNode.totalHarga;
				sumHargaMurni += childNode.totalHargaMurni;
			}
		}

		if (node.groups.size > 0) {
			for (const kelNode of node.groups.values()) {
				let kelSumHarga = 0;
				let kelSumHargaMurni = 0;

				for (const ketNode of kelNode.keterangans.values()) {
					let ketSumHarga = 0;
					let ketSumHargaMurni = 0;

					for (const item of ketNode.items) {
						ketSumHarga += formatNumber(item.totalHarga);
						ketSumHargaMurni += formatNumber(item.totalHargaMurni);
					}

					ketNode.totalHarga = ketSumHarga;
					ketNode.totalHargaMurni = ketSumHargaMurni;
					ketNode.selisih = ketNode.totalHarga - ketNode.totalHargaMurni;

					kelSumHarga += ketSumHarga;
					kelSumHargaMurni += ketSumHargaMurni;
				}

				kelNode.totalHarga = kelSumHarga;
				kelNode.totalHargaMurni = kelSumHargaMurni;
				kelNode.selisih = kelNode.totalHarga - kelNode.totalHargaMurni;

				sumHarga += kelSumHarga;
				sumHargaMurni += kelSumHargaMurni;
			}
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
		processAkunNode(rootNode);
	}

	return { globalTotalHarga, globalTotalHargaMurni };
};

export const flattenAkunHierarchy = (
	roots: Map<string, RkaSubGiatRinciAkunNode>,
	isPerubahan: boolean,
	rkaSubGiatDanaList: RkaSubGiatRinciTreeDanaInput[] = []
): RkaSubGiatRinciTreeRow[] => {
	const rincianRows: RkaSubGiatRinciTreeRow[] = [];
	let noUrut = 1;

	const addAkunRow = (node: RkaSubGiatRinciAkunNode) => {
		rincianRows.push({
			...DEFAULT_RINCIAN_ROW,
			noUrut: noUrut++,
			uraian: node.nama,
			group: node.level,
			totalHarga: node.totalHarga,
			totalHargaMurni: isPerubahan ? node.totalHargaMurni : 0,
			selisih: isPerubahan ? node.selisih : 0,
			isDeleted: !node.totalHarga && !node.totalHargaMurni,
			kode: node.kode,
			id: `${node.kodeSubGiat}_${node.kode}`,
			kelompokId: node.kode,
			keteranganId: node.kode
		});

		if (node.children.size > 0) {
			const sortedChildCodes = [...node.children.keys()].sort();
			for (const childCode of sortedChildCodes) {
				addAkunRow(node.children.get(childCode)!);
			}
		}

		if (node.groups.size > 0) {
			const sortedGroupKeys = [...node.groups.keys()].sort((a, b) => a.localeCompare(b));

			for (const groupKey of sortedGroupKeys) {
				const kelNode = node.groups.get(groupKey)!;
				const groupId = `${node.kode}_${groupKey}`;
				const firstKetNode = kelNode.keterangans.values().next().value;
				const firstItem = firstKetNode?.items[0];
				const matchedDana = matchDana(
					rkaSubGiatDanaList,
					firstItem?.rkaSubGiatDanaId ?? kelNode.rkaSubGiatDanaId,
					firstItem?.sipdDanaId ?? kelNode.sipdDanaId
				);

				rincianRows.push({
					...DEFAULT_RINCIAN_ROW,
					noUrut: noUrut++,
					uraian: kelNode.nama,
					group: GROUP_LEVEL.KELOMPOK,
					isPaket: kelNode.isPaket,
					totalHarga: kelNode.totalHarga,
					totalHargaMurni: isPerubahan ? kelNode.totalHargaMurni : 0,
					selisih: isPerubahan ? kelNode.selisih : 0,
					isDeleted: !kelNode.totalHarga && !kelNode.totalHargaMurni,
					kode: node.kode,
					namaDana: matchedDana?.nama || '',
					id: groupId,
					kelompokId: kelNode.id,
					keteranganId: kelNode.id
				});

				const sortedKetIds = [...kelNode.keterangans.keys()].sort((a, b) => {
					const nameA = kelNode.keterangans.get(a)!.nama || '';
					const nameB = kelNode.keterangans.get(b)!.nama || '';
					return nameA.localeCompare(nameB);
				});

				for (const ketId of sortedKetIds) {
					const ketNode = kelNode.keterangans.get(ketId)!;

					rincianRows.push({
						...DEFAULT_RINCIAN_ROW,
						noUrut: noUrut++,
						uraian: ketNode.nama,
						group: GROUP_LEVEL.KETERANGAN,
						totalHarga: ketNode.totalHarga,
						totalHargaMurni: isPerubahan ? ketNode.totalHargaMurni : 0,
						selisih: isPerubahan ? ketNode.selisih : 0,
						isDeleted: !ketNode.totalHarga && !ketNode.totalHargaMurni,
						kode: node.kode,
						id: `${groupId}_${ketId}`,
						kelompokId: kelNode.id,
						keteranganId: ketNode.id
					});

					const sortedItems = [...ketNode.items].sort((a, b) => {
						if (isPerubahan) {
							const nameA = `${a.namaStandarHarga}${a.spek}`;
							const nameB = `${b.namaStandarHarga}${b.spek}`;
							return nameA.localeCompare(nameB);
						}
						return (a.sipdId || 0) - (b.sipdId || 0);
					});

					for (const item of sortedItems) {
						const satuan = [item.sat1, item.sat2, item.sat3, item.sat4].filter(Boolean).join(' x ');
						const satuanMurni =
							item.koefisienMurni
								?.split(' x ')
								.filter(Boolean)
								.map((sat) => {
									const [_, ...sats] = sat.split(' ');
									return sats.join(' ');
								})
								.join(' x ') || '';

						const volume = [item.vol1, item.vol2, item.vol3, item.vol4].filter(Boolean) as number[];
						const hargaTotalVal = formatNumber(item.totalHarga);
						const hargaTotalMurniVal = isPerubahan ? formatNumber(item.totalHargaMurni) : 0;
						const hargaSatuanVal = formatNumber(item.hargaSatuan);
						const hargaSatuanMurniVal = isPerubahan ? formatNumber(item.hargaSatuanMurni) : 0;
						const uraian = item.namaStandarHarga || item.akunNama || '-';
						const isSipdDanaMismatch =
							item.sipdDanaId !== null &&
							item.sipdDanaId !== undefined &&
							!rkaSubGiatDanaList.some(
								(d) => d.sipdSumberDanaId === item.sipdDanaId || d.sipdId === item.sipdDanaId
							);

						rincianRows.push({
							...DEFAULT_RINCIAN_ROW,
							noUrut: noUrut++,
							uraian,
							group: GROUP_LEVEL.ITEM_DETAIL,
							totalHarga: hargaTotalVal,
							totalHargaMurni: hargaTotalMurniVal,
							selisih: isPerubahan ? hargaTotalVal - hargaTotalMurniVal : 0,
							isDeleted: hargaTotalVal === 0 && hargaTotalMurniVal === 0,
							spek: item.spek || '-',
							koefisien: item.koefisien || '-',
							satuanMurni: isPerubahan && hargaTotalMurniVal ? satuanMurni : '-',
							koefisienMurni: isPerubahan && hargaTotalMurniVal ? item.koefisienMurni || '-' : '-',
							hargaSatuan: hargaSatuanVal,
							hargaSatuanMurni: hargaSatuanMurniVal,
							pajak: item.pajak || 0,
							pajakMurni: isPerubahan && hargaTotalMurniVal ? item.pajakMurni || 0 : 0,
							satuan,
							volume,
							volumeMurni: isPerubahan ? formatNumber(item.volumeMurni) : 0,
							lokusAkunTeks: item.lokusAkunTeks ?? null,
							jenisBl: item.jenisBl ?? null,
							isSipdDanaMismatch,
							kode: node.kode,
							kelompokId: kelNode.id,
							keteranganId: ketNode.id,
							id: item.id
						});
					}
				}
			}
		}
	};

	const sortedRootCodes = [...roots.keys()].sort();
	for (const rootCode of sortedRootCodes) {
		addAkunRow(roots.get(rootCode)!);
	}

	return rincianRows;
};

export const appendJumlahSubKegiatanRow = ({
	rincianRows,
	subGiatId,
	globalTotalHarga,
	globalTotalHargaMurni,
	isPerubahan
}: {
	rincianRows: RkaSubGiatRinciTreeRow[];
	subGiatId: string;
	globalTotalHarga: number;
	globalTotalHargaMurni: number;
	isPerubahan: boolean;
}): RkaSubGiatRinciTreeRow[] => {
	const maxNoUrut = rincianRows.length > 0 ? rincianRows[rincianRows.length - 1].noUrut : 0;
	return [
		...rincianRows,
		{
			...DEFAULT_RINCIAN_ROW,
			noUrut: maxNoUrut + 1,
			uraian: 'JUMLAH SUB KEGIATAN',
			group: GROUP_LEVEL.JUMLAH_SUB_KEGIATAN,
			totalHarga: globalTotalHarga,
			totalHargaMurni: isPerubahan ? globalTotalHargaMurni : 0,
			selisih: isPerubahan ? globalTotalHarga - globalTotalHargaMurni : 0,
			isDeleted: false,
			id: subGiatId,
			kelompokId: subGiatId,
			keteranganId: subGiatId
		}
	];
};
