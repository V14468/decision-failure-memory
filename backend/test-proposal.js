require("dotenv").config();

const { Client } = require("pg");

const {
    createProposalMatch,
} = require("./services/proposalService");

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function testProposal() {
    try {
        await client.connect();

        const projectResult = await client.query(`
            SELECT id
            FROM projects
            ORDER BY created_at
            LIMIT 1;
        `);

        if (projectResult.rows.length === 0) {
            throw new Error("No project exists.");
        }

        const projectId = projectResult.rows[0].id;

        const result = await createProposalMatch(client, {
            projectId,
            text: "Let's use the I2C driver again for continuous sensor polling.",
            proposedBy: "Vedaditya",
        });

        console.log("\nProposal created:");
        console.log(result.proposalId);

        if (result.matchedDecision) {
            console.log("\n⚠ Similar past decision found!");
            console.log("Decision:", result.matchedDecision.title);
            console.log(
                "Reason:",
                result.matchedDecision.reason_text
            );
            console.log(
                "Similarity:",
                Number(result.matchedDecision.similarity).toFixed(4)
            );
        } else {
            console.log("\nNo previous decision matched.");
        }

    } catch (error) {
        console.error("Proposal test failed:");
        console.error(error.message);

    } finally {
        await client.end();
    }
}

testProposal();
