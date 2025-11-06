import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as dotenv from 'dotenv';
import * as express from 'express';

async function bootstrap() {
  dotenv.config();
  // const app = await NestFactory.create(AppModule);
  // await app.listen(process.env.PORT ?? 3000);
  const app = await NestFactory.create(AppModule);
  
  app.use(express.json({ type: ['application/json', 'application/webhook+json'] }));

  app.enableCors(); // 允許所有來源，也可以自訂

  const port = process.env.PORT || 3000;


  const config = new DocumentBuilder()
    .setTitle('Your API Title')
    .setDescription('API 說明文件')
    .setVersion('1.0')
    .addTag('api') // 可以加上自訂分類
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);


  await app.listen(port);
  console.log(await app.getUrl());

}
bootstrap();
