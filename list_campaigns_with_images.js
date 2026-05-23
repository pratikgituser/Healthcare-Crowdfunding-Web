const mongoose = require('mongoose');
const Campaign = require('./models/Campaign');

mongoose.connect('mongodb://localhost:27017/backedbyus')
  .then(async () => {
    console.log('Connected to MongoDB');
    const campaigns = await Campaign.find({});
    console.log('Campaigns with Images:');
    campaigns.forEach(c => console.log(`ID: ${c._id}, Title: ${c.title}, Image: ${c.image || 'No image set'}`));
    mongoose.connection.close();
  })
  .catch(err => console.error('Error:', err));
