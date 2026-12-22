const multer = require('multer');

// Vercel refuses request bodies over 4.5 MB before they reach the app. A lower
// limit here answers with a clear error instead, the same in every environment.
const MAX_PDF_BYTES = 4 * 1024 * 1024;

const allowOnly = (types, message) => (req, file, cb) => {
    if (types.includes(file.mimetype)) return cb(null, true);
    const err = new Error(message);
    err.status = 400;
    cb(err, false);
};

// PDFs are small and are forwarded to Cloudinary, so they stay in memory.
const uploadPdf = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_PDF_BYTES },
    fileFilter: allowOnly(['application/pdf'], 'Only PDF files are supported'),
});

// A resume is a PDF or LaTeX source. Browsers give .tex files varying types,
// so it is recognised by its extension.
const uploadResume = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_PDF_BYTES },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf' || /\.tex$/i.test(file.originalname)) return cb(null, true);
        const err = new Error('Upload a PDF or a .tex file');
        err.status = 400;
        cb(err, false);
    },
});

module.exports = { uploadPdf, uploadResume };
