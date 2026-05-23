const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const https = require('https');
const fs = require('fs');
const mongoose = require('mongoose');
const Campaign = require('./models/Campaign');
const stripe = require('stripe')('sk_test_51O...');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3443;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const httpsOptions = {
  key: fs.readFileSync(path.join(__dirname, 'localhost-key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'localhost.pem')),
};

mongoose.connect('mongodb://localhost:27017/backedbyus')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use('/new', express.static(path.join(__dirname, 'new')));

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/start-campaign', (req, res) => {
  res.sendFile(path.join(__dirname, 'start-campaign.html'));
});

app.get('/browse-campaigns', async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: 'active' });
    res.render('browse-campaigns', { campaigns });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.get('/donate', (req, res) => {
  res.sendFile(path.join(__dirname, 'donate.html'));
});

app.get('/login-success', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login-success.html'));
});

app.post('/donate', (req, res) => {
  const { amount, campaign } = req.body;
  console.log(`Donation of ₹${amount} to campaign: ${campaign}`);
  res.sendFile(path.join(__dirname, 'public', 'thank-you.html'));
});

app.get('/api/campaign/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }
    res.json(campaign);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/api/campaigns', async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: 'active' });
    res.json(campaigns);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/update-donation', async (req, res) => {
  const { campaignId, amount } = req.body;
  if (!campaignId || !amount || isNaN(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Invalid campaignId or amount' });
  }
  try {
    const campaign = await Campaign.findByIdAndUpdate(campaignId, { $inc: { raised: amount, donors: 1 } }, { new: true });
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/create-campaign', upload.single('image'), async (req, res) => {
  try {
    const { title, description, goal } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';
    const newCampaign = new Campaign({ title, description, goal: parseInt(goal), image: imagePath });
    const saved = await newCampaign.save();
    console.log(`New campaign created with ID: ${saved._id}`);
    res.sendFile(path.join(__dirname, 'public', 'campaign-success.html'));
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database error');
  }
});

app.post('/create-payment-intent', async (req, res) => {
  const { amount } = req.body;
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100,
      currency: 'inr',
      payment_method_types: ['card', 'google_pay'],
    });
    res.send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  console.log(`Login attempt with email: ${email} and password: ${password}`);
  if (email === 'admin@backedbyus.com' && password === 'password') {
    console.log('Login successful');
    res.cookie('loggedIn', 'true', { httpOnly: true });
    res.redirect('/login-success');
  } else {
    console.log('Login failed');
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Login Failed - BackedByUs</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f4f4f4; }
          h1 { color: #d9534f; }
          a { color: #337ab7; text-decoration: none; }
        </style>
      </head>
      <body>
        <h1>Invalid Credentials</h1>
        <p>Please check your email and password and try again.</p>
        <a href="/login">Back to Login</a>
      </body>
      </html>
    `);
  }
});

https.createServer(httpsOptions, app).listen(PORT, () => {
  console.log(`HTTPS Server running on https://localhost:${PORT}`);
});
