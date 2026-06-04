const express = require('express');
const dbPromise = require('./db');

const app = express();
const PORT = 3001;

app.use(express.static(__dirname));
app.use(express.json());

app.get('/api/items', async (req, res) => {
    const { type, value, min_price, max_price } = req.query;

    let sql = "";
    let params = [];

    switch (type) {
        case 'category':
            sql = `
                SELECT v_name, name, price, quantity, quality
                FROM items
                JOIN category ON fid_category = id_category
                JOIN vendors ON id_vendors = fid_vendor
                WHERE c_name = ?`;
            params = [value];
            break;

        case 'vendor':
            sql = `
                SELECT c_name, name, price, quantity, quality
                FROM items
                JOIN vendors ON fid_vendor = id_vendors
                JOIN category ON id_category = fid_category
                WHERE v_name = ?`;
            params = [value];
            break;

        case 'price':
            sql = `
                SELECT c_name, v_name, name, price, quantity, quality
                FROM items
                JOIN vendors ON fid_vendor = id_vendors
                JOIN category ON id_category = fid_category
                WHERE price BETWEEN ? AND ?`;
            params = [min_price, max_price];
            break;

        default:
            return res.status(400).json({ error: "Unknown type" });
    }

    try {
        const db = await dbPromise;
        const [rows] = await db.execute(sql, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/start', async (req, res) => {
    try {
        const db = await dbPromise;

        const [categories] = await db.execute(
            "SELECT c_name FROM category ORDER BY c_name"
        );

        const [vendors] = await db.execute(
            "SELECT v_name FROM vendors ORDER BY v_name"
        );

        res.json({ categories, vendors });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущено: http://localhost:${PORT}`);
});