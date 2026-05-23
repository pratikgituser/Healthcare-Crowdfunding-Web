const mongoose = require('mongoose');
const Campaign = require('./models/Campaign');

mongoose.connect('mongodb://localhost:27017/backedbyus')
  .then(async () => {
    console.log('Connected to MongoDB');

    const uniqueTitles = await Campaign.distinct('title');

    let deletedCount = 0;
    for (const title of uniqueTitles) {
      const campaigns = await Campaign.find({ title }).sort({ _id: 1 });
      if (campaigns.length > 1) {
        for (let i = 1; i < campaigns.length; i++) {
          await Campaign.findByIdAndDelete(campaigns[i]._id);
          deletedCount++;
        }
        console.log(`Kept 1 for "${title}", deleted ${campaigns.length - 1}`);
      }
    }

    await Campaign.updateOne(
      { title: "Rahul's Heart Surgery" },
      { image: 'new/stock-photo-an-severe-male-patient-at-hospital-bed-94297846.jpg' },
      { upsert: false }
    );
    await Campaign.updateOne(
      { title: 'Save Baby Sneha' },
      { image: 'twodayold-newborn-baby-boy-intensive-600nw-2060906300.webp' },
      { upsert: false }
    );

    console.log(`Cleanup completed. Deleted ${deletedCount} duplicates.`);
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error:', err);
    mongoose.connection.close();
  });
