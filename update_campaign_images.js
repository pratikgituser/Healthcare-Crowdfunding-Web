const mongoose = require('mongoose');
const Campaign = require('./models/Campaign');

mongoose.connect('mongodb://localhost:27017/backedbyus')
  .then(async () => {
    console.log('Connected to MongoDB');

    await Campaign.updateOne(
      { title: "Rahul's Heart Surgery" },
      { image: 'new/stock-photo-an-severe-male-patient-at-hospital-bed-94297846.jpg' }
    );
    console.log("Updated image for Rahul's Heart Surgery");

    await Campaign.updateOne(
      { title: 'Save Baby Sneha' },
      { image: 'twodayold-newborn-baby-boy-intensive-600nw-2060906300.webp' }
    );
    console.log('Updated image for Save Baby Sneha');

    console.log('Left Help Diya Fight Leukemia image unchanged');

    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error:', err);
    mongoose.connection.close();
  });
