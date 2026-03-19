const express = require('express');
const router = express.Router();

// Mock endpoints for AI features in the mobile app

// Chat with AI Pet Assistant
router.post('/chat', (req, res) => {
  const { message } = req.body;
  
  if (!message) {
     return res.status(400).json({ error: 'Message is required' });
  }

  // Simulate AI processing delay
  setTimeout(() => {
    res.json({
       reply: `I'm your ManyPets AI Assistant. Here's what I recommend based on your message about "${message}": Make sure to monitor your pet closely and contact a vet if symptoms worsen.`,
       timestamp: new Date().toISOString()
    });
  }, 1000);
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
