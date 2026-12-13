require('dotenv').config();
const { mysqlDialectOptions } = require('../../config/mysqlDialectOptions');

module.exports = {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    dialect: 'mysql',
    dialectOptions: mysqlDialectOptions(),
  },
};
