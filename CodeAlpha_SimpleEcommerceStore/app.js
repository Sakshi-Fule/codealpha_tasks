const express = require("express");
const path = require("path");
const db = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const session = require("express-session");
const cartRoutes = require("./routes/cartRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    name: "ecommerce.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false
    }
}));

app.get("/", (req, res) => {

    db.query("SELECT * FROM products LIMIT 4", (err, products) => {

        if (err) throw err;

        res.render("index", {
            products,
            user: req.session.user
        });

    });

});


const PORT = 3000;

app.use((req, res, next) => {

    res.locals.user = null;

    if (req.session) {
        res.locals.user = req.session.user || null;
    }

    next();

});
app.use("/", productRoutes);
app.use("/", authRoutes);
app.use("/", cartRoutes);
app.use("/admin", adminRoutes);

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});