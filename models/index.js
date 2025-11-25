const Sequelize = require("sequelize");
const sequelize = new Sequelize(
    'atg_pattern',
    'root',
    '',
    {
        host: 'localhost',
        dialect: 'mysql',
        pool: {
            max: 20,
            min: 0,
            acquire: 60000,
            idle: 10000
        }
    }
);


const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.scarletthreekingdoms = require("./scarletthreekingdoms.model")(sequelize, Sequelize);
db.stormofseth = require("./stormofseth.model")(sequelize, Sequelize);
db.sunwukong = require("./sunwukong.model")(sequelize, Sequelize);
db.curseandrebirth = require("./curseandrebirth.model")(sequelize, Sequelize);
db.wuxia = require("./wuxia.model")(sequelize, Sequelize);

module.exports = db;
