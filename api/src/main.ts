import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function iniciarAplicacao() {
  const aplicativo = await NestFactory.create(AppModule);

  aplicativo.getHttpAdapter().getInstance().set('trust proxy', 1);
  aplicativo.enableShutdownHooks();

  const origensPermitidas = (
    process.env.FRONTEND_URL ?? 'http://localhost:5173,http://localhost:8080'
  )
    .split(',')
    .map((origem) => origem.trim().replace(/\/$/, ''))
    .filter(Boolean);

  aplicativo.enableCors({
    origin: origensPermitidas,
    credentials: true,
  });

  aplicativo.setGlobalPrefix('api');
  aplicativo.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const configuracaoSwagger = new DocumentBuilder()
    .setTitle('Mini Kanban API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const documentoSwagger = SwaggerModule.createDocument(aplicativo, configuracaoSwagger);
  SwaggerModule.setup('api/docs', aplicativo, documentoSwagger);

  await aplicativo.listen(process.env.PORT || 3000, '0.0.0.0');
}

iniciarAplicacao();
