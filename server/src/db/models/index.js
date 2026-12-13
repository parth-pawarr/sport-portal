const { createDatabase } = require('../../config/database');
const { defineUser } = require('./user');

const sequelize = createDatabase();
const User = defineUser(sequelize);

module.exports = { sequelize, User };
