require("dotenv").config();

const { Client } = require("pg");

const {
    generateDevelopmentEmbedding,
} = require("./services/embeddingService");

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function embedDecisions() {
    try {
        await client.connect();

        const result = await client.query(`
            SELECT id, reason_text
            FROM decisions
            WHERE reason_text IS NOT NULL
              AND reason_embedding IS NULL;
        `);

        console.log(`Found ${result.rows.length} decisions to embed.`);

        for (const decision of result.rows) {
            const embedding = generateDevelopmentEmbedding(
                decision.reason_text
            );

            await client.query(
                `
                UPDATE decisions
                SET reason_embedding = $1
                WHERE id = $2;
                `,
                [JSON.stringify(embedding), decision.id]
            );

            console.log(`Embedded decision: ${decision.id}`);
        }

        console.log("Decision embeddings stored successfully!");

    } catch (error) {
        console.error("Embedding failed:");
        console.error(error.message);

    } finally {
        await client.end();
    }
}

embedDecisions();
