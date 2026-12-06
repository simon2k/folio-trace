export interface EnvironmentConfig {
    ledgerUrl: string;
    database: string;
    username: string;
    password: string;
    port: number;
}
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Readonly<EnvironmentConfig> {
    try {
        const url = new URL(env.LEDGER_URL ?? '');
        const database = env.LEDGER_DATABASE ?? '';
        const username = env.LEDGER_PROBE_USERNAME ?? '';
        const password = env.LEDGER_PROBE_PASSWORD ?? '';
        const portText = env.PORT ?? '3001';
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/')
            throw new Error();
        if (!/^[a-z][a-z0-9_]{0,62}$/.test(database) || !/^[a-z][a-z0-9_]{0,62}$/.test(username))
            throw new Error();
        if (!/^[a-f0-9]{64}$/.test(password) || !/^\d+$/.test(portText))
            throw new Error();
        const port = Number(portText);
        if (port < 1 || port > 65535)
            throw new Error();
        return Object.freeze({ ledgerUrl: url.origin, database, username, password, port });
    }
    catch {
        throw new Error('Invalid environment configuration');
    }
}
