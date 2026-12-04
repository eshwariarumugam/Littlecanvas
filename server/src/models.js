
import mongoose from 'mongoose';

const childSchema = new mongoose.Schema({
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  displayName: { type: String, required: true, trim: true, maxlength: 40 },
  ageGroup: { type: String, enum: ['Under 5', '5–7', '8–10', '11–13', '14–17'], required: true }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['parent', 'admin'], default: 'parent' }
}, { timestamps: true });

const artworkSchema = new mongoose.Schema({
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  child: { type: mongoose.Schema.Types.ObjectId, ref: 'Child', required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500 },
  category: { type: String, enum: ['Drawing', 'Painting', 'Craft', 'Other'], required: true },
  ageGroup: { type: String, required: true },
  image: { type: String, required: true },
  imagePublicId: { type: String },

  // Admin can hide inappropriate artwork
  isRemoved: { type: Boolean, default: false },

  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String, maxlength: 500 },
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const discussionSchema = new mongoose.Schema({
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 120 },
  body: { type: String, required: true, maxlength: 2000 },
  topic: { type: String, enum: ['Creative Ideas', 'Parenting', 'Activities', 'Questions'], default: 'Creative Ideas' },
  comments: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, text: { type: String, maxlength: 500 }, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['artwork', 'discussion'], required: true },
  target: { type: mongoose.Schema.Types.ObjectId, required: true },
  reason: { type: String, required: true, maxlength: 500 },
  status: { type: String, enum: ['open', 'reviewed', 'dismissed'], default: 'open' }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
export const Child = mongoose.model('Child', childSchema);
export const Artwork = mongoose.model('Artwork', artworkSchema);
export const Discussion = mongoose.model('Discussion', discussionSchema);
export const Report = mongoose.model('Report', reportSchema);
