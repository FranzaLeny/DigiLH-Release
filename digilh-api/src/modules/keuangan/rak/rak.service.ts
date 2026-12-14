import { findAkunByKodes, findRakList } from './rak.repository';

const uniq = <T>(arr: T[]): T[] => Array.from(new Set(arr));
const keyBy = <T>(arr: T[], key: keyof T): Record<string, T> =>
	arr.reduce(
		(acc, item) => {
			acc[item[key] as unknown as string] = item;
			return acc;
		},
		{} as Record<string, T>
	);

interface RakGroupedItem {
	kodeAkun: string;
	namaAkun: string;
	isGroup: boolean;
	rak: number[];
	spj: { realisasi: number[]; nilaiRealisasi: number };
	subGiatId: string;
	jadwalId: string;
	nilai: number;
	nilaiRak: number;
	id: string;
}

interface ResponseLaporanRak {
	subGiatId: string;
	laporan: RakGroupedItem[];
	urusan: string; // [kode] nama urusan
	bidangUrusan: string; // [kode] nama bidang urusan
	skpd: string; // [kode] nama skpd
	subSkpd: string; // [kode] nama sub skpd
	program: string; // [kode] nama program
	kegiatan: string; // [kode] nama kegiatan
	subKegiatan: string; // [kode] nama sub kegiatan
	nilaiAnggaran: number;
}

const formatKodeNama = (kode?: string, nama?: string): string => {
	if (!kode && !nama) return '';
	if (!kode) return nama || '';
	if (!nama) return `${kode}`;
	return `${kode} ${nama}`;
};

export const getLaporanRak = async (query: {
	jadwalId?: string;
	skpdId?: string;
	rkaSubGiatId?: string;
}): Promise<ResponseLaporanRak[]> => {
	const { skpdId, jadwalId, rkaSubGiatId } = query;

	const rakList = await findRakList({ query: { jadwalId, skpdId, rkaSubGiatId } });

	if (!rakList || rakList.length === 0) {
		return [];
	}
	const tahun = rakList[0].tahun;

	// Collect all parent and current kodeAkun
	const kodesAkun = uniq(rakList.map((r) => r.kodeAkun).filter(Boolean) as string[])
		?.flatMap((x: string) => {
			const parts = x.split('.');
			const kodes = parts.map((_: string, index: number) =>
				index < 5 ? parts.slice(0, index + 1).join('.') : ''
			);
			return kodes;
		})
		.filter(Boolean);

	const uniqKodesAkun = uniq(kodesAkun);

	const dataAkun = await findAkunByKodes({ kodes: uniqKodesAkun, tahun });
	const akunByKey = keyBy(dataAkun, 'kodeAkun');

	const data = rakList.reduce(
		(
			acc: Record<
				string,
				Omit<ResponseLaporanRak, 'laporan'> & { laporan: Record<string, RakGroupedItem> }
			>,
			item
		) => {
			const id = item.rkaSubGiatId;
			if (!acc[id]) {
				acc[id] = {
					subGiatId: id,
					urusan: formatKodeNama(item.kodeUrusan, item.namaUrusan),
					bidangUrusan: formatKodeNama(item.kodeBidangUrusan, item.namaBidangUrusan),
					skpd: formatKodeNama(item.kodeSkpd, item.namaSkpd),
					subSkpd: formatKodeNama(item.kodeSubSkpd, item.namaSubSkpd),
					program: formatKodeNama(item.kodeProgram, item.namaProgram),
					kegiatan: formatKodeNama(item.kodeGiat, item.namaGiat),
					subKegiatan: formatKodeNama(item.kodeSubGiat, item.namaSubGiat),
					nilaiAnggaran: 0,
					laporan: {}
				};
			}

			acc[id].nilaiAnggaran += item.nilai || 0;

			const akun = item.kodeAkun;
			const parts = akun.split('.');

			parts.forEach((_: string, index: number) => {
				const akunKey = parts.slice(0, index + 1).join('.');
				if (!acc[id].laporan[akunKey]) {
					const namaAkun = akunByKey?.[akunKey]?.namaAkun || item.namaAkun;
					const idRak = akunKey === akun ? `${id}-${item.id}` : `${id}-${akunKey}-${item.id}`;
					const realisasi = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
					if (item.spj?.realisasi) {
						for (let i = 0; i < 12; i++) {
							realisasi[i] = item.spj.realisasi[i] || 0;
						}
					}
					const rakArr = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
					if (item.rak) {
						for (let i = 0; i < 12; i++) {
							rakArr[i] = item.rak[i] || 0;
						}
					}

					acc[id].laporan[akunKey] = {
						kodeAkun: akunKey,
						namaAkun,
						isGroup: item.kodeAkun !== akunKey,
						rak: rakArr,
						spj: { realisasi, nilaiRealisasi: (item.spj?.realisasi || []).reduce((a, b) => a + b, 0) },
						subGiatId: item.subGiatId,
						jadwalId: item.jadwalId,
						nilai: item.nilai || 0,
						nilaiRak: item.nilaiRak || 0,
						id: idRak
					};
				} else {
					for (let i = 0; i < 12; i++) {
						acc[id].laporan[akunKey].rak[i] += item.rak?.[i] || 0;
						acc[id].laporan[akunKey].spj.realisasi[i] += item.spj?.realisasi?.[i] || 0;
					}
					acc[id].laporan[akunKey].nilai += item.nilai || 0;
					acc[id].laporan[akunKey].nilaiRak += item.nilaiRak || 0;
					acc[id].laporan[akunKey].spj.nilaiRealisasi += (item.spj?.realisasi || []).reduce(
						(a, b) => a + b,
						0
					);
				}
			});
			return acc;
		},
		{}
	);

	const results: ResponseLaporanRak[] = Object.values(data).map((group) => ({
		subGiatId: group.subGiatId,
		laporan: Object.values(group.laporan).sort((a, b) =>
			a.kodeAkun.localeCompare(b.kodeAkun, undefined, { numeric: true })
		),
		urusan: group.urusan,
		bidangUrusan: group.bidangUrusan,
		skpd: group.skpd,
		subSkpd: group.subSkpd,
		program: group.program,
		kegiatan: group.kegiatan,
		subKegiatan: group.subKegiatan,
		nilaiAnggaran: group.nilaiAnggaran
	}));

	return results;
};
