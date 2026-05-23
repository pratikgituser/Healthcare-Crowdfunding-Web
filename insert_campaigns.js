const mongoose = require('mongoose');
const Campaign = require('./models/Campaign');

mongoose.connect('mongodb://localhost:27017/backedbyus')
  .then(() => {
    console.log('Connected to MongoDB');
    const campaigns = [
      { title: 'Help Diya Fight Leukemia', description: '8-year-old Diya is battling leukemia and needs immediate chemotherapy. Her family needs support for medical expenses.', goal: 5000000, raised: 600000, donors: 234 },
      { title: 'Rahul\'s Heart Surgery', description: '45-year-old Rahul needs urgent heart surgery. He\'s the sole breadwinner of his family and needs our help.', goal: 1000000, raised: 850000, donors: 567 },
      { title: 'Save Baby Sneha', description: '6-month-old Sneha was born with a rare condition and needs specialized treatment at a premium hospital.', goal: 15000000, raised: 230000, donors: 89 }
    ];
    Campaign.insertMany(campaigns, { ordered: false })
      .then(() => {
        console.log('Campaigns inserted');
        mongoose.connection.close();
      })
      .catch(err => {
        console.error('Error inserting campaigns:', err);
        mongoose.connection.close();
      });
  })
  .catch(err => console.error('MongoDB connection error:', err));
