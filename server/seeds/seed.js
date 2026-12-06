require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Item = require('../models/Item');

const demoPassword = process.env.SEED_DEMO_PASSWORD || 'CampusDemo2026!';
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const samples = [
    {
        title: 'Wireless Earbuds', category: 'Electronics', type: 'LOST',
        description: 'Black wireless earbuds in a small grey case. Left near the library entrance after the evening study session.',
        location: 'Library', days: 1, image: '/assets/earbuds.jpeg'
    },
    {
        title: 'Blue Water Bottle', category: 'Accessories', type: 'FOUND',
        description: 'Blue steel water bottle with a few small stickers. Handed in at the canteen counter this morning.',
        location: 'Canteen', days: 2, image: '/assets/water-bottle.jpeg'
    },
    {
        title: 'Set of Keys', category: 'Keys', type: 'LOST',
        description: 'Three keys on a red keychain with a small hostel room tag. Likely dropped outside the academic block.',
        location: 'Academic Block', days: 3, image: '/assets/keys.jpeg'
    },
    {
        title: 'Brown Leather Wallet', category: 'Accessories', type: 'FOUND',
        description: 'A brown leather wallet with a card slot, found on a library table beside a pair of earbuds.',
        location: 'Library', days: 1, image: '/assets/hero-items.jpeg'
    },
    {
        title: 'Black Earbud Case', category: 'Electronics', type: 'LOST',
        description: 'A small grey case for black wireless earbuds, misplaced in the hostel common room.',
        location: 'Hostel', days: 2, image: '/assets/earbuds.jpeg'
    },
    {
        title: 'Steel Water Bottle', category: 'Accessories', type: 'FOUND',
        description: 'A blue steel water bottle left near the sports ground bench after the morning game.',
        location: 'Sports Ground', days: 3, image: '/assets/water-bottle.jpeg'
    },
    {
        title: 'Hostel Key Ring', category: 'Keys', type: 'LOST',
        description: 'A key ring with two brass keys and a small fabric tag, dropped outside the hostel gate.',
        location: 'Hostel', days: 4, image: '/assets/keys.jpeg'
    },
    {
        title: 'Black Backpack', category: 'Bags', type: 'FOUND',
        description: 'A black backpack with a laptop sleeve found near the sports ground bleachers. Inside are notebooks only.',
        location: 'Sports Ground', days: 4, image: ''
    },
    {
        title: 'Physics Textbook', category: 'Books', type: 'LOST',
        description: 'Engineering Physics textbook with a handwritten name on the first page. Left in lecture hall B2.',
        location: 'Lecture Hall', days: 5, image: ''
    },
    {
        title: 'Student Identity Card', category: 'Documents', type: 'FOUND',
        description: 'College ID card found in the parking area. The name on the card is partially smudged but the photo is clear.',
        location: 'Parking Area', days: 6, image: ''
    },
    {
        title: 'Grey Hoodie', category: 'Clothing', type: 'LOST',
        description: 'Grey cotton hoodie with a torn drawstring. Forgotten on a hostel common room chair.',
        location: 'Hostel', days: 7, image: ''
    },
    {
        title: 'Wireless Mouse', category: 'Electronics', type: 'FOUND',
        description: 'A compact wireless mouse with a wood finish found on a library study desk. No USB receiver attached.',
        location: 'Library', days: 8, image: ''
    },
    {
        title: 'Notebook with Notes', category: 'Books', type: 'LOST',
        description: 'A brown covered notebook containing handwritten database notes and a blue pen tucked inside.',
        location: 'Academic Block', days: 9, image: ''
    },
    {
        title: 'Sunglasses', category: 'Accessories', type: 'FOUND',
        description: 'Tortoiseshell sunglasses in a cream case, found beside the canteen seating area.',
        location: 'Canteen', days: 10, image: ''
    },
    {
        title: 'Umbrella', category: 'Other', type: 'LOST',
        description: 'A large black umbrella with a wooden handle. Misplaced during the rain near the main gate.',
        location: 'Parking Area', days: 12, image: ''
    },
    {
        title: 'Lab Coat', category: 'Clothing', type: 'FOUND',
        description: 'A white lab coat with a name patch, collected from the chemistry lab and kept at the office.',
        location: 'Lecture Hall', days: 14, image: ''
    },
    {
        title: 'Brown Notebook', category: 'Books', type: 'LOST',
        description: 'A terracotta covered notebook with ruled pages, left on a library desk during the afternoon.',
        location: 'Library', days: 2, image: '/assets/notebook.png'
    },
    {
        title: 'Canvas Backpack', category: 'Bags', type: 'FOUND',
        description: 'A warm taupe canvas backpack found near the academic block entrance, with notebooks inside.',
        location: 'Academic Block', days: 3, image: '/assets/backpack.png'
    },
    {
        title: 'Student ID Card', category: 'Documents', type: 'LOST',
        description: 'A cream and terracotta student ID card reported missing near the canteen seating area.',
        location: 'Canteen', days: 4, image: '/assets/id-card.png'
    }
];

const seed = async () => {
    await connectDB();

    const hashedPassword = await bcrypt.hash(demoPassword, 12);
    const users = [];

    for (const email of ['demo@found.local', 'finder@found.local']) {
        const user = await User.findOneAndUpdate(
            { email },
            { $setOnInsert: { email, name: email.startsWith('demo') ? 'Aarav Sharma' : 'Meera Iyer', password: hashedPassword, role: 'user' } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        users.push(user);
    }

    for (const [index, sample] of samples.entries()) {
        const { days, ...fields } = sample;
        await Item.updateOne(
            { title: fields.title, location: fields.location, type: fields.type },
            {
                $setOnInsert: {
                    ...fields,
                    date: daysAgo(days),
                    status: 'Active',
                    owner: users[index % 2]._id
                }
            },
            { upsert: true }
        );
    }

    const total = await Item.countDocuments();
    console.log(`Seed complete. ${samples.length} sample records checked, ${total} items in database.`);
    console.log(`Demo logins: demo@found.local / finder@found.local with password from SEED_DEMO_PASSWORD (default: CampusDemo2026!)`);

    await mongoose.disconnect();
};

seed().catch(async (error) => {
    console.error('Seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
});
