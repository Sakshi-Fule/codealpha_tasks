const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");

// Show Register Page
router.get("/register", (req, res) => {
    res.render("register");
});

// Register User
router.post("/register", async (req, res) => {

    const { fullname, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
        INSERT INTO users(fullname,email,password)
        VALUES(?,?,?)
    `;

    db.query(sql, [fullname, email, hashedPassword], (err) => {

        if (err) throw err;

        res.redirect("/login");

    });

});



router.get("/login", (req, res) => {

    console.log("Session:", req.session);

    if (req.session.user) {
        return res.redirect("/");
    }

    res.render("login");

});

router.post("/login", (req, res) => {

    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, result) => {

            if(err) throw err;

            if(result.length === 0){
                return res.send("Invalid Email or Password");
            }

            const user = result[0];

            const match = await bcrypt.compare(password, user.password);

            if(!match){
                return res.send("Invalid Email or Password");
            }

            req.session.user = {
                id: user.id,
                fullname: user.fullname
            };

            res.redirect("/");

        }
    );

});

router.get("/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            return res.send("Error logging out");
        }

        res.redirect("/");

    });

});

module.exports = router;