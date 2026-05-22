"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const path_1 = require("path");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const PORT = process.env.PORT || 3000;
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.disable('x-powered-by');
    app.useStaticAssets((0, path_1.join)(__dirname, '..', 'public'));
    await app.listen(PORT);
    console.log(`socket-web-app-demo listening on http://localhost:${PORT}`);
}
bootstrap();
