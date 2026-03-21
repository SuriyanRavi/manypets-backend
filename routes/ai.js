const express = require('express');
const router = express.Router();

// Mock endpoints for AI features in the mobile app

// Chat with Rule-Based Pet Assistant
router.post('/chat', async (req, res) => {
  const { message, contextData } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  try {
    const lower = message.toLowerCase();
    let reply = "";

    // Rule 1: Appointments
    if (lower.includes('appointment') || lower.includes('booking')) {
      const appts = contextData?.appointments || [];
      if (appts.length > 0) {
        reply = `You have ${appts.length} upcoming appointment(s). Your next one is on ${appts[0].date}.`;
      } else {
        reply = "I couldn't find any records for that. Please check your bookings or add details.";
      }
    } 
    // Rule 2: Vaccinations
    else if (lower.includes('vaccin')) {
      // Collect all vaccinations from pets
      const pets = contextData?.pets || [];
      let allVax = [];
      pets.forEach(p => {
        if (p.vaccination_records && Array.isArray(p.vaccination_records)) {
           allVax.push(...p.vaccination_records);
        }
      });
      if (allVax.length > 0) {
        reply = `I found vaccination records. You have ${allVax.length} logged vaccine(s) across your pets.`;
      } else {
        reply = "I couldn't find any records for that. Please check your bookings or add details.";
      }
    }
    // Rule 3: Pets / Medical History
    else if (lower.includes('my pet') || lower.includes('history') || lower.includes('dog') || lower.includes('cat')) {
      const pets = contextData?.pets || [];
      if (pets.length > 0) {
        reply = `I found your pets! You have ${pets.length} pet(s): ${pets.map(p => p.pet_name).join(', ')}.`;
      } else {
        reply = "I couldn't find any records for that. Please check your bookings or add details.";
      }
    } 
    // Rule 4: Health tips / sick
    else if (lower.includes('sick') || lower.includes('health') || lower.includes('help')) {
      reply = "Please ensure your pet stays hydrated and comfortable. If symptoms are severe or persist, book a consultation with a vet immediately.";
    } 
    // Rule 5: Default fallback
    else {
      reply = "I am a rule-based Pet Assistant. You can ask me about your appointments, pets, or vaccinations.";
    }

    // Simulate slight natural delay
    setTimeout(() => {
      res.json({ reply, timestamp: new Date().toISOString() });
    }, 600);

  } catch (err) {
    console.error('Processing Error:', err);
    res.status(500).json({ error: 'Failed to process chat.' });
  }
});

// AI Symptom Checker
router.post('/symptoms', (req, res) => {
  const { symptoms, petType } = req.body;
  
  setTimeout(() => {
      res.json({
          diagnosis: 'Potential mild dietary indiscretion based on symptoms.',
          urgency: 'Low',
          recommendation: 'Monitor for 24 hours. Provide plenty of fresh water. If vomiting occurs more than twice, book a vet appointment immediately.',
          confidence: 0.85
      });
  }, 1500);
});

// Image Analysis
router.post('/image-analysis', (req, res) => {
    res.json({
        findings: ['Healthy looking coat', 'Clear eyes', 'No visible skin irritation'],
        recommendation: 'Your pet looks healthy! Keep up the good work.'
    });
});

// Insurance Recommendation
router.post('/insurance-recommend', (req, res) => {
    const { petAge, petType, preExistingConditions } = req.body;
    
    res.json({
       recommendedPlanId: preExistingConditions ? '2' : '1', // Matches existing local plan IDs
       confidence: 0.9,
       reason: `Based on a ${petType} aged ${petAge}, the optimal plan offers robust coverage for common ailments.`
    });
});

module.exports = router;
