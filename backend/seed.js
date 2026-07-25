// Populates the database with a sample admin user, a sample regular user, and sample books.
// Run with: npm run seed
require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Book = require('./models/Book');
const Order = require('./models/Order');
const Review = require('./models/Review');

const books = [
  {
    title: 'The Silent Orbit',
    author: 'Maya Chen',
    genre: 'Science Fiction',
    description: 'A lone engineer discovers a signal that could change humanity forever.',
    price: 14.99,
    stock: 25,
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    isbn: '978-0000000001',
  },
  {
    title: 'Whispers of the Old Forest',
    author: 'Daniel Ashworth',
    genre: 'Fantasy',
    description: 'A young druid must protect an ancient forest from a growing darkness.',
    price: 12.5,
    stock: 40,
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400',
    isbn: '978-0000000002',
  },
  {
    title: 'The Midnight Ledger',
    author: 'Priya Nair',
    genre: 'Mystery',
    description: 'A forensic accountant uncovers a decades-old conspiracy hidden in the numbers.',
    price: 11.99,
    stock: 30,
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
    isbn: '978-0000000003',
  },
  {
    title: 'Atoms and Algorithms',
    author: 'Dr. Samuel Okoye',
    genre: 'Non-Fiction',
    description: 'An accessible tour of how computing is reshaping modern physics.',
    price: 19.99,
    stock: 15,
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400',
    isbn: '978-0000000004',
  },
  {
    title: 'Letters from a Small Town',
    author: 'Eleanor Vance',
    genre: 'Romance',
    description: 'Two childhood pen pals reunite decades later and rediscover what they meant to each other.',
    price: 9.99,
    stock: 50,
    coverImage: 'https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=400',
    isbn: '978-0000000005',
  },
  {
    title: 'The Last Cartographer',
    author: 'Maya Chen',
    genre: 'Adventure',
    description: 'A mapmaker races to chart an uncharted continent before a rival expedition.',
    price: 13.75,
    stock: 20,
    coverImage: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400',
    isbn: '978-0000000006',
  },
  {
    title: 'Quiet Minds',
    author: 'Dr. Hannah Lee',
    genre: 'Self-Help',
    description: 'A practical guide to building calm, focus, and resilience in a noisy world.',
    price: 15.25,
    stock: 35,
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400',
    isbn: '978-0000000007',
  },
  {
    title: 'The Clockmaker\'s Daughter',
    author: 'Daniel Ashworth',
    genre: 'Historical Fiction',
    description: 'In 19th-century Vienna, a young woman inherits her father\'s workshop and its secrets.',
    price: 16.0,
    stock: 18,
    coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400',
    isbn: '978-0000000008',
  },
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Promise.all([User.deleteMany(), Book.deleteMany(), Order.deleteMany(), Review.deleteMany()]);

    console.log('Creating users...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@bookstore.com',
      password: 'admin123',
      role: 'admin',
    });

    const demoUser = await User.create({
      name: 'Demo User',
      email: 'user@bookstore.com',
      password: 'user1234',
      role: 'user',
    });

    console.log('Creating books...');
    const createdBooks = await Book.insertMany(
      books.map((b) => ({ ...b, createdBy: admin._id }))
    );

    console.log('Creating a sample review...');
    await Review.create({
      user: demoUser._id,
      book: createdBooks[0]._id,
      rating: 5,
      comment: 'Loved the pacing and the twist ending!',
    });
    createdBooks[0].rating = 5;
    createdBooks[0].numReviews = 1;
    await createdBooks[0].save();

    console.log('\nSeed complete!');
    console.log('----------------------------------------');
    console.log('Admin login:  admin@bookstore.com / admin123');
    console.log('User login:   user@bookstore.com  / user1234');
    console.log('----------------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
