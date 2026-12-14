import manifest from '../../settings.json';

export const getAppConfig = (): typeof manifest => ({
	batch_size: manifest.batch_size || 30000,
	id_daerah: manifest.id_daerah || 0,
	tahun: manifest.tahun || new Date().getFullYear(),
	conc_sipd_ri: manifest.conc_sipd_ri || 10,
	sipd_ri_password: manifest.sipd_ri_password || '',
	sipd_ri_username: manifest.sipd_ri_username || '',
	sipd_peta_password: manifest.sipd_peta_password || '',
	sipd_peta_username: manifest.sipd_peta_username || '',
	user_agent: manifest.user_agent || '',
	sipd_ri_base_url: manifest.sipd_ri_base_url || '',
	sipd_peta_base_url: manifest.sipd_peta_base_url || '',
	id_prop: manifest.id_prop || 0,
	id_unit: manifest.id_unit ?? 0,
	id_skpd: manifest.id_skpd ?? 0,
	db_file: manifest.db_file || 'digilh_sync.db',
	is_prop: manifest.is_prop || 0,
	api_backend_url: manifest.api_backend_url || 'http://localhost:5000',
	session_data_name: manifest.session_data_name || 'digilh-session-token',
	session_name: manifest.session_name || 'digilh-session-token',
	sync_size: manifest.sync_size || 100
});
