const express = require('express');
const router = express.Router();

// Mock endpoint for Push Notifications list
router.get('/', (req, res) => {
   // Assuming middleware adds req.user later. We'll return mock data.
   const mockNotifications = [
      {
         id: 'notif-1',
         title: 'Vaccination Reminder',
         body: 'Max is due for an annual rabies booster next week.',
         type: 'health',
         date: new Date(Date.now() - 86400000).toISOString(),
         read: false
      },
      {
         id: 'notif-2',
         title: 'Claim Update',
         body: 'Your claim CLM-8112 has been approved.',
         type: 'claim',
         date: new Date(Date.now() - 172800000).toISOString(),
         read: true
      },
      {
         id: 'notif-3',
         title: 'Payment Successful',
         body: 'Your monthly premium of $45.99 was received.',
         type: 'billing',
         date: new Date(Date.now() - 500000000).toISOString(),
         read: true
      }
   ];

   res.json({ data: mockNotifications });
});

module.exports = router;
