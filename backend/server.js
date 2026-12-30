// =====================================
// FALLBACK BRIEF GENERATOR
// =====================================

function generateFallback(clientName, request) {
    const firstSentence = request.split(/[.!?]/)[0].trim();

    return {
        title: `${clientName} - Project Brief`,

        overview: firstSentence
            ? `${clientName} requires a project based on the following request: ${firstSentence}.`
            : `A project brief for ${clientName}.`,

        objectives: [
            "Understand the client's primary requirements.",
            "Define the main project goals.",
            "Create a clear implementation plan."
        ],

        targetAudience:
            "To be identified based on the client's requirements.",

        keyRequirements: [
            "Review and document client expectations.",
            "Identify the essential project features.",
            "Plan the development and testing process."
        ],

        timeline:
            "To be finalized after reviewing the project scope.",

        additionalNotes:
            "This is an automatic fallback brief. Configure your Gemini API key to enable AI-generated analysis."
    };
}

// =====================================
// HELPER FUNCTION
// =====================================

function safeArray(value) {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .filter(item => typeof item === "string")
        .slice(0, 20);
}

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
    console.log(`BriefReady server running on port ${PORT}`);
});
