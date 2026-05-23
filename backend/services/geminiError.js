function parseGeminiApiError(error) {
    const message = error && error.message ? error.message : String(error);
    let httpStatus = error && (error.status || error.statusCode || error.code);

    if (typeof httpStatus === 'string') {
        const parsed = parseInt(httpStatus, 10);
        httpStatus = Number.isNaN(parsed) ? null : parsed;
    }

    const upperMessage = message.toUpperCase();

    if (
        httpStatus === 429 ||
        upperMessage.includes('429') ||
        upperMessage.includes('RESOURCE_EXHAUSTED') ||
        upperMessage.includes('QUOTA EXCEEDED') ||
        upperMessage.includes('RATE LIMIT')
    ) {
        return {
            httpStatus: 429,
            error: message,
            status: 429
        };
    }

    if (
        httpStatus === 503 ||
        upperMessage.includes('503') ||
        upperMessage.includes('SERVICE_UNAVAILABLE') ||
        upperMessage.includes('UNAVAILABLE') ||
        upperMessage.includes('HIGH DEMAND')
    ) {
        return {
            httpStatus: 503,
            error: message,
            status: 503
        };
    }

    return {
        httpStatus: 500,
        error: message,
        status: 500
    };
}

module.exports = {
    parseGeminiApiError
};
