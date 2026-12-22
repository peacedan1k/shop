import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	// Устанавливаем лимит, например, 1 мегабайт
	app.useBodyParser('json', { limit: '1mb' });
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true,
			transformOptions: { enableImplicitConversion: true },
		}),
	);
	app.useGlobalPipes(new ValidationPipe({ transform: true }));

	await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
