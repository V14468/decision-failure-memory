require("dotenv").config();

const {
    generateDevelopmentEmbedding,
} = require("./embeddingService");

const SIMILARITY_THRESHOLD = Number(
    process.env.SIMILARITY_THRESHOLD || 0.80
);

async function createProposalMatch(client, {
    projectId,
    text,
    proposedBy,
}) {
    // 1. Generate embedding for the proposal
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

    // 3. Find the closest abandoned decision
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

    // 4. No previous decision exists
    if (matchResult.rows.length === 0) {
        return {
            proposalId,
            matched: false,
            match: null,
        };
    }

    const candidate = matchResult.rows[0];
    const similarity = Number(candidate.similarity);

    // 5. Candidate is not similar enough
    if (similarity < SIMILARITY_THRESHOLD) {
        return {
            proposalId,
            matched: false,
            match: null,
        };
    }

    // 6. Find the constraint associated with the decision
    const constraintResult = await client.query(
        `
        SELECT
            id,
            description,
            status,
            suggested_status,
            suggested_reason
        FROM constraints
        WHERE decision_id = $1
        ORDER BY last_updated_at DESC
        LIMIT 1;
        `,
        [candidate.id]
    );

    const constraint =
        constraintResult.rows.length > 0
            ? constraintResult.rows[0]
            : null;

    // 7. Link the proposal to the matched decision
    await client.query(
        `
        UPDATE proposals
        SET matched_decision_id = $1
        WHERE id = $2;
        `,
        [
            candidate.id,
            proposalId,
        ]
    );

    // 8. Return complete memory context
    return {
        proposalId,
        matched: true,
        match: {
            similarity,
            decision: {
                id: candidate.id,
                title: candidate.title,
                description: candidate.description,
                reason: candidate.reason_text,
                constraint,
            },
        },
    };
}

module.exports = {
    createProposalMatch,
};
