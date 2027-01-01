import { type LucideIcon, MoreVerticalIcon } from 'lucide-react';

import { Link } from '../link';
import { Button } from '../shadcn/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from '../shadcn/dropdown-menu';
import { TableCell } from './table-primitives';

type TableMenuItem = {
	key: string;
	href?: string;
	onClick?: () => void;
	title: string;
	icon?: LucideIcon;
};

const TableMenu = ({ items }: { items?: TableMenuItem[] | null }) => {
	if (!items || items.length === 0) return null;
	return (
		<TableCell className='text-center'>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={<Button className='size-7 rounded-full' size='icon-sm' variant='outline' />}
				>
					<MoreVerticalIcon />
				</DropdownMenuTrigger>
				<DropdownMenuContent align='start' className='w-fit min-w-40' side='right'>
					{items?.map((item) => (
						<DropdownMenuItem
							className='text-nowrap'
							closeOnClick
							key={item.key}
							onClick={item.onClick}
							render={
								item.href ? (
									<Link
										href={item.href}
										transitionTypes={item.key === 'edit' ? ['nav-forward'] : undefined}
									/>
								) : undefined
							}
						>
							{item.icon && <item.icon className='mr-1 size-4' />}
							{item.title}
						</DropdownMenuItem>
					))}
				</DropdownMenuContent>
			</DropdownMenu>
		</TableCell>
	);
};

export { TableMenu, type TableMenuItem };
