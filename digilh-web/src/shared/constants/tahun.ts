export const getTahunRange = (startYear = 2024, endYear?: number) => {
	const t = new Date().getFullYear();
	const _endYear = endYear || t + 1;

	return Array.from({ length: _endYear - startYear + 1 }, (_, i) => startYear + i);
};

export const getTahunOptions = (startYear = 2024, endYear?: number) => {
	return getTahunRange(startYear, endYear).map((tahun) => ({
		value: String(tahun),
		label: String(tahun)
	}));
};
