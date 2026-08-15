require("dotenv").config();

const { Client } = require("pg");

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function seedData() {
    try {
        await client.connect();

        await client.query("BEGIN");

        // Create project
        const projectResult = await client.query(
            `
            INSERT INTO projects (name)
            VALUES ($1)
            RETURNING id;
            `,
            ["IoT Energy Usage Alert System"]
        );

        const projectId = projectResult.rows[0].id;

        // Create abandoned decision
        const decisionResult = await client.query(
            `
            INSERT INTO decisions
            (
                project_id,
                title,
                description,
                outcome,
                reason_text,
                logged_by
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id;
            `,
            [
                projectId,
                "Initial I2C communication approach",
                "Used the initial I2C implementation for sensor communication.",
                "abandoned",
                "The initial I2C implementation produced unreliable sensor reads and required repeated manual recovery, making it unsuitable for continuous operation.",
                "Vedaditya"
            ]
        );

        const decisionId = decisionResult.rows[0].id;

        // Create the constraint created by that failure
        await client.query(
            `
            INSERT INTO constraints
            (
                decision_id,
                description,
                status
            )
            VALUES ($1, $2, $3);
            `,
            [
                decisionId,
                "The original I2C driver approach is unreliable for continuous sensor polling.",
                "active"
            ]
        );

        await client.query("COMMIT");

        console.log("Initial engineering memory seeded successfully!");
        console.log("Project ID:", projectId);
        console.log("Decision ID:", decisionId);

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Seeding failed:");
        console.error(error.message);

    } finally {
        await client.end();
    }
}

seedData();
