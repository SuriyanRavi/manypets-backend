const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/pets/'))
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, 'pet-' + uniqueSuffix + '-' + file.originalname.replace(/[^a-zA-Z0-9.]/g, ''))
  }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Get all pets
router.get('/', async (req, res) => {
    const { data, error } = await supabase.from('pets').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get user's pets
router.get('/user/:userId', async (req, res) => {
    const { data, error } = await supabase.from('pets').select('*').eq('user_id', req.params.userId);
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Create pet
router.post('/', upload.single('pet_image'), async (req, res) => {
    try {
        console.log("🚀 [POST /api/pets] Incoming Request");
        console.log("Body:", req.body);
        if (req.file) console.log("File received:", req.file.originalname);

        // 1. Data Parsing & Normalization (mobile might pass 'name', database strictly wants 'pet_name')
        const rawPetName = req.body.pet_name || req.body.name;
        const species = req.body.species;
        const breed = req.body.breed;
        const age = req.body.age;
        const weight = req.body.weight;
        // The mobile app provides this. If manually pinging postman, we gracefully demand it below.
        const userId = req.body.user_id;

        // 2. Simple JS Validation (No libraries)
        if (!userId) {
            console.warn("❌ Validation Failed: Missing user_id");
            return res.status(400).json({ error: "Missing required field: user_id." });
        }
        if (!rawPetName || typeof rawPetName !== 'string' || rawPetName.trim() === '') {
            console.warn("❌ Validation Failed: Missing or invalid pet name");
            return res.status(400).json({ error: "Missing required field: pet_name or name." });
        }
        if (!species || typeof species !== 'string' || species.trim() === '') {
            console.warn("❌ Validation Failed: Missing or invalid species");
            return res.status(400).json({ error: "Missing required field: species." });
        }

        // 2a. Handle Image Upload to Node disk persistence
        let imageUrl = null;
        if (req.file) {
            console.log("📸 Image dynamically stored on local disk:", req.file.filename);
            imageUrl = `/uploads/pets/${req.file.filename}`;
        }

        // 3. Construct DB-safe payload
        const newPet = {
            user_id: userId,
            pet_name: rawPetName.trim(),
            species: species.trim(),
            breed: breed ? breed.trim() : 'Unknown',
            age: age ? parseInt(age) : null,
            weight: weight ? parseFloat(weight) : null,
            image_url: imageUrl
        };

        // 3a. Auto-sync missing authenticated users into the public schema to prevent Foreign Key Rejections! 
        const { data: userCheck } = await supabase.from('users').select('id').eq('id', userId).single();
        if (!userCheck) {
             console.log("Creating required relational user record for Supabase Auth UUID...");
             await supabase.from('users').insert([{
                  id: userId,
                  email: `sync_${userId}@manypets.dummy`,
                  password_hash: 'managed_by_supabase_auth',
                  full_name: 'App User'
             }]);
        }

        // 4. Supabase Insertion
        const { data, error } = await supabase
            .from('pets')
            .insert([newPet])
            .select()
            .single();

        // 5. Explicit error handling avoiding raw 500s
        if (error) {
            console.error("❌ Database Output Error:", error);
            // 400 corresponds to bad foreign key references, constraints, etc.
            return res.status(400).json({ 
                error: "Database insertion failed", 
                details: error.message 
            });
        }

        // 6. Success Response
        console.log("✅ Successfully stored pet data");
        res.status(201).json({
            message: "Pet created successfully",
            data: data
        });

    } catch (err) {
        console.error("🔥 Internal Server Error in POST /api/pets:", err);
        res.status(500).json({ error: "Internal Server Error", message: err.message });
    }
});

// Update pet
router.put('/:id', upload.single('pet_image'), async (req, res) => {
    try {
        console.log(`🚀 [PUT /api/pets/${req.params.id}] Incoming Request`);
        
        let updateData = { ...req.body };

        // Normalization
        if (updateData.name) {
            updateData.pet_name = updateData.name;
            delete updateData.name;
        }

        // Handle Image Upload if new image provided safely storing it over previous copies
        if (req.file) {
            console.log("📸 Image update successfully intercepted onto disk:", req.file.filename);
            updateData.image_url = `/uploads/pets/${req.file.filename}`;
        }

        const { data, error } = await supabase.from('pets').update(updateData).eq('id', req.params.id).select().single();
        if (error) return res.status(400).json({ error: error.message });
        
        res.json({ message: "Pet updated successfully", data: data });
    } catch (err) {
        console.error("🔥 Error in PUT:", err);
        res.status(500).json({ error: err.message });
    }
});

// Delete pet
router.delete('/:id', async (req, res) => {
    const { error } = await supabase.from('pets').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
});

module.exports = router;
