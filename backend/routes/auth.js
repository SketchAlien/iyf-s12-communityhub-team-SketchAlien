
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

function createToken(user) {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        }
    );
}

router.post('/register', async (req, res, next) => {
    const { name, email, password, role } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Name is required'
        });
    }

    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: 'Password must be at least 8 characters long'
        });
    }

    if (role !== undefined && !['landlord', 'tenant'].includes(role)) {
        return res.status(400).json({
            success: false,
            message: 'Role must be landlord or tenant'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRole = role || 'tenant';

    try {
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            role: userRole
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            token: createToken(newUser),
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }
        return next(error);
    }
});

router.post('/login', async (req, res, next) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
        const user = await User.findOne({ email: normalizedEmail }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (!(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token: createToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        return next(error);
    }
});

module.exports = router;
