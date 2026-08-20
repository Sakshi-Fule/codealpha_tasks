const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Show all products
router.get("/products", (req, res) => {

    const search = (req.query.search || "").trim();

    const searchWithoutSpaces = search.replace(/\s+/g, "");

    const searchValue = `%${searchWithoutSpaces.toLowerCase()}%`;

    const sql = `
        SELECT *
        FROM products
        WHERE
            LOWER(REPLACE(name, ' ', '')) LIKE ?
            OR LOWER(REPLACE(category, ' ', '')) LIKE ?
            OR LOWER(REPLACE(description, ' ', '')) LIKE ?
    `;

    db.query(
        sql,
        [searchValue, searchValue, searchValue],
        (err, products) => {

            if (err) {
                console.log("Search Error:", err);
                return res.status(500).send("Database error");
            }

            res.render("products", {
                products,
                search
            });

        }
    );

});

// Show single product
router.get("/product/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "SELECT * FROM products WHERE id = ?",
        [id],
        (err, result) => {

            if (err) throw err;

            if (result.length === 0) {
                return res.send("Product not found");
            }

            res.render("product_details", {
                product: result[0]
            });

        }
    );

});

module.exports = router;