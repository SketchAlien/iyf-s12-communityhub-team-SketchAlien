const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');

router.get('/', async (req, res) => {
   const profiles = await Profile.find();
   res.json(profiles);
});

router.post('/', async (req, res) => {
    const profile = new Profile(req.body);
    await profile.save();
    res.json(profile);
});

module.exports = router;