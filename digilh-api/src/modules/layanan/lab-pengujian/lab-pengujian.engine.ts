import { parseNumberFormat, parseRange } from '@core/utils/number';

export interface ParameterEvaluationInput {
	hasil?: string | null;
	bakuMutu?: string | null;
	jenisRumus?: 'do' | 'linear' | 'range' | 'none' | null;
}

export interface EvaluatedParameterResult {
	rasioCiLij: number | null;
	rasioCiLijBaru: number | null;
}

export interface PijCalculationResult {
	skorPij: number;
	evaluatedDetails: EvaluatedParameterResult[];
}

const DO_SATURATION_CIM = 7.5;

const LOG_CONSTANT_P = 5.0;

export const evaluateSingleParameter = (
	input: ParameterEvaluationInput
): EvaluatedParameterResult => {
	const ci = parseNumberFormat(input.hasil)?.value ?? null;
	const jenisRumus = input.jenisRumus;
	const rawBakuMutu = input.bakuMutu?.trim() ?? '';
	const standard = parseNumberFormat(rawBakuMutu)?.value;
	const range = parseRange(rawBakuMutu);
	const isDo = jenisRumus === 'do' && standard;
	const isRange = jenisRumus === 'range' && range;
	const isLinear = jenisRumus === 'linear' && standard;
	if (jenisRumus === 'none' || ci === null || !(isDo || isRange || isLinear)) {
		return { rasioCiLij: null, rasioCiLijBaru: null };
	}

	let rawRatio = 0;

	if (isDo) {
		if (DO_SATURATION_CIM - ci < 0) {
			rawRatio = 0.0;
		} else if (DO_SATURATION_CIM - standard !== 0) {
			rawRatio = (DO_SATURATION_CIM - ci) / (DO_SATURATION_CIM - standard);
		}
	} else if (isRange) {
		const { minValue: min, maxValue: max } = range;
		const idealCim = Number(((min + max) / 2).toFixed(4));

		if (ci < idealCim) {
			rawRatio = idealCim - min !== 0 ? (idealCim - ci) / (idealCim - min) : 0;
		} else if (ci === idealCim) {
			rawRatio = 0.0;
		} else {
			rawRatio = max - idealCim !== 0 ? (ci - idealCim) / (max - idealCim) : 0;
		}
	} else {
		const standard = parseNumberFormat(rawBakuMutu)?.value ?? 0;

		rawRatio = standard > 0 ? ci / standard : 0;
	}

	if (rawRatio < 0) {
		rawRatio = 0;
	}

	let normalizedRatio = rawRatio;
	if (rawRatio > 1.0) {
		normalizedRatio = 1.0 + LOG_CONSTANT_P * Math.log10(rawRatio);
	}

	return {
		rasioCiLij: Number(rawRatio.toFixed(6)),
		rasioCiLijBaru: Number(normalizedRatio.toFixed(6))
	};
};

export const calculatePij = (inputs: ParameterEvaluationInput[]): PijCalculationResult => {
	const evaluatedDetails = inputs.map(evaluateSingleParameter);

	const validNormalizedRatios = evaluatedDetails
		.map((d) => d.rasioCiLijBaru)
		.filter((r): r is number => r !== null && !Number.isNaN(r));

	if (validNormalizedRatios.length === 0) {
		return { skorPij: 0, evaluatedDetails };
	}

	const maxRatio = Math.max(...validNormalizedRatios);
	const sumRatio = validNormalizedRatios.reduce((acc, curr) => acc + curr, 0);
	const meanRatio = sumRatio / validNormalizedRatios.length;

	const pijSquare = (maxRatio * maxRatio + meanRatio * meanRatio) / 2.0;
	const skorPij = Number(Math.sqrt(pijSquare).toFixed(4));

	return { skorPij, evaluatedDetails };
};
