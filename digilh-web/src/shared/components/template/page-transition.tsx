import { ViewTransition } from 'react';

type PageTransitionProps = { children: React.ReactNode; className?: string };

export const PageTransition = ({ children, className }: PageTransitionProps) => {
	return (
		<ViewTransition
			default='none'
			enter={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'fade-in' }}
			exit={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'fade-out' }}
		>
			{className ? <div className={className}>{children}</div> : children}
		</ViewTransition>
	);
};
