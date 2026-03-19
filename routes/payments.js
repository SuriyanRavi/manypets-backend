const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all payments (Admin)
router.get('/', async (req, res) => {
    const { data, error } = await supabase.from('payments').select('*, users(full_name)');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get user's payments
router.get('/user/:userId', async (req, res) => {
    const { data, error } = await supabase.from('payments').select('*').eq('user_id', req.params.userId);
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Submit payment
router.post('/', async (req, res) => {
    const { data, error } = await supabase.from('payments').insert([{...req.body, status: 'Completed'}]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data);
});

module.exports = router;
