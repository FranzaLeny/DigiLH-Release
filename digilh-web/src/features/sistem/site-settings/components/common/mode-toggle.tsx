'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import { Button } from '@/shared/components/ui/shadcn/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger
} from '@/shared/components/ui/shadcn/dropdown-menu';

const languageThemes = { light: 'Terang', dark: 'Gelap', flat: 'Klasik', system: 'Sistem' };

export const ModeToggle = (props: Pick<React.ComponentProps<typeof Button>, 'className'>) => {
	const { setTheme, resolvedTheme: theme, themes } = useTheme();

	const allThemes = themes
		.filter((v) => v !== 'system')
		.map((t) => {
			const label = t
				.split('-')
				?.map((text) => languageThemes[text as keyof typeof languageThemes] || text)
				.join(' ');
			return { value: t, label };
		});

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button size='icon' variant='ghost' {...props}>
						<Sun className='h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90' />
						<Moon className='absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0' />
						<span className='sr-only'>Toggle theme</span>
					</Button>
				}
			/>
			<DropdownMenuContent align='end' className='min-w-48'>
				<DropdownMenuGroup>
					<DropdownMenuLabel>Pilih Tema</DropdownMenuLabel>
					<DropdownMenuRadioGroup onValueChange={setTheme} value={theme}>
						{allThemes?.map((theme) => (
							<DropdownMenuRadioItem closeOnClick key={theme.value} value={theme.value}>
								{theme.label}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
