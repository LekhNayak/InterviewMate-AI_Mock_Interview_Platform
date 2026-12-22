const express = require('express');
const userRouter = express.Router();
const {
    requestOtp, signup, requestPasswordReset, resetPassword, login, profile, updateProfile, logout,
    changePassword, deleteUser, demoStatus, demoLogin, serviceToken,
} = require('../handlers/user.handler');
const { userAuth } = require('../middleware/auth.middleware');
const { rateLimit } = require('../middleware/rateLimit.middleware');

// Per IP address and 15 minutes. Roomy enough for a campus or an office behind one address.
const emailLimit = rateLimit('email', 10);
const passwordLimit = rateLimit('password', 30);


userRouter.post('/signup/request-otp', emailLimit, requestOtp);
userRouter.post('/signup/complete', passwordLimit, signup);
userRouter.post('/password-reset/request', emailLimit, requestPasswordReset);
userRouter.post('/password-reset/complete', passwordLimit, resetPassword);
userRouter.post('/login', passwordLimit, login);
userRouter.get('/demo', demoStatus);
userRouter.post('/demo-login', demoLogin);
userRouter.get('/profile', userAuth, profile);
userRouter.get('/service-token', userAuth, serviceToken);
userRouter.put('/update', userAuth, updateProfile);
// No userAuth: an expired session must still be able to clear its cookie.
userRouter.put('/logout', logout);
userRouter.patch('/change-password', userAuth, passwordLimit, changePassword);
userRouter.delete('/delete', userAuth, deleteUser);

module.exports = userRouter;
