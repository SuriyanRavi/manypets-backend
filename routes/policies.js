const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Buy an insurance policy
router.post('/', async (req, res) => {
    try {
        const { user_id, pet_id, plan_id } = req.body;
        
        if (!user_id || !pet_id || !plan_id) {
             return res.status(400).json({ error: "Missing required fields (user_id, pet_id, plan_id)." });
        }
        
        // start_date is today, end_date is + 1 year natively formatted to SQL DATE
        const startDate = new Date().toISOString().split('T')[0];
        const endDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0];

        const newPolicy = {
            user_id, 
            pet_id, 
            plan_id,
            start_date: startDate,
            end_date: endDate,
            status: 'Active'
        };

        const { data, error } = await supabase.from('user_policies').insert([newPolicy]).select().single();
        if (error) return res.status(400).json({ error: error.message });
        
        res.status(201).json(data);
    } catch(e) {
        res.status(500).json({ error: e.message });
    }
});

// Get user policies
router.get('/user/:userId', async (req, res) => {
    const { data, error } = await supabase.from('user_policies').select('*, insurance_plans(*)').eq('user_id', req.params.userId);
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

module.exports = router;
