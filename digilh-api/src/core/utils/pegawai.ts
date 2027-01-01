export const romanToInt = (s?: string | null): number => {
	if (!s) return 0;

	const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 } as const;
	const upper = s.trim().toUpperCase();

	let total = 0;

	for (let i = 0; i < upper.length; i++) {
		const current: number = map[upper[i]] ?? 0;
		const next: number | undefined = map[upper[i + 1]];

		if (next !== undefined && next > current) {
			total += next - current;
			i++;
		} else {
			total += current;
		}
	}

	return total;
};

export interface PangkatGolonganSort {
	golongan: string | null;
	ruang: string | null;
}

export const sortPangkat = (
	a: PangkatGolonganSort | null,
	b: PangkatGolonganSort | null
): number => {
	if (!a?.golongan && !b?.golongan) return 0;
	if (a?.golongan === b?.golongan) {
		return (a?.ruang || 'z').localeCompare(b?.ruang || 'z');
	}
	return romanToInt(a?.golongan) - romanToInt(b?.golongan);
};

export const eselonToString = (eselon: number | null): string => {
	const numberEselon = typeof eselon === 'number' ? eselon : 0;
	const eselonMap: Record<number, string> = {
		1: 'Eselon I',
		2: 'Eselon II',
		3: 'Eselon III',
		4: 'Eselon IV'
	};
	return eselonMap[numberEselon] || '';
};

export interface PangkatSnapshotInput {
	pangkat: string | null;
	golongan: string;
	ruang: string | null;
}

export const formatPangkatSnapshot = (pg?: PangkatSnapshotInput | null): string | null => {
	if (!pg) return null;
	const gol = pg.ruang ? `${pg.golongan}/${pg.ruang}` : pg.golongan;
	return pg.pangkat ? `${pg.pangkat} (${gol})` : gol;
};
