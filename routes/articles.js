const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all articles
router.get('/', async (req, res) => {
    const { data, error } = await supabase.from('articles').select('*').order('published_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get single article
router.get('/:id', async (req, res) => {
    const { data, error } = await supabase.from('articles').select('*').eq('id', req.params.id).single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Create article (Admin)
router.post('/', async (req, res) => {
    const { data, error } = await supabase.from('articles').insert([req.body]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data);
});

// Update article (Admin)
router.put('/:id', async (req, res) => {
    const { data, error } = await supabase.from('articles').update(req.body).eq('id', req.params.id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Delete article (Admin)
router.delete('/:id', async (req, res) => {
    const { error } = await supabase.from('articles').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
});

module.exports = router;
