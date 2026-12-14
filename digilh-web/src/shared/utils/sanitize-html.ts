const DANGEROUS_TAGS_REGEX =
	/<\s*(script|iframe|object|embed|style|noscript|svg|link|meta|base|form)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|iframe|object|embed|style|noscript|svg|link|meta|base|form)\b[^>]*\/?>/gi;
const EVENT_HANDLER_REGEX = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_PROTOCOL_REGEX =
	// biome-ignore lint/suspicious/noControlCharactersInRegex: strip ASCII control chars in dangerous protocol regex
	/(href|src|action|formaction)\s*=\s*(?:"[\s\u0000-\u0020]*(?:javascript|vbscript|data:text\/html)[^"]*"|'[\s\u0000-\u0020]*(?:javascript|vbscript|data:text\/html)[^']*'|[\s\u0000-\u0020]*(?:javascript|vbscript|data:text\/html)[^\s>]*)/gi;

const isSafeUrl = (value: string): boolean => {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: strip ASCII control chars before protocol check
	const normalized = value.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
	if (
		normalized.startsWith('javascript:') ||
		normalized.startsWith('vbscript:') ||
		normalized.startsWith('data:text/html')
	) {
		return false;
	}
	return true;
};

export const sanitizeHtml = (html: string): string => {
	if (!html) return '';

	if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
		const doc = new DOMParser().parseFromString(html, 'text/html');
		const blocked = doc.body.querySelectorAll(
			'script, iframe, object, embed, style, noscript, svg, link, meta, base, form'
		);
		blocked.forEach((el) => {
			el.remove();
		});

		const allElements = doc.body.querySelectorAll('*');
		allElements.forEach((el) => {
			for (const attr of Array.from(el.attributes)) {
				const name = attr.name.toLowerCase();
				if (name.startsWith('on')) {
					el.removeAttribute(attr.name);
					continue;
				}
				if (
					(name === 'href' || name === 'src' || name === 'action' || name === 'formaction') &&
					!isSafeUrl(attr.value)
				) {
					el.removeAttribute(attr.name);
				}
			}
		});

		return doc.body.innerHTML;
	}

	return html
		.replace(DANGEROUS_TAGS_REGEX, '')
		.replace(EVENT_HANDLER_REGEX, '')
		.replace(DANGEROUS_PROTOCOL_REGEX, '$1="#"');
};
