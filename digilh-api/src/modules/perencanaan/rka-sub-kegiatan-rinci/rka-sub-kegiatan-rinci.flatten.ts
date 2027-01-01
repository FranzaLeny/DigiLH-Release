import { formatNumber } from '@core/utils/number';

import {
	GROUP_LEVEL,
	matchDana,
	type RkaSubGiatRinciAkunNode,
	type RkaSubGiatRinciTreeDanaInput,
	type RkaSubGiatRinciTreeRow
} from './rka-sub-kegiatan-rinci.tree';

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
