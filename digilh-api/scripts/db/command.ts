import { spawn } from 'bun';

const [_bun, _script, ...args] = process.argv;

const showHelp = () => {
	console.info(`
📦 My Database Tool

Usage:
  bun db <command>

Commands:
  generate       Run drizzle-kit generate
  migrate        Run drizzle-kit push
  studio         Run drizzle-kit studio
  push           Run drizzle-kit push
  setup          Setup database (options: --target=dev|test|all, --only-triggers)
	seed-presensi        Generate dummy attendance (presensi) logs
	seed-kategori-berita Seed default kategori berita lingkungan hidup (options: --target=dev|test|all)
	seed-organisasi      Seed default profil organisasi & sub-organisasi DLH (options: --target=dev|test|all)
	seed-kinerja         Seed default indikator kinerja lingkungan hidup (options: --target=dev|test|all)
	seed-program         Seed default program unggulan bupati & prioritas DLH (options: --target=dev|test|all)
	seed-layanan-publik  Seed default layanan publik DLH (options: --target=dev|test|all)
	seed-faq             Seed default tanya jawab (FAQ) layanan DLH (options: --target=dev|test|all)
	seed-dokumen-publik  Seed default kategori & dokumen publik DLH (options: --target=dev|test|all)
	seed-jenis-naskah    Seed master Jenis Naskah (options: --target=dev|test|all)
	seed-portal          Seed seluruh data portal DLH sekaligus (options: --target=dev|test|all)
	seed-dummy           Reset & seed/backup data dummy menggunakan DEMO_DATABASE_URL (options: --seed | --backup)
	seed                 Seed seluruh modul (User, Layanan & Penomoran Lab) (options: --target=dev|test|all)

Examples:
  bun db generate 
  bun db migrate
  bun db studio
  bun db setup
  bun db setup --target=all
  bun db seed-presensi --month=7 --year=2026
  bun db seed-kategori-berita
  bun db seed-portal
  bun db seed-portal --target=all
`);
};

const run = async (...cmd: string[]) => {
	console.info(`   ▶ ${cmd.join(' ')}\n`);
	const proc = spawn(cmd, { stdout: 'inherit', stderr: 'inherit', stdin: 'inherit' });

	const exitCode = await proc.exited;

	if (exitCode !== 0) {
		console.error(`❌ Command failed: ${cmd.join(' ')}`);
		process.exit(exitCode);
	}
};
const [command, ...otherArgs] = args;

switch (command) {
	case 'generate':
		run('bunx', 'drizzle-kit', 'generate', ...otherArgs);
		break;
	case 'migrate':
		run('bunx', 'drizzle-kit', 'migrate', ...otherArgs);
		break;
	case 'studio':
		run('bunx', 'drizzle-kit', 'studio', ...otherArgs);
		break;
	case 'push':
		run('bunx', 'drizzle-kit', 'push', ...otherArgs);
		break;
	case 'setup':
		run('bun', 'run', 'scripts/db/setup-postgrees.ts', ...otherArgs);
		break;
	case 'seed-presensi':
		run('bun', 'run', 'scripts/db/generate-dummy-presensi.ts', ...otherArgs);
		break;
	case 'seed-kategori-berita':
		run('bun', 'run', 'scripts/db/seed-kategori-berita.ts', ...otherArgs);
		break;
	case 'seed-organisasi':
		run('bun', 'run', 'scripts/db/seed-organisasi.ts', ...otherArgs);
		break;
	case 'seed-kinerja':
		run('bun', 'run', 'scripts/db/seed-kinerja.ts', ...otherArgs);
		break;
	case 'seed-program':
		run('bun', 'run', 'scripts/db/seed-program.ts', ...otherArgs);
		break;
	case 'seed-layanan-publik':
		run('bun', 'run', 'scripts/db/seed-layanan-publik.ts', ...otherArgs);
		break;
	case 'seed-faq':
		run('bun', 'run', 'scripts/db/seed-faq.ts', ...otherArgs);
		break;
	case 'seed-dokumen-publik':
		run('bun', 'run', 'scripts/db/seed-dokumen-publik.ts', ...otherArgs);
		break;
	case 'seed-jenis-naskah':
		run('bun', 'run', 'scripts/db/seed-jenis-naskah.ts', ...otherArgs);
		break;
	case 'seed-portal':
		run('bun', 'run', 'scripts/db/seed-portal.ts', ...otherArgs);
		break;
	case 'seed-dummy':
		run('bun', 'run', 'scripts/db/seed-dummy.ts', ...otherArgs);
		break;
	case 'seed':
		run('bun', 'run', 'seed/index.ts', ...otherArgs);
		break;
	default:
		showHelp();
}
