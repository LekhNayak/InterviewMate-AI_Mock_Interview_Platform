// Runs the real app against a temporary MongoDB. No email is sent and backend/.env is not used
// for the database: the variables below are set first, and dotenv does not override them.
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const mongoose = require('mongoose');

const ORIGIN = 'http://localhost:8080';
const sent = [];
let mongo, server, base;

before(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGO_URI = mongo.getUri('interviewmate-test');
    process.env.SECRET_KEY = 'test-secret';
    process.env.DEMO_EMAIL = 'demo@example.com';
    const mailer = require.resolve('../src/config/mailer');
    require.cache[mailer] = { id: mailer, loaded: true, exports: async (to, subject, text) => sent.push({ to, subject, code: text.match(/\d{6}/)[0] }) };
    server = require('../src/index').listen(0);
    base = `http://127.0.0.1:${server.address().port}/api`;
    await mongoose.connect(process.env.MONGO_URI);
});

after(async () => {
    server?.close();
    await mongoose.disconnect();
    await mongo?.stop();
});

beforeEach(async () => {
    sent.length = 0;
    await mongoose.connection.db.dropDatabase();
});

const call = async (method, path, { body, cookie, origin = ORIGIN } = {}) => {
    const res = await fetch(base + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(origin && { Origin: origin }), ...(cookie && { Cookie: cookie }) },
        body: body && JSON.stringify(body),
    });
    return { status: res.status, data: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] };
};

const signUp = async (email = 'a@example.com', password = 'first-password') => {
    await call('POST', '/user/signup/request-otp', { body: { email } });
    return call('POST', '/user/signup/complete', { body: { name: 'Asha', email, password, otp: sent.at(-1).code } });
};

test('sign up, sign in and read the profile without the password hash', async () => {
    const created = await signUp();
    assert.equal(created.status, 201);
    const login = await call('POST', '/user/login', { body: { email: 'A@example.com ', password: 'first-password' } });
    assert.equal(login.status, 200);
    const profile = await call('GET', '/user/profile', { cookie: login.cookie });
    assert.equal(profile.data.user.email, 'a@example.com');
    assert.equal(profile.data.user.password, undefined);
    assert.equal((await call('GET', '/user/profile')).status, 401);
});

test('a code stops working after five wrong tries', async () => {
    await call('POST', '/user/signup/request-otp', { body: { email: 'a@example.com' } });
    const body = { name: 'Asha', email: 'a@example.com', password: 'first-password' };
    for (let i = 0; i < 5; i++) {
        assert.equal((await call('POST', '/user/signup/complete', { body: { ...body, otp: 'wrong' } })).status, 400);
    }
    assert.equal((await call('POST', '/user/signup/complete', { body: { ...body, otp: sent[0].code } })).status, 429);
});

test('a password reset changes the password and ends older sessions', async () => {
    const { cookie: oldCookie } = await signUp();
    await new Promise((r) => setTimeout(r, 1100)); // token times are in whole seconds
    assert.equal((await call('POST', '/user/password-reset/request', { body: { email: 'a@example.com' } })).status, 200);
    const { code, subject } = sent.at(-1);
    assert.match(subject, /password reset/);

    const reset = await call('POST', '/user/password-reset/complete', { body: { email: 'a@example.com', password: 'second-password', otp: code } });
    assert.equal(reset.status, 200);
    assert.equal((await call('GET', '/user/profile', { cookie: reset.cookie })).status, 200);
    assert.equal((await call('GET', '/user/profile', { cookie: oldCookie })).status, 401);
    assert.equal((await call('POST', '/user/login', { body: { email: 'a@example.com', password: 'first-password' } })).status, 400);
    // The code works once.
    assert.equal((await call('POST', '/user/password-reset/complete', { body: { email: 'a@example.com', password: 'third-password', otp: code } })).status, 400);
});

test('a reset for an unknown or demo email sends nothing and says the same', async () => {
    const User = require('../src/models/user.model');
    await User.create({ name: 'Demo', email: 'demo@example.com', password: 'demo-password' });
    for (const email of ['nobody@example.com', 'demo@example.com']) {
        assert.equal((await call('POST', '/user/password-reset/request', { body: { email } })).status, 200);
    }
    assert.equal(sent.length, 0);
});

test('changing the password keeps this session and ends the others', async () => {
    const { cookie: other } = await signUp();
    await new Promise((r) => setTimeout(r, 1100));
    const changed = await call('PATCH', '/user/change-password', { cookie: other, body: { currentPassword: 'first-password', newPassword: 'second-password' } });
    assert.equal(changed.status, 200);
    assert.equal((await call('GET', '/user/profile', { cookie: changed.cookie })).status, 200);
    assert.equal((await call('GET', '/user/profile', { cookie: other })).status, 401);
});

test('password attempts from one address are limited', async () => {
    const body = { email: 'a@example.com', password: 'guess' };
    const statuses = await Promise.all(Array.from({ length: 35 }, () => call('POST', '/user/login', { body }).then((r) => r.status)));
    assert.equal(statuses.filter((s) => s === 429).length, 5);
});

test('other sites cannot send changes, and requests without an Origin still work', async () => {
    const body = { email: 'a@example.com', password: 'x' };
    assert.equal((await call('POST', '/user/login', { body, origin: 'https://evil.example' })).status, 403);
    assert.equal((await call('POST', '/user/login', { body, origin: null })).status, 404);
});

test('users see only their own records, and no uploader details on public jobs', async () => {
    const a = await signUp();
    const b = await signUp('b@example.com');
    const JobDescription = require('../src/models/jd.model');
    const job = (title, isPublic) => ({ title, isPublic, url: 'https://example.com/a.pdf', uploadedBy: a.data.user._id });
    await JobDescription.create([job('Public role', true), job('Private role', false)]);

    const jobs = (await call('GET', '/jd/', { cookie: b.cookie })).data.jobs;
    assert.deepEqual(jobs.map((j) => j.title), ['Public role']);
    assert.ok(!JSON.stringify(jobs).includes('a@example.com'));
    assert.equal((await call('DELETE', `/jd/${jobs[0]._id}`, { cookie: b.cookie })).status, 403);

    const saved = await call('POST', '/interview/save', { cookie: a.cookie, body: { interviewType: 'hr', transcript: [{ question: 'Q', answer: 'A' }], feedback: { overall_rating: '7' } } });
    assert.equal(saved.status, 201);
    assert.equal((await call('GET', '/interview/user', { cookie: a.cookie })).data.count, 1);
    assert.equal((await call('GET', '/interview/user', { cookie: b.cookie })).data.count, 0);

    const resume = await call('POST', '/parser/create', { cookie: a.cookie, body: { title: 'Mine' } });
    const path = `/parser/update/${resume.data.resume._id}`;
    assert.equal((await call('PUT', path, { cookie: b.cookie, body: { title: 'Taken' } })).status, 404);
    assert.equal((await call('PUT', path, { cookie: a.cookie, body: { title: 'Renamed' } })).data.updatedResume.title, 'Renamed');
});

test('deleting an account removes its data', async () => {
    const { cookie } = await signUp();
    await call('POST', '/parser/create', { cookie, body: { title: 'Mine' } });
    assert.equal((await call('DELETE', '/user/delete', { cookie })).status, 200);
    assert.equal(await mongoose.connection.collection('parsedresumes').countDocuments(), 0);
    assert.equal((await call('GET', '/user/profile', { cookie })).status, 401);
});
