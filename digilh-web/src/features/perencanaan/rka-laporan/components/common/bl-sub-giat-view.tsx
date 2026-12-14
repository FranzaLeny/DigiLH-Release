import type { LapRkaSubGiat } from '../../types';
import { FooterTtd } from './footer-ttd';
import { FormulirHeader } from './formulir-header';
import { IndikatorTable } from './sub-giat/indikator-table';
import { InfoSubKegiatanTable } from './sub-giat/info-sub-kegiatan-table';
import { MetadataTable } from './sub-giat/metadata-table';
import { RincianTable } from './sub-giat/rincian-table';
import { TapdTable } from './tapd-table';

type BlSubGiatViewProps = { data: LapRkaSubGiat; isJadwalPerubahan: boolean };

export const BlSubGiatView = ({ data, isJadwalPerubahan }: BlSubGiatViewProps) => {
	const { subKegiatanList, anggotaTapd } = data;

	return (
		<div className='not-print:space-y-4'>
			{subKegiatanList?.map((item) => (
				<div className='page-item print-container card space-y-2' id={item.id} key={item.id}>
					{/* 1. JUDUL FORMULIR */}
					<FormulirHeader
						docTitle='RINCIAN BELANJA'
						isJadwalPerubahan={isJadwalPerubahan}
						subKegiatan={item}
					/>

					<MetadataTable subKegiatan={item} />

					{/* 3. TABEL INDIKATOR KINERJA */}
					<IndikatorTable isJadwalPerubahan={isJadwalPerubahan} subKegiatan={item} />

					<InfoSubKegiatanTable subKegiatan={item} />

					{/* 5. TABEL RINCIAN BELANJA (UTAMA) */}
					<RincianTable isJadwalPerubahan={isJadwalPerubahan} rincian={item.rincian} />

					<FooterTtd kepalaSkpd={data.kepalaSkpd} subKegiatan={item} />

					{/* 7. TABEL TAPD */}
					<TapdTable catatan={item.catatan} tapd={anggotaTapd} />
				</div>
			))}
		</div>
	);
};
