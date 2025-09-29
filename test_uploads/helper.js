// Helper functions for the agent
const crypto = require('crypto');

function generateId() {
    return crypto.randomUUID();
}

function formatResponse(data) {
    return {
        id: generateId(),
        timestamp: new Date().toISOString(),
        data: data
    };
}

module.exports = { generateId, formatResponse };
