import 'reflect-metadata';
import {join} from 'path';
import {NestFactory} from '@nestjs/core';
import {NestExpressApplication} from '@nestjs/platform-express';
import {AppModule} from './app.module';

const PORT = process.env.PORT || 3000;

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.disable('x-powered-by');
    app.useStaticAssets(join(__dirname, '..', 'public'));

    await app.listen(PORT);
    console.log(`socket-web-app-demo listening on http://localhost:${PORT}`);
}

bootstrap();
