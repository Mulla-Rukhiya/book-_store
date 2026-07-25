// Adds generated catalog data until the database contains at least 500 books.
// Unlike seed.js, this script does not delete existing users, orders, reviews, or books.
require('dotenv').config();
const connectDB = require('./config/db');
const Book = require('./models/Book');

const TARGET_BOOK_COUNT = 500;

const genres = ['Science Fiction', 'Fantasy', 'Mystery', 'Romance', 'History', 'Biography', 'Self-Help', 'Business', 'Technology', 'Adventure'];
const authors = ['Aarav Mehta', 'Meera Kapoor', 'Ishaan Verma', 'Kavya Rao', 'Rohan Shah', 'Ananya Iyer', 'Vikram Nair', 'Nisha Patel', 'Arjun Singh', 'Diya Menon'];
const adjectives = ['Silent', 'Hidden', 'Golden', 'Midnight', 'Forgotten', 'Endless', 'Ancient', 'Brilliant', 'Wandering', 'Last'];
const nouns = ['Library', 'Orbit', 'Forest', 'Voyage', 'Lantern', 'Kingdom', 'Archive', 'Compass', 'River', 'Chronicle'];

const createBooks = (startIndex, count) =>
  Array.from({ length: count }, (_, offset) => {
    const index = startIndex + offset;
    const genre = genres[index % genres.length];
    const author = authors[index % authors.length];
    const title = `The ${adjectives[index % adjectives.length]} ${nouns[Math.floor(index / adjectives.length) % nouns.length]} ${index + 1}`;

    return {
      title,
      author,
      genre,
      description: `A captivating ${genre.toLowerCase()} book by ${author}, part of the BookStore featured collection.`,
      price: Number((7.99 + (index % 18) * 1.25).toFixed(2)),
      stock: 5 + (index % 46),
      coverImage: `https://images.unsplash.com/photo-${index % 2 === 0 ? '1544947950-fa07a98d237f' : '1512820790803-83ca734da794'}?w=400&auto=format&fit=crop`,
      isbn: `978-1000${String(index).padStart(6, '0')}`,
    };
  });

const addBooks = async () => {
  try {
    await connectDB();
    const existingCount = await Book.countDocuments();
    const required = Math.max(TARGET_BOOK_COUNT - existingCount, 0);

    if (required === 0) {
      console.log(`Catalog already contains ${existingCount} books.`);
      process.exit(0);
    }

    await Book.insertMany(createBooks(existingCount, required));
    console.log(`Added ${required} books. Catalog now contains ${existingCount + required} books.`);
    process.exit(0);
  } catch (error) {
    console.error('Could not add catalog books:', error.message);
    process.exit(1);
  }
};

addBooks();
