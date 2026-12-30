
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json({ limit: "1mb" }));

app.use(express.static(path.join(__dirname, "../public")));

// =====================================
// HEALTH CHECK
// =====================================

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "BriefReady backend is running!"
    });
});

// =====================================
// FALLBACK BRIEF GENERATOR
// =====================================

function generateFallback(clientName, request) {
    const firstSentence = request
        .split(/[.!?]/)[0]
        .trim();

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
            "Automatic fallback brief. AI analysis is not currently configured."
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
// ANALYZE CLIENT REQUEST
// =====================================

app.post("/api/analyze", async (req, res) => {
    try {
        const {
            title,
            category,
            request,
            clientRequest
        } = req.body || {};

        const clientName =
            String(title || "Client").trim();

        const projectRequest =
            String(request || clientRequest || "").trim();

        if (!projectRequest) {
            return res.status(400).json({
                success: false,
                message: "Please enter a client request."
            });
        }

        if (projectRequest.length > 10000) {
            return res.status(400).json({
                success: false,
                message: "Request is too long. Please use fewer than 10,000 characters."
            });
        }

        const brief = generateFallback(
            clientName,
            projectRequest
        );

        brief.category = category || "General";

        return res.status(200).json({
            success: true,
            message: "Brief generated successfully.",
            data: brief,
            ...brief
        });

    } catch (error) {
        console.error("Brief generation error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while generating the brief."
        });
    }
});

// =====================================
// FRONTEND ROUTE
// =====================================

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../public/index.html")
    );
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
    console.log(
        `BriefReady server running on port ${PORT}`
    );
});
