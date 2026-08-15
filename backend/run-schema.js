require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function runSchema() {
    try {
        const schemaPath = path.join(__dirname, "..", "database", "schema.sql");
        const schema = fs.readFileSync(schemaPath, "utf8");

        await client.connect();
        await client.query(schema);

        console.log("Database schema created successfully!");

    } catch (error) {
        console.error("Schema creation failed:");
        console.error(error.message);

    } finally {
        await client.end();
    }
}

runSchema();
