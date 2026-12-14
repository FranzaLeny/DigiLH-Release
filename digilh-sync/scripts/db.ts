// @ts-nocheck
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
  setup          Setup database
  seed-presensi  Generate dummy attendance (presensi) logs

Examples:
  bun db migrate
  bun db studio
  bun db setup
  bun db seed-presensi --month=7 --year=2026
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
		run('bun', 'run', 'scripts/db/setup-postgrees.ts');
		break;
	case 'seed-presensi':
		run('bun', 'run', 'scripts/db/generate-dummy-presensi.ts', ...otherArgs);
		break;
	default:
		showHelp();
}
