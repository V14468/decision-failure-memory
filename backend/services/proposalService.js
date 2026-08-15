const {
    generateDevelopmentEmbedding,
} = require("./embeddingService");

async function createProposalMatch(client, {
    projectId,
    text,
    proposedBy,
}) {
    // 1. Generate embedding for the new proposal
    const embedding = generateDevelopmentEmbedding(text);

    // 2. Store the proposal
    const proposalResult = await client.query(
        `
        INSERT INTO proposals
        (
            project_id,
            text,
            embedding,
            proposed_by
        )
        VALUES ($1, $2, $3, $4)
        RETURNING id;
        `,
        [
            projectId,
            text,
            JSON.stringify(embedding),
            proposedBy,
        ]
    );

    const proposalId = proposalResult.rows[0].id;

    // 3. Search previous abandoned decisions
    const matchResult = await client.query(
        `
        SELECT
            id,
            title,
            description,
            reason_text,
            1 - (reason_embedding <=> $1::VECTOR) AS similarity
        FROM decisions
        WHERE outcome = 'abandoned'
          AND reason_embedding IS NOT NULL
        ORDER BY reason_embedding <=> $1::VECTOR
        LIMIT 1;
        `,
        [JSON.stringify(embedding)]
    );

    let matchedDecision = null;

    if (matchResult.rows.length > 0) {
        matchedDecision = matchResult.rows[0];

        await client.query(
            `
            UPDATE proposals
            SET matched_decision_id = $1
            WHERE id = $2;
            `,
            [
                matchedDecision.id,
                proposalId,
            ]
        );
    }

    return {
        proposalId,
        matchedDecision,
    };
}

module.exports = {
    createProposalMatch,
};
