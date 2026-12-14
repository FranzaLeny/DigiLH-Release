'use client';

import { createContext, type ReactNode, useContext } from 'react';

const InterceptRouteContext = createContext<boolean>(false);

export type InterceptRouteProviderProps = { children: ReactNode; value?: boolean };

export const InterceptRouteProvider = ({ children, value = true }: InterceptRouteProviderProps) => {
	return <InterceptRouteContext.Provider value={value}>{children}</InterceptRouteContext.Provider>;
};

export const useIsInterceptRoute = () => {
	return useContext(InterceptRouteContext);
};
