module.exports = app => {
    const ctrl = require("../controllers/curseandrebirthCtrl");
    const router = require("express").Router();

    router.get("/", ctrl.loadPattern);

    app.use('/api/curseandrebirth', router);
};
