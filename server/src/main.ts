import 'reflect-metadata';
import { createApplication } from './app.module';
import { loadConfig } from './config';
async function bootstrap() {
    const config = loadConfig();
    const app = await createApplication(config);
    app.enableShutdownHooks();
    await app.listen(config.port, '0.0.0.0');
}
void bootstrap().catch(() => {
    console.error(JSON.stringify({ event: 'startup_failed' }));
    process.exitCode = 1;
});
