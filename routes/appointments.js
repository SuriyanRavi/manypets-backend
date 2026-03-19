const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all appointments (Admin)
router.get('/', async (req, res) => {
    const { data, error } = await supabase
        .from('appointments')
        .select('*, veterinarians(vet_name, location, clinic), pets(pet_name)')
        .order('appointment_date', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get user's appointments
router.get('/user/:userId', async (req, res) => {
    const { data, error } = await supabase
        .from('appointments')
        .select('*, veterinarians(vet_name, location, clinic), pets(pet_name)')
        .eq('user_id', req.params.userId)
        .order('appointment_date', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get all veterinarians
router.get('/vets', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('veterinarians')
            .select('*')
            .order('created_at', { ascending: true });
        
        if (error) {
            console.error('❌ Supabase vets error:', JSON.stringify(error));
            return res.status(400).json({ error: error.message, details: error });
        }
        res.json(data || []);
    } catch (e) {
        console.error('❌ Vets catch error:', e.message, e.stack);
        res.status(500).json({ error: e.message });
    }
});



// Admin: Add veterinarian
router.post('/vets', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('veterinarians')
            .insert([req.body])
            .select()
            .single();
        if (error) return res.status(400).json({ error: error.message });
        res.status(201).json(data);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Admin: Edit veterinarian
router.put('/vets/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('veterinarians')
            .update(req.body)
            .eq('id', req.params.id)
            .select()
            .single();
        if (error) return res.status(400).json({ error: error.message });
        res.json(data);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Admin: Delete veterinarian
router.delete('/vets/:id', async (req, res) => {
    const { error } = await supabase.from('veterinarians').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
});


// Book appointment
router.post('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('appointments')
            .insert([req.body])
            .select()
            .single();
        if (error) return res.status(400).json({ error: error.message });
        res.status(201).json(data);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Cancel/Update appointment
router.put('/:id', async (req, res) => {
    const { data, error } = await supabase
        .from('appointments')
        .update(req.body)
        .eq('id', req.params.id)
        .select()
        .single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

module.exports = router;
