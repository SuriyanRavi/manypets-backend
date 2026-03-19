const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Register
router.post('/register', async (req, res) => {
    try {
        const { email, password, full_name, name } = req.body;
        const displayName = full_name || name;
        
        // Check if user exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .maybeSingle();
            
        if (existingUser) return res.status(400).json({ error: 'User already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);

        const { data, error } = await supabase
            .from('users')
            .insert([{ email, password_hash: hashedPassword, full_name: displayName, role: 'user' }])
            .select()
            .single();

        if (error) throw error;

        const token = jwt.sign({ userId: data.id, role: data.role }, process.env.JWT_SECRET || 'secret123', { expiresIn: '1d' });
        res.status(201).json({ token, user: data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (error || !user) return res.status(401).json({ error: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'secret123', { expiresIn: '1d' });
        res.status(200).json({ token, user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get curr user (simulated via token)
router.get('/me', async (req, res) => {
    try {
       const authHeader = req.headers.authorization;
       if (!authHeader) return res.status(401).json({ error: 'No token' });
       const token = authHeader.split(' ')[1];
       const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
       
       const { data: user, error } = await supabase.from('users').select('*').eq('id', decoded.userId).single();
       if (error || !user) return res.status(404).json({ error: 'User not found' });
       res.json(user);
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

module.exports = router;
