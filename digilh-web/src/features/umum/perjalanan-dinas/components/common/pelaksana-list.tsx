import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger
} from '@/shared/components/ui/shadcn/hover-card';

export const PelaksanaList = ({ items }: { items: string[] }) => {
	return (
		<HoverCard>
			<HoverCardTrigger closeDelay={100} delay={10}>
				{items?.at(0)}
			</HoverCardTrigger>
			<HoverCardContent
				className='flex w-fit min-w-32 list-decimal flex-col gap-1 p-3 pl-6 text-sm font-medium'
				render={<ol />}
			>
				{items?.map((item, idx) => (
					<li className='whitespace-nowrap' key={`${item}-${idx}`}>
						{item}
					</li>
				))}
			</HoverCardContent>
		</HoverCard>
	);
};
