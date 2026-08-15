require("dotenv").config();

const { Client } = require("pg");

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function verifyDatabase() {
    try {
        await client.connect();

        const result = await client.query(`
            SELECT
                table_name,
                column_name,
                data_type
            FROM information_schema.columns
            WHERE table_schema = 'public'
            ORDER BY table_name, ordinal_position;
        `);

        let currentTable = "";

        for (const row of result.rows) {
            if (row.table_name !== currentTable) {
                currentTable = row.table_name;
                console.log(`\n${currentTable}:`);
            }

            console.log(`  - ${row.column_name} (${row.data_type})`);
        }

    } catch (error) {
        console.error("Verification failed:");
        console.error(error.message);

    } finally {
        await client.end();
    }
}

verifyDatabase();
