const RateLimit = require('../models/rateLimit.model');

const WINDOW_MS = 15 * 60 * 1000;

// Counted in MongoDB, because on Vercel each request can run in a different instance.
const rateLimit = (name, max) => async (req, res, next) => {
    const window = Math.floor(Date.now() / WINDOW_MS);
    const { count } = await RateLimit.findOneAndUpdate(
        { _id: `${name}:${req.ip}:${window}` },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * WINDOW_MS) } },
        { upsert: true, returnDocument: 'after' }
    );
    if (count <= max) return next();
    res.set('Retry-After', String(Math.ceil(((window + 1) * WINDOW_MS - Date.now()) / 1000)));
    res.status(429).json({ success: false, message: 'Too many attempts. Try again in a few minutes.' });
};

module.exports = { rateLimit };
