'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useMemo, useRef } from 'react';

const normalizePath = (path?: string) => {
	if (!path) return '';
	return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
};

export const useSafeSearchParams = (allowedPathname?: string) => {
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const lockedParamsRef = useRef<URLSearchParams>(new URLSearchParams(searchParams));

	const isEnabled = useMemo(() => {
		if (!allowedPathname) return true;
		return normalizePath(pathname) === normalizePath(allowedPathname);
	}, [allowedPathname, pathname]);

	if (isEnabled) {
		lockedParamsRef.current = new URLSearchParams(searchParams);
	}

	return { isEnabled, searchParams: lockedParamsRef.current };
};
