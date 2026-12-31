const User = require("../models/User");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const normalizeEmail = (email) => email.trim().toLowerCase();

/** Returns a message describing the first problem, or null when the input is valid. */
const validateLogin = ({ email, password } = {}) => {
    if (!isNonEmptyString(email)) return "Email is required";
    // Passwords are never trimmed: surrounding whitespace is part of the password.
    if (typeof password !== "string" || password.length === 0) return "Password is required";
    return null;
};

const validateSignup = ({ name, email, password } = {}) => {
    if (!isNonEmptyString(name)) return "Name is required";
    const loginError = validateLogin({ email, password });
    if (loginError) return loginError;
    if (!EMAIL_PATTERN.test(email.trim())) return "Email is invalid";
    return null;
};

/**
 * Finds a user by email regardless of case.
 * Accounts created before emails were normalized may be stored in mixed case, so
 * the address is tried as typed, then normalized, then case-insensitively.
 */
const findUserByEmail = async (email) => {
    const typed = email.trim();
    const normalized = normalizeEmail(email);

    if (typed !== normalized) {
        const legacyUser = await User.findOne({ email: typed });
        if (legacyUser) return legacyUser;
    }

    const user = await User.findOne({ email: normalized });
    if (user) return user;

    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return User.findOne({ email: new RegExp(`^${escaped}$`, "i") });
};

module.exports = { normalizeEmail, validateLogin, validateSignup, findUserByEmail };
