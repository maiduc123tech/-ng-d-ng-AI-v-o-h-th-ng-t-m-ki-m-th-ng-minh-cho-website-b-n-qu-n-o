const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { GoogleGenAI } = require('@google/genai');
const { buildTextToSqlPrompt } = require('./promptBuilder');
const { parseGeminiApiError } = require('./geminiError');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function stripMarkdownWrapper(text) {
    if (!text) {
        return '';
    }

    let cleaned = text.trim();
    const fencedMatch = cleaned.match(/```(?:sql)?\s*([\s\S]*?)```/i);

    if (fencedMatch) {
        cleaned = fencedMatch[1].trim();
    }

    cleaned = cleaned.replace(/^```sql\s*/i, '').replace(/```\s*$/i, '').trim();

    return cleaned;
}

async function generateSqlFromQuestion(userQuestion) {
    try {
        const prompt = buildTextToSqlPrompt(userQuestion);

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.1
            }
        });

        const rawText = response.text || '';
        return stripMarkdownWrapper(rawText);
    } catch (error) {
        const parsed = parseGeminiApiError(error);
        const apiError = new Error(parsed.error);
        apiError.httpStatus = parsed.httpStatus;
        apiError.status = parsed.status;
        throw apiError;
    }
}

module.exports = {
    generateSqlFromQuestion
};
