import 'reflect-metadata';
import { Controller, Get } from '@nestjs/common';
import { createApplication } from '../src/app.module';
import { loadConfig } from '../src/config';
let invocations = 0;
@Controller('__test')
class FixtureController {
    @Get('protected')
    protected() { return { invocations: ++invocations }; }
}
async function start() { const config = loadConfig(); const app = await createApplication(config, [FixtureController]); app.enableShutdownHooks(); await app.listen(config.port, '0.0.0.0'); }
void start().catch(() => { console.error('{"event":"fixture_start_failed"}'); process.exitCode = 1; });
