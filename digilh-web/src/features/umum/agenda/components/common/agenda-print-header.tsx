import { toTitleCase } from '@/shared/utils/text';

type AgendaPrintHeaderProps = {
	title: string;
	namaSkpd?: string;
	tahun: number;
	showHeader: boolean;
};

export const AgendaPrintHeader = ({
	title,
	namaSkpd,
	tahun,
	showHeader
}: AgendaPrintHeaderProps) => {
	if (!showHeader) return null;
	return (
		<div className='print-header py-4 text-center print:pt-0'>
			<h2 className='text-center text-lg font-bold tracking-wide uppercase md:text-xl'>{title}</h2>
			{namaSkpd && (
				<p className='mt-1 text-center text-sm font-medium'>SKPD: {toTitleCase(namaSkpd)}</p>
			)}
			<p className='text-muted-foreground mt-0.5 text-center'>Tahun Anggaran: {tahun}</p>
		</div>
	);
};
