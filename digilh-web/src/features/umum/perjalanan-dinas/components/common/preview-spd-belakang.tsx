'use client';

import { useState } from 'react';

import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Label } from '@/shared/components/ui/shadcn/label';
import { cn } from '@/shared/utils/css';
import { formatDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import type { PerjalananDinas } from '../../types';

interface PreviewSpdBelakangProps extends React.HTMLAttributes<HTMLDivElement> {
	data: PerjalananDinas;
	ref?: React.Ref<HTMLDivElement>;
}

const REPLACEMTNTS = {
	Kelurahan: 'Kel.',
	kelurahan: 'Kel.',
	kecamatan: 'Kec.',
	kabupaten: 'Kab.',
	provinsi: 'Prov.',
	propinsi: 'Prov.',
	Kecamatan: 'Kec.',
	Kabupaten: 'Kab.',
	Provinsi: 'Prov.',
	Propinsi: 'Prov.',
	'Nusa Tenggara Timur': 'NTT',
	'Nusa Tenggara Barat': 'NTB',
	'nusa tenggara timur': 'NTT',
	'nusa tenggara barat': 'NTB'
};

export const replaceString = (inputString = '', replacements = REPLACEMTNTS) => {
	let resultString = inputString?.trim();
	if (!resultString) return '';
	for (const [key, value] of Object.entries(replacements)) {
		const regex = new RegExp(key, 'gi');
		resultString = resultString.replace(regex, value);
	}
	return resultString;
};

export const PreviewSpdBelakang = (props: PreviewSpdBelakangProps) => {
	const [onlyOneTujuan, setOnlyOneTujuan] = useState<boolean>(true);
	const { data, ref, ...rest } = props;
	const { tanggalBerangkat, tanggalPulang, spdNamaTtd, spdNipTtd, spdPangkatTtd, spdJabatanTtd } =
		data;

	const { formatPangkat } = usePangkatGolongan();
	const tempatTujuan = replaceString(data.tempatTujuan);
	const tempatBerangkat = replaceString(data.tempatBerangkat);
	const isLongTujuan = tempatTujuan?.length > 30;
	const isLongBerangkat = tempatBerangkat?.length > 30;

	return (
		<div className='p-px' ref={ref} {...rest}>
			<table className='table-print table-fixed'>
				<colgroup className='w-full'>
					<col className='w-[3.5%]' />
					<col className='w-[14.5%]' />
					<col className='w-[1.45%]' />
					<col className='w-[30.16%]' />
					<col className='w-[2.9%]' />
					<col className='w-[15.22%]' />
					<col className='w-[1.45%]' />
					<col className='w-[31.16%]' />
				</colgroup>
				<tbody>
					<tr className='align-top'>
						<td className='p-2 align-middle' colSpan={4} rowSpan={6}>
							<div>
								<Label className='bg-card text-card-foreground cursor-pointer rounded-md border border-red-500 p-3 print:hidden'>
									<Checkbox checked={onlyOneTujuan} onCheckedChange={setOnlyOneTujuan} />
									Hanya satu Tempat tujuan?
								</Label>
								<p className='text-destructive print:hidden'>
									Jangan di centang jika lebih dari 1 tempat tujuan
								</p>
							</div>
						</td>
						<td className='border-r-0 border-b-0 px-0.5' rowSpan={4}>
							I.
						</td>
						<td className='border-x-0 border-b-0 whitespace-nowrap'>
							<div>Berangkat dari</div>
							<div className='text-[8pt]'>(Tempat Kedudukan)</div>
						</td>
						<td className='border-x-0 border-b-0 px-0.5'>:</td>
						<td className={cn('border-b-0 border-l-0', isLongBerangkat && 'text-[0.95em]')}>
							{tempatBerangkat}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0'>
							<div>Ke</div>
							<div className='text-[8pt]'>(Tempat Tujuan)</div>
						</td>
						<td className='border-0 px-0.5'>:</td>
						<td className={cn('border-y-0 border-l-0', isLongTujuan && 'text-[0.95em]')}>
							{tempatTujuan}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0'>{formatDate(tanggalBerangkat, 'dd MMMM yyyy')}</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0'>Kepala</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>
					<tr>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
					</tr>
					<tr>
						<td className='h-3 border-y-0 border-b px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 border-b-0 px-0.5' rowSpan={4}>
							II.
						</td>
						<td className='border-0'>Tiba di</td>
						<td className='border-0 px-0.5'>:</td>
						<td className={cn('border-y-0 border-l-0', isLongTujuan && 'text-[0.95em]')}>
							{onlyOneTujuan ? tempatTujuan : ''}
						</td>
						<td className='border-y-0 border-r-0' rowSpan={4}></td>
						<td className='border-0 whitespace-nowrap'>Berangkat dari</td>
						<td className='border-0 px-0.5'>:</td>
						<td className={cn('border-y-0 border-l-0', isLongTujuan && 'text-[0.95em]')}>
							{onlyOneTujuan ? tempatTujuan : ''}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0 whitespace-nowrap'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0'>
							{onlyOneTujuan ? formatDate(tanggalBerangkat, 'dd MMMM yyyy') : ''}
						</td>
						<td className='border-0'>Ke</td>
						<td className='border-0 px-0.5'>:</td>
						<td className={cn('border-y-0 border-l-0', isLongBerangkat && 'text-[0.95em]')}>
							{onlyOneTujuan ? tempatBerangkat : ''}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='border-0' rowSpan={2}>
							Kepala
						</td>
						<td className='border-0 px-0.5' rowSpan={2}>
							:
						</td>
						<td className='border-y-0 border-l-0 pr-2 align-middle' rowSpan={2}>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
						<td className='border-0'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0'>
							{onlyOneTujuan ? formatDate(tanggalPulang, 'dd MMMM yyyy') : ''}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='border-0'>Kepala</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>

					<tr>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
					</tr>
					<tr>
						<td className='h-3 border-t-0 px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
						<td className='h-3 border-t-0 px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 border-b-0 px-0.5' rowSpan={4}>
							III.
						</td>
						<td className='border-0'>Tiba di</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
						<td className='border-r-0 border-b-0' rowSpan={4}></td>
						<td className='border-0 whitespace-nowrap'>Berangkat dari</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-b-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0 whitespace-nowrap'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
						<td className='border-0'>Ke</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>

					<tr className='align-top'>
						<td className='border-0' rowSpan={2}>
							Kepala
						</td>
						<td className='border-0 px-0.5' rowSpan={2}>
							:
						</td>
						<td className='border-y-0 border-l-0 pr-2 align-middle' rowSpan={2}>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
						<td className='border-0'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>

					<tr className='align-top'>
						<td className='border-0'>Kepala</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>
					<tr>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
					</tr>
					<tr>
						<td className='h-3 border-t-0 px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
						<td className='h-3 border-t-0 px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 border-b-0 px-0.5' rowSpan={4}>
							IV.
						</td>
						<td className='border-0'>Tiba di</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
						<td className='border-r-0 border-b-0' rowSpan={4}></td>
						<td className='border-0 whitespace-nowrap'>Berangkat dari</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-b-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0 whitespace-nowrap'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
						<td className='border-0'>Ke</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>

					<tr className='align-top'>
						<td className='border-0' rowSpan={2}>
							Kepala
						</td>
						<td className='border-0 px-0.5' rowSpan={2}>
							:
						</td>
						<td className='border-y-0 border-l-0 pr-2 align-middle' rowSpan={2}>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
						<td className='border-0'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>

					<tr className='align-top'>
						<td className='border-0'>Kepala</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>
					<tr>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
					</tr>
					<tr>
						<td className='h-3 border-t-0 px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
						<td className='h-3 border-t-0 px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 border-b-0 px-0.5' rowSpan={3}>
							V.
						</td>
						<td className='border-x-0 border-b-0'>Tiba di</td>
						<td className='border-0 px-0.5'>:</td>
						<td className={cn('border-y-0 border-l-0', isLongBerangkat && 'text-[0.95em]')}>
							{onlyOneTujuan ? tempatBerangkat : ''}
						</td>

						<td className='px-2 text-justify align-middle' colSpan={4} rowSpan={5}>
							Telah diperiksa dengan keterangan bahwa perjalanan dinas tersebut di atas benar dilakukan
							atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu yang
							sesingkat-singkatnya.
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0 whitespace-nowrap'>Pada Tanggal</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0'>
							{onlyOneTujuan ? formatDate(tanggalPulang, 'dd MMMM yyyy') : ''}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='border-0'>Kepala</td>
						<td className='border-0 px-0.5'>:</td>
						<td className='border-y-0 border-l-0 pr-2 align-bottom'>
							<div className='w-full border-b border-dashed border-black/20' />
						</td>
					</tr>
					<tr>
						<td className='border-y-0' colSpan={4}>
							<div className='invisible'>Baris Satu</div>
							<div className='invisible'>Baris Dua</div>
							<div className='invisible'>Baris Tiga</div>
						</td>
					</tr>
					<tr>
						<td className='h-3 border-y-0 border-b px-[4%]' colSpan={4}>
							<div className='w-full border-t border-dashed border-black/20' />
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0 px-0.5'>VI.</td>
						<td className='border-0' colSpan={7}>
							Catatan Lain-lain :
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-0 px-0.5'>VII.</td>
						<td className='border-0' colSpan={7}>
							<div className='uppercase'>Perhatian</div>
							<ol className='list-outside list-decimal space-y-1 pt-1 pl-5 text-justify text-[0.95em]'>
								<li>
									Pelaksana Surat Perjalanan Dinas bertanggungjawab berdasarkan peraturan Keuangan Daerah,
									apabila Daerah menderita kerugian akibat kesalahan, kelalaian dan kealpaannya.
								</li>
								<li>
									Penerbit SPD, para Pejabat yang mengesahkan tanggal berangkat/tiba, dan Bendahara
									Pengeluaran/Bendahara Pengeluaran Pembantu turut bertanggungjawab berdasarkan
									Peraturan-peraturan Keuangan Daerah, apabila Daerah menderita kerugian akibat kesalahan,
									kelalaian dan kealpaannya.
								</li>
							</ol>

							<div className='mt-2 flex justify-end'>
								<div className='max-w-1/2 min-w-1/3 text-center'>
									<div className='whitespace-pre-wrap'>{spdJabatanTtd || 'Kepala Dinas'},</div>
									<div className='m-px h-[2cm]' />
									<div className='font-bold underline'>{spdNamaTtd}</div>
									{spdPangkatTtd?.trim() && (
										<div className='leading-none!'>{formatPangkat(spdPangkatTtd)}</div>
									)}
									{spdNipTtd?.trim() && <div className='leading-none!'>{formatNip(spdNipTtd, 'NIP')}</div>}
								</div>
							</div>
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	);
};
