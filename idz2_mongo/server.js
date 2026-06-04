const express = require("express");
const getCollection = require("./db");

const app = express();
const PORT = 3002;

app.use(express.static(__dirname));
app.use(express.json());

app.get("/api/start", async (req, res) => {
    try {
        const collection = await getCollection();

        const nurses = await collection.distinct("nurses");
        const departments = await collection.distinct("department");
        const shifts = await collection.distinct("shift");

        nurses.sort();
        departments.sort();
        shifts.sort();

        res.json({
            nurses,
            departments,
            shifts
        });
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

app.get("/api/duties", async (req, res) => {
    const {
        type,
        nurse,
        department,
        shift
    } = req.query;

    try {
        const collection = await getCollection();
        let result;

        switch (type) {
            case "nurse_wards":
                result = await collection.distinct("wards", {
                    nurses: nurse
                });
                result.sort((a, b) => a - b);
                break;

            case "department_nurses":
                result = await collection.distinct("nurses", {
                    department: department
                });
                result.sort();
                break;

            case "shift_department_duties":
                result = await collection.find({
                    shift: shift,
                    department: department
                }).toArray();
                break;

            default:
                return res.status(400).json({
                    error: "Unknown type"
                });
        }

        res.json(result);
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущено: http://localhost:${PORT}`);
});