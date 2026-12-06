import { randomBytes } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export async function initializeEnvironment(path = resolve('.env')) {
    const secret = () => randomBytes(32).toString('hex');
    await writeFile(path, [
        '# Local development only. Never commit or use for production.',
        `IMMUDB_ADMIN_PASSWORD=${secret()}`,
        'LEDGER_DATABASE=foliotrace',
        'LEDGER_PROBE_USERNAME=foliotrace_probe',
        `LEDGER_PROBE_PASSWORD=${secret()}`,
        'FRONTEND_PORT=3000',
        'API_PORT=3001',
        '',
    ].join('\n'), { flag: 'wx', mode: 0o600 });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        await initializeEnvironment();
        console.log('Created private local .env; existing files are never replaced.');
    }
    catch {
        console.error('Environment initialization failed; ensure .env is absent and the directory is writable.');
        process.exitCode = 1;
    }
}
