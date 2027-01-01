export const NEW_YEAR_SEEN_STORAGE_KEY = 'digilh:new-year-2027:seen';
export const NEW_YEAR_PENDING_STORAGE_KEY = 'digilh:new-year-2027:pending';
export const NEW_YEAR_TRIGGER_EVENT = 'digilh:new-year-2027:trigger';
export const NEW_YEAR_CUTOFF_ISO = '2027-01-31T00:00:00+08:00';
export const NEW_YEAR_AUTO_CLOSE_MS = 60_000;

export const isWithinNewYearPeriod = (now: Date = new Date()): boolean => {
	return now.getTime() < new Date(NEW_YEAR_CUTOFF_ISO).getTime();
};

export const markNewYearCelebrationPending = (): void => {
	if (typeof window === 'undefined' || !isWithinNewYearPeriod()) return;
	try {
		window.sessionStorage.setItem(NEW_YEAR_PENDING_STORAGE_KEY, '1');
		window.dispatchEvent(new Event(NEW_YEAR_TRIGGER_EVENT));
	} catch {
		// Abaikan jika sessionStorage tidak tersedia
	}
};

export const consumeNewYearCelebrationPending = (): boolean => {
	if (typeof window === 'undefined') return false;
	try {
		const hasFlag = window.sessionStorage.getItem(NEW_YEAR_PENDING_STORAGE_KEY) === '1';
		if (hasFlag) {
			window.sessionStorage.removeItem(NEW_YEAR_PENDING_STORAGE_KEY);
		}
		return hasFlag && isWithinNewYearPeriod();
	} catch {
		return false;
	}
};

export const consumeNewYearCelebrationOnVisit = (): boolean => {
	if (typeof window === 'undefined' || !isWithinNewYearPeriod()) return false;
	try {
		const hasPendingLogin = consumeNewYearCelebrationPending();
		const hasSeen = window.localStorage.getItem(NEW_YEAR_SEEN_STORAGE_KEY) === '1';
		if (!hasSeen || hasPendingLogin) {
			window.localStorage.setItem(NEW_YEAR_SEEN_STORAGE_KEY, '1');
			return true;
		}
		return false;
	} catch {
		return false;
	}
};
