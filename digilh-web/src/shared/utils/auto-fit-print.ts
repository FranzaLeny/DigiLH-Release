// Constants for A4 dimensions & standard 96 DPI resolution
export const A4_HEIGHT_MM = 297;
export const A4_WIDTH_MM = 210;
export const PX_PER_MM = 96 / 25.4; // ≈ 3.7795275591 px/mm

// Minimum boundary limits
export const MIN_LINE_HEIGHT = 1.0;
export const MIN_FONT_SIZE = 9.0; // in pt
export const MIN_ZOOM = 60; // in %

// Standard baseline defaults
export const DEFAULT_LINE_HEIGHT = 2;
export const DEFAULT_FONT_SIZE = 12.0; // in pt
export const DEFAULT_ZOOM = 100; // in %

export type AutoFitConfig = {
	marginTop: number; // in mm
	marginBottom: number; // in mm
	paperHeightMm?: number; // in mm (default: A4_HEIGHT_MM = 297)
	paperWidthMm?: number; // in mm (default: A4_WIDTH_MM = 210)
	fontFamily?: string | null;
	paddingVertical?: string;
	paddingHorizontal?: string;
	defaultLineHeight?: number;
	minLineHeight?: number;
	lineHeightStep?: number;
	defaultFontSize?: number; // in pt
	minFontSize?: number; // in pt
	fontStep?: number; // in pt
};

export type AutoFitResult = {
	zoom: number; // 60 - 100 (percentage for CSS zoom)
	lineHeight: number; // 1.0 - 1.5
	fontSize: number; // 9 - 12 (pt)
	fitted: boolean; // whether document fits in 1 A4 page
};

/**
 * Calculates printable height in millimeters for target paper size.
 */
export const calculatePrintableHeightMm = (
	marginTopMm: number,
	marginBottomMm: number,
	paperHeightMm: number = A4_HEIGHT_MM
): number => {
	return Math.max(0, paperHeightMm - marginTopMm - marginBottomMm);
};

/**
 * Calculates printable height in CSS pixels at standard 96 DPI.
 * Includes a 2px safety buffer to prevent browser sub-pixel rounding overflows.
 */
export const calculatePrintableHeightPx = (
	marginTopMm: number,
	marginBottomMm: number,
	paperHeightMm: number = A4_HEIGHT_MM
): number => {
	const mm = calculatePrintableHeightMm(marginTopMm, marginBottomMm, paperHeightMm);
	return Math.max(0, Math.floor(mm * PX_PER_MM) - 2);
};

/**
 * Measures the given DOM element using an off-screen clone with cascading adjustments:
 * 1. Default settings (zoom 100%, lineHeight 1.25, fontSize 12pt)
 * 2. If overflowing, reduce line-height progressively down to 1.0
 * 3. If still overflowing, reduce font-size progressively down to 9pt
 * 4. If still overflowing, reduce CSS zoom down to 60%
 *
 * Uses CSS zoom (never CSS transform scale) so tables remain full-width.
 */
