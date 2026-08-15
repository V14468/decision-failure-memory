require("dotenv").config();

const { Client } = require("pg");

const {
    generateDevelopmentEmbedding,
} = require("./services/embeddingService");

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function testVectorSearch() {
    try {
        await client.connect();

        // This represents a NEW proposal.
        const proposalText =
            "Let's use the I2C driver again for continuous sensor polling.";

        // Generate the query vector.
        const queryEmbedding =
            generateDevelopmentEmbedding(proposalText);

        // Find the closest previous abandoned decisions.
        const result = await client.query(
            `
            SELECT
                id,
                title,
                reason_text,
                1 - (reason_embedding <=> $1::VECTOR) AS similarity
            FROM decisions
            WHERE outcome = 'abandoned'
              AND reason_embedding IS NOT NULL
            ORDER BY reason_embedding <=> $1::VECTOR
            LIMIT 5;
            `,
            [JSON.stringify(queryEmbedding)]
        );

        console.log("\nProposal:");
        console.log(proposalText);

        console.log("\nSimilar past decisions:");

        for (const row of result.rows) {
            console.log("\n----------------------------");
            console.log("Decision:", row.title);
            console.log("Reason:", row.reason_text);
            console.log(
                "Similarity:",
                Number(row.similarity).toFixed(4)
            );
        }

    } catch (error) {
        console.error("Vector search failed:");
        console.error(error.message);

    } finally {
        await client.end();
    }
}

testVectorSearch();
