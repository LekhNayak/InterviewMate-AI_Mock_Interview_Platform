const mongoose = require('mongoose');
const Interview = require('../models/interview.model');
const JobDescription = require('../models/jd.model');
const ParsedResume = require('../models/parser.model');
const { canReadJd } = require('../utils/jdText');
const { escapeRegex } = require('../utils/escapeRegex');

const getMyInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({ userId: req.user._id })
            .populate('jdId', 'title company')
            .populate('resumeId', 'title pdfUrl')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: interviews.length,
            interviews,
        });
    } catch (error) {
        console.error('❌ Error fetching user interviews:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};


const getByJD = async (req, res) => {
    try {
        const { jdId } = req.params;
        const interviews = await Interview.find({ jdId, userId: req.user._id })
            .populate('resumeId', 'title pdfUrl')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: interviews.length,
            interviews,
        });
    } catch (error) {
        console.error('❌ Error fetching interviews by JD:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};


const getByResume = async (req, res) => {
    try {
        const { resumeId } = req.params;
        const interviews = await Interview.find({ resumeId, userId: req.user._id })
            .populate('jdId', 'title company')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: interviews.length,
            interviews,
        });
    } catch (error) {
        console.error('❌ Error fetching interviews by resume:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};



const getByType = async (req, res) => {
    try {
        const { type } = req.params;
        const interviews = await Interview.find({
            userId: req.user._id,
            type: { $regex: escapeRegex(type), $options: 'i' }, // case-insensitive
        })
            .populate('jdId', 'title company')
            .populate('resumeId', 'title pdfUrl')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: interviews.length,
            interviews,
        });
    } catch (error) {
        console.error('❌ Error fetching interviews by type:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

const _TYPE_MAP = {
    hr:                 'Behavioral',
    technical_projects: 'Technical',
    technical_role:     'Technical',
    dsa:                'Technical',
    hybrid:             'Hybrid',
};

// Keep a reference only if it exists and this user may see it.
const ownResumeId = async (id, user) => {
    if (!mongoose.isValidObjectId(id)) return undefined;
    return (await ParsedResume.exists({ _id: id, userId: user._id })) ? id : undefined;
};

const readableJdId = async (id, user) => {
    if (!mongoose.isValidObjectId(id)) return undefined;
    const job = await JobDescription.findById(id);
    return job && canReadJd(job, user) ? id : undefined;
};

const saveSession = async (req, res) => {
    try {
        const { role, company, interviewType, level, duration, transcript, feedback, jdId, resumeId } = req.body;
        const type = _TYPE_MAP[interviewType] || 'Technical';

        const record = await Interview.create({
            userId: req.user._id,
            type,
            interviewType: interviewType || '',
            role:     role     || '',
            company:  company  || '',
            level:    level    || '',
            duration: duration || '',
            jdId: await readableJdId(jdId, req.user),
            resumeId: await ownResumeId(resumeId, req.user),
            transcript: Array.isArray(transcript) ? transcript : [],
            feedback:   feedback || {},
        });

        res.status(201).json({ success: true, interview: record });
    } catch (error) {
        console.error('❌ Error saving interview session:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = {
    saveSession,
    getMyInterviews,
    getByJD,
    getByResume,
    getByType,
};
