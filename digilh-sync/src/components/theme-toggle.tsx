import { MoonIcon, SunIcon } from 'lucide-react';
import type React from 'react';

import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/shadcn/button';

export const ThemeToggle: React.FC = () => {
	const { theme, setTheme } = useTheme();

	const toggleTheme = () => {
		if (theme === 'dark') {
			setTheme('light');
		} else {
			setTheme('dark');
		}
	};

	return (
		<Button
			variant='ghost'
			size='icon-sm'
			onClick={toggleTheme}
			title={`Current theme: ${theme}. Click to switch.`}
			className='text-muted-foreground hover:text-foreground cursor-pointer'
		>
			{theme === 'dark' ? (
				<MoonIcon className='size-4 text-sky-400' />
			) : (
				<SunIcon className='size-4 text-amber-500' />
			)}
			<span className='sr-only'>Toggle theme</span>
		</Button>
	);
};
