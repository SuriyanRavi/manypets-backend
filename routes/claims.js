const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../uploads/bills');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, 'bill-' + uniqueSuffix + '-' + file.originalname.replace(/[^a-zA-Z0-9.]/g, ''))
  }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit protects server ram footprints
});

// Get all claims (Admin)
router.get('/', async (req, res) => {
    const { data, error } = await supabase.from('claims').select('*, pets(pet_name), users(full_name, email)');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get user's claims
router.get('/user/:userId', async (req, res) => {
    const { data, error } = await supabase.from('claims').select('*, pets(pet_name)').eq('user_id', req.params.userId);
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Submit claim
router.post('/', upload.single('bill_document'), async (req, res) => {
    try {
        if (!req.body.policy_id && req.body.pet_id) {
            const { data: policy, error: polErr } = await supabase
                .from('user_policies')
                .select('id')
                .eq('pet_id', req.body.pet_id)
                .eq('status', 'Active')
                .limit(1)
                .maybeSingle();
                
            if (policy) {
                req.body.policy_id = policy.id;
            } else {
                return res.status(400).json({ error: "No active insurance policy found for this pet." });
            }
        }

        // Dynamically parse medical document mappings handling physical storage files correctly persisting HTTP streams
        let documentUrl = null;
        if (req.file) {
            documentUrl = `/uploads/bills/${req.file.filename}`;
            req.body.bill_document_url = documentUrl;
        }

        const { data, error } = await supabase.from('claims').insert([req.body]).select().single();
        if (error) return res.status(400).json({ error: error.message });
        res.status(201).json(data);
    } catch(e) {
        res.status(500).json({ error: e.message });
    }
});

// Update claim status (Admin)
router.put('/:id', async (req, res) => {
    const { data, error } = await supabase.from('claims').update({ status: req.body.status }).eq('id', req.params.id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

module.exports = router;
