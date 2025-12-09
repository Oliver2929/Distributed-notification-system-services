import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
dotenv.config();

export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  username: process.env.POSTGRES_USER || 'dev',
  password: process.env.POSTGRES_PASSWORD || 'devpassword',
  database: process.env.POSTGRES_DB || 'notifications',
  entities: [__dirname + '/src/**/*.entity{.ts,.js}'],
  synchronize: true, // set false in production and use migrations
  logging: false,
});
