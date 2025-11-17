const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Імпорт маршрутів
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripePublishableKey = process.env.STRIPE_PUBLISHABLE_KEY;

const app = express();

// Мідлвари
app.use(cors({
  origin: 'http://localhost:3000', // або порт, на якому фронт зараз
  credentials: true
}));
app.use(express.json());

app.post('/create-checkout-session', async (req, res) => {
  try {
    const { products } = req.body; // масив товарів, який надішле фронт
    const lineItems = products.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.price * 100), // ціна у центах
      },
      quantity: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: lineItems,
      success_url: 'http://localhost:3000/success',
      cancel_url: 'http://localhost:3000/cancel',
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: error.message });
  }
});



// Маршрути
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// Порт сервера
const PORT = process.env.PORT || 4000;

// Підключення до MongoDB та запуск сервера
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch(err => {
    console.error('Error connecting to MongoDB:', err);
});