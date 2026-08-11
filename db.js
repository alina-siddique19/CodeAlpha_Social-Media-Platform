const mysql = require("mysql2");


// =====================================
// MYSQL DATABASE CONNECTION
// =====================================

const db = mysql.createConnection({

    host: "localhost",

    user: "root",

    password: "alinaroot",

    database: "softpink"

});


// =====================================
// CONNECT TO DATABASE
// =====================================

db.connect((error) => {

    if (error) {

        console.error(
            "❌ SoftPink Database Connection Failed:",
            error.message
        );

        return;
    }

    console.log(
        "✅ SoftPink Database Connected Successfully 💗"
    );

});


// =====================================
// EXPORT DATABASE
// =====================================

module.exports = db;