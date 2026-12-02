
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env')
});

const databaseURL = process.env.DATABASE_URL;

if (!databaseURL) {
  throw new Error('DATABASE_URL is not set. Check src/.env.');
}

const config = {
  port: process.env.PORT || 4000,
  databaseURL,
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpires:process.env.JWT_EXPIRES_IN as string
};

export default config;