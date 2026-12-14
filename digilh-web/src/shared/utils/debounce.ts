export const debounce = <This, Args extends unknown[]>(
	func: (this: This, ...args: Args) => unknown,
	wait: number
): ((this: This, ...args: Args) => void) & { cancel: () => void } => {
	let timeout: ReturnType<typeof setTimeout> | null = null;

	const debounced = function (this: This, ...args: Args) {
		if (timeout) {
			clearTimeout(timeout);
		}

		timeout = setTimeout(() => {
			func.apply(this, args);
		}, wait);
	};

	debounced.cancel = () => {
		if (timeout) {
			clearTimeout(timeout);
			timeout = null;
		}
	};

	return debounced;
};
