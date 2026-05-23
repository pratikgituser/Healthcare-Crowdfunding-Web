const mongoose = require('mongoose');
const Campaign = require('./models/Campaign');

mongoose.connect('mongodb://localhost:27017/backedbyus')
  .then(async () => {
    console.log('Connected to MongoDB');

    const result1 = await Campaign.updateMany(
      { title: "Rahul's Heart Surgery" },
      { image: 'new/stock-photo-an-severe-male-patient-at-hospital-bed-94297846.jpg' }
    );
    console.log(`Updated ${result1.modifiedCount} Rahul campaigns`);

    const result2 = await Campaign.updateMany(
      { title: 'Save Baby Sneha' },
      { image: 'twodayold-newborn-baby-boy-intensive-600nw-2060906300.webp' }
    );
    console.log(`Updated ${result2.modifiedCount} Sneha campaigns`);

    console.log('All updates completed');
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error:', err);
    mongoose.connection.close();
  });
