const crypto = require("crypto");

/*
 * DEVELOPMENT ONLY
 *
 * This generates a deterministic 1024-dimensional vector.
 * It is NOT a semantic embedding model.
 *
 * Its purpose is to test:
 *   text → vector → CockroachDB → similarity search
 *
 * Later this function will be replaced by AWS Bedrock.
 */

function generateDevelopmentEmbedding(text) {
    const vector = [];

    for (let i = 0; i < 1024; i++) {
        const hash = crypto
            .createHash("sha256")
            .update(`${text}:${i}`)
            .digest();

        // Convert first 4 bytes into a deterministic number
        const value = hash.readUInt32BE(0);

        // Normalize to approximately [-1, 1]
        const normalized = (value / 0xFFFFFFFF) * 2 - 1;

        vector.push(normalized);
    }

    return vector;
}

module.exports = {
    generateDevelopmentEmbedding,
};
