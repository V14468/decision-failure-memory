require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { Client } = require("pg");

const {
    createProposalMatch,
} = require("./services/proposalService");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

function createDbClient() {
    return new Client({
        connectionString: process.env.DATABASE_URL,
    });
}

app.get("/api/health", async (req, res) => {
    const client = createDbClient();

    try {
        await client.connect();
        await client.query("SELECT 1");

        res.json({
            status: "ok",
            database: "connected",
        });

    } catch (error) {
        res.status(500).json({
            status: "error",
            database: "disconnected",
            message: error.message,
        });

    } finally {
        await client.end();
    }
});


app.post("/api/proposals", async (req, res) => {
    const { projectId, text, proposedBy } = req.body;

    if (!projectId || !text || !proposedBy) {
        return res.status(400).json({
            error: "projectId, text, and proposedBy are required.",
        });
    }

    const client = createDbClient();

    try {
        await client.connect();

        const result = await createProposalMatch(client, {
            projectId,
            text,
            proposedBy,
        });

        res.status(201).json(result);

    } catch (error) {
        console.error("Proposal creation failed:", error);

        res.status(500).json({
            error: "Failed to create proposal.",
            message: error.message,
        });

    } finally {
        await client.end();
    }
});


app.listen(PORT, () => {
    console.log(`Decision Failure Memory API running on port ${PORT}`);
});
