const mongoose = require('mongoose');

// One counter per limit, client and time window. The key is the _id, so parallel
// requests increment the same document.
const rateLimitSchema = new mongoose.Schema({
    _id: String,
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, expires: 0 },
});

module.exports = mongoose.model('RateLimit', rateLimitSchema);
