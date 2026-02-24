import dotenv from 'dotenv';
dotenv.config();

export default {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3308,
    name: process.env.DB_NAME || 'taller_motos',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
  }
};


//este index.js sirve para centralizar la configuración de la aplicación, como las variables de entorno, la configuración de la base de datos, y otros parámetros globales. Esto facilita el mantenimiento y la gestión de la configuración en un solo lugar.