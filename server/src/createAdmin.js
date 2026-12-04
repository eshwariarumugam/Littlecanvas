import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { User } from './models.js';

dotenv.config();

async function createAdmin() {
  try {
    // Check required environment variables
    const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Missing required environment variables in .env');
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('Admin password must contain at least 12 characters.');
    }

    await mongoose.connect(MONGO_URI);

    const email = ADMIN_EMAIL.trim().toLowerCase();

    // Check whether this account already exists
    let admin = await User.findOne({ email });

    if (admin) {
      admin.role = 'admin';
      admin.name = ADMIN_NAME.trim();
      admin.password = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await admin.save();

      console.log('Existing account updated with Admin access.');
    } else {
      admin = await User.create({
        name: ADMIN_NAME.trim(),
        email,
        password: await bcrypt.hash(ADMIN_PASSWORD, 12),
        role: 'admin'
      });

      console.log('Admin account created successfully!');
    }

    console.log('Admin email:', email);

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();