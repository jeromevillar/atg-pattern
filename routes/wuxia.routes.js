module.exports = app => {
    const ctrl = require("../controllers/wuxiaCtrl");
    const router = require("express").Router();

    router.get("/", ctrl.loadPattern);

    app.use('/api/wuxia', router);
};
