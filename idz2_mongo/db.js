const { MongoClient } = require("mongodb");

const url = "mongodb://MongoDB-8.0:27017";

const client = new MongoClient(url);

const dbName = "hospital_duty";
const collectionName = "duties";

let collection = null;

async function getCollection() {
    try {
        if (collection) {
            return collection;
        }

        await client.connect();

        const db = client.db(dbName);
        collection = db.collection(collectionName);

        return collection;
    } catch (err) {
        console.error("Помилка підключення до MongoDB:", err.message);
        throw err;
    }
}

module.exports = getCollection;