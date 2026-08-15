const {
    generateDevelopmentEmbedding,
} = require("./services/embeddingService");

const text = "Subprocess communication introduced too much latency.";

const embedding = generateDevelopmentEmbedding(text);

console.log("Embedding generated.");
console.log("Dimensions:", embedding.length);
console.log("First 10 values:", embedding.slice(0, 10));
