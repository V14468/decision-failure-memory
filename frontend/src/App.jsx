import { useState } from "react";
import "./App.css";

const PROJECT_ID = "1ac1222f-8283-4bc8-bc88-32cca6f7926c";

function App() {
    const [proposal, setProposal] = useState("");
    const [proposedBy, setProposedBy] = useState("Vedaditya");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function checkProposal(event) {
        event.preventDefault();

        if (!proposal.trim()) {
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const response = await fetch(
                "http://localhost:3000/api/proposals",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        projectId: PROJECT_ID,
                        text: proposal,
                        proposedBy,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to check proposal."
                );
            }

            setResult(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="app">
            <header className="header">
                <div>
                    <p className="eyebrow">DECISION / FAILURE MEMORY</p>
                    <h1>Don't repeat what the team already learned.</h1>
                    <p className="subtitle">
                        Log technical decisions. Surface forgotten
                        failures before they're repeated.
                    </p>
                </div>

                <div className="status">
                    <span className="status-dot"></span>
                    Memory system online
                </div>
            </header>

            <main className="main">
                <section className="card">
                    <div className="card-header">
                        <div>
                            <p className="section-label">PROPOSAL</p>
                            <h2>What are you thinking of trying?</h2>
                        </div>
                    </div>

                    <form onSubmit={checkProposal}>
                        <label>
                            Proposed by
                            <input
                                type="text"
                                value={proposedBy}
                                onChange={(event) =>
                                    setProposedBy(event.target.value)
                                }
                                placeholder="Your name"
                            />
                        </label>

                        <label>
                            Technical proposal
                            <textarea
                                value={proposal}
                                onChange={(event) =>
                                    setProposal(event.target.value)
                                }
                                placeholder="e.g. Let's isolate the matching engine in a subprocess..."
                                rows="5"
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Searching memory..."
                                : "Check against memory"}
                        </button>
                    </form>
                </section>

                {error && (
                    <section className="error-card">
                        <strong>Something went wrong</strong>
                        <p>{error}</p>
                    </section>
                )}

                {result?.matched && result.match && (
                    <section className="warning-card">
                        <div className="warning-header">
                            <span className="warning-icon">!</span>

                            <div>
                                <p className="section-label">
                                    MEMORY MATCH
                                </p>

                                <h2>
                                    This resembles a past failure.
                                </h2>
                            </div>
                        </div>

                        <div className="decision">
                            <p className="label">PAST DECISION</p>
                            <h3>
                                {result.match.decision.title}
                            </h3>

                            <p className="reason-label">
                                Why it was abandoned
                            </p>

                            <p className="reason">
                                {result.match.decision.reason}
                            </p>
                        </div>

                        {result.match.decision.constraint && (
                            <div className="constraint">
                                <div>
                                    <p className="label">
                                        CONSTRAINT
                                    </p>

                                    <p>
                                        {
                                            result.match.decision
                                                .constraint.description
                                        }
                                    </p>
                                </div>

                                <span className="constraint-status">
                                    ●{" "}
                                    {
                                        result.match.decision
                                            .constraint.status
                                    }
                                </span>
                            </div>
                        )}

                        <div className="similarity">
                            Similarity{" "}
                            {(
                                result.match.similarity * 100
                            ).toFixed(1)}
                            %
                        </div>

                        <div className="question">
                            Does the original constraint still apply?
                        </div>
                    </section>
                )}

                {result && !result.matched && (
                    <section className="clear-card">
                        <div className="clear-icon">✓</div>

                        <div>
                            <p className="section-label">
                                NO PRECEDENT FOUND
                            </p>

                            <h2>
                                Nothing relevant in memory.
                            </h2>

                            <p>
                                No sufficiently similar abandoned
                                approach was found for this proposal.
                            </p>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default App;
