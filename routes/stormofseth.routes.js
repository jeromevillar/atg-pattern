module.exports = app => {
    const ctrl = require("../controllers/stormofsethCtrl");
    const router = require("express").Router();

    router.get("/", ctrl.loadPattern);

    app.use('/api/stormofseth', router);
};
