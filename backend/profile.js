const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
    name: String,
    role: { type: String, enum: ['landlord', 'tenant'] },
    phone: String,
    email: String,
    location: String,

    budget: Number,
    preferredHouseType: String,

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Profile', 'ProfileSchema');
