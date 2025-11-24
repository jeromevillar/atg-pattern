module.exports = app => {
    const ctrl = require("../controllers/sunwukongCtrl");
    const router = require("express").Router();

    router.get("/", ctrl.loadPattern);

    app.use('/api/sunwukong', router);
};
