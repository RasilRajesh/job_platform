const express = require('express');
const router = express.Router();
const {
    registeruser,
    loginuser,
    forgotPassword,
    verifyResetToken,
    resetPassword,
    getMe
} = require('../controllers/authcontrollers.js');
const authmiddleware = require('../middleware/authmiddleware.js');

router.post("/register", registeruser);
router.post("/login", loginuser);
router.post("/forgot-password", forgotPassword);
router.get("/verify-reset-token/:token", verifyResetToken);
router.post("/reset-password", resetPassword);
router.get("/me", authmiddleware, getMe);

module.exports = router;