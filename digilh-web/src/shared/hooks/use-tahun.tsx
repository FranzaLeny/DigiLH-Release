'use client';

import { useEffect, useState } from 'react';

import { getYear } from '../utils/date';

export const useTahun = () => {
	const [tahun, setTahun] = useState<number>(getYear());
	useEffect(() => {
		if (typeof localStorage !== 'undefined') {
			const tahun = localStorage?.getItem('tahun');
			const currYear = getYear(tahun);
			setTahun(currYear);
		}
	}, []);

	const handleSetTahun = (tahun: number) => {
		setTahun(tahun);
		if (typeof localStorage !== 'undefined') {
			localStorage?.setItem('tahun', String(tahun));
		}
	};
	return { tahun, setTahun: handleSetTahun };
};