export const measureAndCalculateAutoFit = (
	element: HTMLElement,
	config: AutoFitConfig
): AutoFitResult => {
	const defaultLineHeight = config.defaultLineHeight ?? DEFAULT_LINE_HEIGHT;
	const minLineHeight = config.minLineHeight ?? MIN_LINE_HEIGHT;
	const lhStep = config.lineHeightStep ?? 0.05;
	const defaultFontSize = config.defaultFontSize ?? DEFAULT_FONT_SIZE;
	const minFontSize = config.minFontSize ?? MIN_FONT_SIZE;
	const fontStep = config.fontStep ?? 0.5;

	if (!element || typeof window === 'undefined' || !document.body) {
		return {
			zoom: DEFAULT_ZOOM,
			lineHeight: defaultLineHeight,
			fontSize: defaultFontSize,
			fitted: true
		};
	}

	// Create off-screen container matching the preview width
	const container = document.createElement('div');
	container.style.position = 'fixed';
	container.style.left = '-99999px';
	container.style.top = '0';
	container.style.visibility = 'hidden';
	container.style.pointerEvents = 'none';
	container.style.opacity = '0';
	container.style.zIndex = '-9999';

	const targetWidth = element.offsetWidth || element.clientWidth || 794;
	const printableHeightPx =
		element.offsetHeight ||
		element.clientHeight ||
		calculatePrintableHeightPx(config.marginTop, config.marginBottom, config.paperHeightMm);

	container.style.width = `${targetWidth}px`;
	container.style.maxWidth = `${targetWidth}px`;
	container.className = 'print-container';
	container.style.setProperty('--fontFamily', config.fontFamily || 'arial');
	container.style.setProperty('--paddingVertical', config.paddingVertical || '1px');
	container.style.setProperty('--paddingHorizontal', config.paddingHorizontal || '1px');

	const clone = element.cloneNode(true) as HTMLElement;
	// Reset any inline zoom or transforms on the clone to measure raw baseline layout
	clone.classList.remove('zoom-print');
	clone.style.setProperty('zoom', '1', 'important');
	clone.style.setProperty('transform', 'none', 'important');
	clone.style.setProperty('max-height', 'none', 'important');
	clone.style.setProperty('height', 'auto', 'important');
	clone.style.setProperty('width', `${targetWidth}px`, 'important');
	clone.style.setProperty('overflow', 'visible', 'important');
	clone.style.removeProperty('--lineHeight');
	clone.style.removeProperty('--fontSize');

	container.appendChild(clone);
	document.body.appendChild(container);

	try {
		let currentLineHeight = defaultLineHeight;
		let currentFontSize = defaultFontSize;

		// 1. Check with default values
		container.style.setProperty('--lineHeight', String(currentLineHeight));
		container.style.setProperty('--fontSize', `${currentFontSize}pt`);

		let contentHeight = clone.scrollHeight || clone.offsetHeight;
		if (contentHeight <= printableHeightPx) {
			return {
				zoom: DEFAULT_ZOOM,
				lineHeight: defaultLineHeight,
				fontSize: defaultFontSize,
				fitted: true
			};
		}

		// 2. Cascade Step 1: Reduce line-height progressively down to minLineHeight
		for (let step = currentLineHeight - lhStep; step >= minLineHeight - 1e-6; step -= lhStep) {
			const lh = Number(Math.max(minLineHeight, step).toFixed(2));
			currentLineHeight = lh;
			container.style.setProperty('--lineHeight', String(lh));
			contentHeight = clone.scrollHeight || clone.offsetHeight;

			if (contentHeight <= printableHeightPx) {
				return { zoom: DEFAULT_ZOOM, lineHeight: lh, fontSize: currentFontSize, fitted: true };
			}
		}
		currentLineHeight = minLineHeight;
		container.style.setProperty('--lineHeight', String(currentLineHeight));

		// 3. Cascade Step 2: Reduce font-size progressively down to minFontSize
		for (let step = currentFontSize - fontStep; step >= minFontSize - 1e-6; step -= fontStep) {
			currentFontSize = Number(Math.max(minFontSize, step).toFixed(2));
			container.style.setProperty('--fontSize', `${currentFontSize}pt`);
			contentHeight = clone.scrollHeight || clone.offsetHeight;
			if (contentHeight <= printableHeightPx) {
				return {
					zoom: DEFAULT_ZOOM,
					lineHeight: currentLineHeight,
					fontSize: currentFontSize,
					fitted: true
				};
			}
		}
		currentFontSize = minFontSize;
		container.style.setProperty('--fontSize', `${currentFontSize}pt`);
		contentHeight = clone.scrollHeight || clone.offsetHeight;

		// 4. Cascade Step 3: Reduce zoom (CSS zoom) down to minZoom
		const rawZoom = Math.floor((printableHeightPx / (contentHeight || 1)) * 100);
		const finalZoom = Math.max(MIN_ZOOM, Math.min(DEFAULT_ZOOM, rawZoom));
		const fitted = rawZoom >= MIN_ZOOM;

		return { zoom: finalZoom, lineHeight: currentLineHeight, fontSize: currentFontSize, fitted };
	} finally {
		if (container.parentNode) {
			container.parentNode.removeChild(container);
		}
	}
};
