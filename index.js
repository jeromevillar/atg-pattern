const express = require("express");
const cors = require("cors");
const db = require('./models');
const app = express();

db.sequelize.sync()
    .then(() => {
        console.log("Synced db.");
    })
    .catch((err) => {
        console.log("Failed to sync db: " + err.message);
    });

app.use(cors());

// parse requests of content-type - application/json
app.use(express.json());

// parse requests of content-type - application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

// simple route
app.get("/", (req, res) => {
    res.json({ message: "Welcome to bezkoder application." });
});

require("./routes/scarletthreekingdoms.routes")(app);
require("./routes/stormofseth.routes")(app);
require("./routes/sunwukong.routes")(app);
require("./routes/curseandrebirth.routes")(app);
require("./routes/wuxia.routes")(app);

// set port, listen for requests
const PORT = process.env.PORT || 8083;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});
