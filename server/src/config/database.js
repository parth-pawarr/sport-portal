const { Sequelize } = require('sequelize');
const { mysqlDialectOptions } = require('./mysqlDialectOptions');

function createDatabase(env = process.env) {
  return new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
    host: env.DB_HOST ?? '127.0.0.1',
    port: Number(env.DB_PORT ?? 3306),
    dialect: 'mysql',
    dialectOptions: mysqlDialectOptions(env),
    logging: false,
  });
}

module.exports = { createDatabase };
