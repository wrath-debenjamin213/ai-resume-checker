require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { GoogleGenAI } = require("@google/genai");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const fs = require("fs");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up Multer for file uploads (store files temporarily in 'uploads' directory)
const upload = multer({ dest: "uploads/" });

// Initialize Gemini API Client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Clean up function to delete temporarily uploaded file
const deleteFile = (filePath) => {
    fs.unlink(filePath, (err) => {
        if (err) console.error("Error deleting file:", err);
    });
};

// Extract text from PDF
const extractPdfText = async (filePath) => {
    const dataBuffer = fs.readFileSync(filePath);
    const parser = new PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
};

// Extract text from DOCX
const extractDocxText = async (filePath) => {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
};

const TRUNCATE_WORDS = 4000;

app.post("/api/analyze", upload.single("resume"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No resume file uploaded." });
    }

    const jobRole = req.body.jobRole;
    if (!jobRole || jobRole.trim() === "") {
        deleteFile(req.file.path);
        return res.status(400).json({ error: "No job role entered." });
    }
    const jobDescription = req.body.jobDescription || "";

    const filePath = req.file.path;
    const mimeType = req.file.mimetype;
    let text = "";

    try {
        if (mimeType === "application/pdf") {
            text = await extractPdfText(filePath);
        } else if (
            mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            mimeType === "application/msword"
        ) {
            text = await extractDocxText(filePath);
        } else {
            deleteFile(filePath);
            return res.status(400).json({ error: "Invalid file type. Please upload a PDF or DOCX." });
        }

        if (!text || text.trim() === "") {
            deleteFile(filePath);
            return res.status(400).json({ error: "Resume text extraction failed: Cannot extract text." });
        }

        // Truncate text to roughly 4000 words
        const words = text.split(/\s+/);
        if (words.length > TRUNCATE_WORDS) {
            text = words.slice(0, TRUNCATE_WORDS).join(" ");
        }

        deleteFile(filePath);

        // Prepare prompt for Gemini
        const prompt = `You are an experienced technical recruiter evaluating a candidate.

Analyze this resume honestly and critically against the provided target job role.

Target Job Role: ${jobRole}
${jobDescription ? `Target Job Description:\n${jobDescription}\n` : ''}

Instructions:
1. Generate an array of 10 to 20 important ATS keywords (technologies, skills, methodologies) specifically tailored to this job role/description.
2. Compare the text of the resume to your generated ATS keywords to determine which are present in the resume (matchedKeywords) and which are missing (missingKeywords).
3. Calculate matchScore as the percentage of keywords matched (an integer from 0 to 100).
4. Evaluate the resume overall: identify strengths, weaknesses, provide actionable suggestions for improvement, and write a short, honest recruiterOpinion paragraph.
5. Identify if the resume contains a clear Experience section (hasExperience: true/false), Skills section (hasSkills: true/false), and Education section (hasEducation: true/false).

Return the response strictly in this exact JSON format:

{
 "hasExperience": true,
 "hasSkills": true,
 "hasEducation": true,
 "strengths": ["...", "..."],
 "weaknesses": ["...", "..."],
 "suggestions": ["...", "..."],
 "recruiterOpinion": "short honest opinion",
 "atsKeywords": ["React", "CSS", "API", "..."],
 "matchedKeywords": ["React", "CSS"],
 "missingKeywords": ["API"],
 "matchScore": 66
}

Resume Text:
----------------
${text}
----------------
`;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "Gemini API failed: API key not configured." });
        }

        let response;
        try {
            response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                },
            });
        } catch (apiError) {
            console.error("Gemini API Error:", apiError);
            return res.status(500).json({ error: "AI analysis failed." });
        }

        const resultText = response.text;
        let jsonResult;
        try {
            jsonResult = JSON.parse(resultText);

            // Calculate deterministic score
            const baseScore = 40;
            const expScore = jsonResult.hasExperience ? 10 : 0;
            const skillScore = jsonResult.hasSkills ? 10 : 0;
            const eduScore = jsonResult.hasEducation ? 10 : 0;
            const atsBonus = Math.floor((jsonResult.matchScore || 0) / 2);

            jsonResult.score = Math.min(100, baseScore + expScore + skillScore + eduScore + atsBonus);

        } catch (parseError) {
            console.error("Failed to parse Gemini output:", resultText, parseError);
            return res.status(500).json({ error: "Gemini API failed: Returned invalid JSON format." });
        }

        res.json({ message: "Resume analyzed successfully", text, analysis: jsonResult });
    } catch (error) {
        console.error("Error extracting text or analyzing:", error);
        deleteFile(filePath);
        res.status(500).json({ error: "An error occurred while analyzing the resume." });
    }
});

app.post("/api/test", (req, res) => {
    res.json({ message: "Backend working" });
});

app.listen(port, () => {
    console.log(`Backend server running tightly on http://localhost:${port}`);
});
