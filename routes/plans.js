const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all plans
router.get('/', async (req, res) => {
    const { data, error } = await supabase.from('insurance_plans').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get a single plan
router.get('/:id', async (req, res) => {
    const { data, error } = await supabase.from('insurance_plans').select('*').eq('id', req.params.id).single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// (Admin) Create plan
router.post('/', async (req, res) => {
    const { data, error } = await supabase.from('insurance_plans').insert([req.body]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data);
});

// (Admin) Update plan
router.put('/:id', async (req, res) => {
    const { data, error } = await supabase.from('insurance_plans').update(req.body).eq('id', req.params.id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// (Admin) Delete plan
router.delete('/:id', async (req, res) => {
    const { error } = await supabase.from('insurance_plans').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
});

module.exports = router;
