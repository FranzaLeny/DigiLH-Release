type FeatureCardProps = { title: string; description: string; info?: string | null };

export const FeatureCard = ({ title, description, info }: FeatureCardProps) => {
	return (
		<div className='group border-border/70 bg-card relative flex min-h-full flex-col justify-between overflow-hidden rounded-xl border p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-800/60 hover:shadow-md dark:hover:border-emerald-500/60'>
			<h3 className='text-foreground text-base leading-snug font-bold transition-colors group-hover:text-emerald-800 dark:group-hover:text-emerald-400'>
				{title}
			</h3>

			<p className='text-muted-foreground mt-2.5 h-full flex-1 text-xs leading-relaxed'>
				{description}
			</p>

			{info && (
				<div className='border-border/60 mt-4 flex items-center gap-1.5 border-t pt-3 text-[11px] font-semibold text-emerald-800 opacity-90 group-hover:opacity-100 dark:text-emerald-400'>
					<span>{info}</span>
				</div>
			)}
		</div>
	);
};
