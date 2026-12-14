import type { Worksheet } from 'exceljs';

let cachedCanvasCtx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null = null;

const getCanvasContext = () => {
	if (!cachedCanvasCtx) {
		if (typeof OffscreenCanvas !== 'undefined') {
			const canvas = new OffscreenCanvas(300, 150);
			cachedCanvasCtx = canvas.getContext('2d');
		} else if (typeof document !== 'undefined') {
			const canvas = document.createElement('canvas');
			cachedCanvasCtx = canvas.getContext('2d');
		}
	}
	return cachedCanvasCtx;
};

/** Menghitung jumlah baris wrap menggunakan OffscreenCanvas 2D measureText */
const countWrappedLinesCanvas = (
	text: string,
	availableWidthColUnits: number,
	fontSizePt: number,
	isBold: boolean
): number => {
	const ctx = getCanvasContext();
	if (!ctx) {
		// Fallback ke metode estimasi tabel karakter jika Canvas tidak didukung
		return 0;
	}

	ctx.font = `${isBold ? 'bold ' : ''}${fontSizePt}pt Arial`;
	const zeroWidthPx = ctx.measureText('0').width || 7;
	const availableWidthPx = availableWidthColUnits * zeroWidthPx;

	if (availableWidthPx <= 0) return 1;

	const explicitLines = text.split('\n');
	let totalLines = 0;

	for (const line of explicitLines) {
		if (line.length === 0) {
			totalLines += 1;
			continue;
		}

		const tokens = line.split(/(\s+)/);
		let currentLineWidthPx = 0;
		let lineCount = 1;

		for (const token of tokens) {
			if (token.length === 0) continue;

			const tokenWidthPx = ctx.measureText(token).width;
			if (currentLineWidthPx > 0 && currentLineWidthPx + tokenWidthPx > availableWidthPx) {
				lineCount++;

				if (tokenWidthPx > availableWidthPx) {
					let remainingPx = availableWidthPx;
					for (const char of token) {
						const charWPx = ctx.measureText(char).width;
						if (charWPx > remainingPx && remainingPx < availableWidthPx) {
							lineCount++;
							remainingPx = availableWidthPx;
						}
						remainingPx -= charWPx;
					}
					currentLineWidthPx = availableWidthPx - remainingPx;
				} else {
					currentLineWidthPx = tokenWidthPx;
				}
			} else {
				currentLineWidthPx += tokenWidthPx;
			}
		}

		totalLines += lineCount;
	}

	return Math.max(totalLines, 1);
};

export const adjustMergedRowHeights = (
	ws: Worksheet,
	{
		startRow = 1,
		endRow,
		defaultRowHeight = 14.4,
		fontSizePt = 10
	}: { startRow?: number; endRow?: number; defaultRowHeight?: number; fontSizePt?: number } = {}
) => {
	const lastRow = endRow ?? ws.lastRow?.number ?? 0;
	if (lastRow === 0) return;

	const merges: string[] = (ws.model as { merges?: string[] })?.merges ?? [];

	const parsedMerges = merges.map((rangeStr) => {
		const [startCellStr, endCellStr] = rangeStr.split(':');
		const startCell = ws.getCell(startCellStr);
		const endCell = ws.getCell(endCellStr || startCellStr);
		return {
			top: Number(startCell.row),
			left: Number(startCell.col),
			bottom: Number(endCell.row),
			right: Number(endCell.col)
		};
	});

	const lineHeightPt = fontSizePt * 1.35;
	const rowPadding = 0;
	const cellPadding = 1;

	for (let rowNum = startRow; rowNum <= lastRow; rowNum++) {
		const row = ws.getRow(rowNum);
		if (row.height) continue;

		let maxHeight = defaultRowHeight;

		const mergesInRow = parsedMerges.filter((m) => m.top === rowNum && m.bottom === rowNum);

		for (const merge of mergesInRow) {
			const masterCell = ws.getCell(rowNum, merge.left);
			const alignment = masterCell.alignment || {};

			if (alignment.shrinkToFit) continue;
			if (!alignment.wrapText) continue;

			const cellValue = masterCell.value;
			if (typeof cellValue !== 'string') continue;
			if (!cellValue) continue;

			let mergedWidth = 0;
			for (let col = merge.left; col <= merge.right; col++) {
				const wCol = ws.getColumn(col).width;
				mergedWidth += (wCol || 8.77) - 0.77;
			}

			const isBold = !!masterCell.font?.bold;
			const availableWidth = Math.max(mergedWidth - cellPadding, 1);
			const lineCount = countWrappedLinesCanvas(cellValue, availableWidth, fontSizePt, isBold);
			const calculatedHeight = lineCount * lineHeightPt + rowPadding;

			if (calculatedHeight > maxHeight) {
				maxHeight = calculatedHeight;
			}
		}

		if (maxHeight > defaultRowHeight) {
			row.height = maxHeight;
		}
	}
};
