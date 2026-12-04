import { v2 as cloudinary } from 'cloudinary';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { User, Child, Artwork, Discussion, Report } from './models.js';
import { protect, adminOnly } from './middleware.js';

dotenv.config();
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(__dirname, '../uploads');
fs.mkdirSync(uploadDir, { recursive: true });
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg','image/png','image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only JPG, PNG and WEBP images are allowed.'), ok);
  }
});
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const tokenFor = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const safeUser = user => ({ id:user._id, name:user.name, email:user.email, role:user.role });

async function createAdminAccount() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error('Admin environment variables are missing.');
  }

  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    if (existingAdmin.role !== 'admin') {
      throw new Error('The configured admin email belongs to a parent account.');
    }

    console.log('Admin account already exists.');
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'admin'
  });

  console.log('Admin account created successfully.');
}
app.get('/api/health', (_req,res) => res.json({ status:'ok' }));

app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const { name, email, password } = req.body;

  // Validate input
  if (!name?.trim() || !email || !password || password.length < 8) {
    return res.status(400).json({
      message: 'Name, email and a password of at least 8 characters are required.'
    });
  }

  // Normalize email
  const normalizedEmail = String(email).trim().toLowerCase();

  // Check whether email already exists
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({
      message: 'An account with this email already exists.'
    });
  }

  // Create a new Parent account
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    role: 'parent'
  });

  res.status(201).json({
    token: tokenFor(user),
    user: safeUser(user)
  });
}));
app.post('/api/auth/login', asyncRoute(async (req,res) => {
  const user = await User.findOne({
  email: String(req.body.email || '').trim().toLowerCase()
});
  if (!user || !await bcrypt.compare(req.body.password || '',user.password)) return res.status(401).json({message:'Incorrect email or password.'});
  res.json({token:tokenFor(user),user:safeUser(user)});
}));
app.get('/api/auth/me', protect, (req,res) => res.json({user:safeUser(req.user)}));

app.get('/api/children', protect, asyncRoute(async (req,res) => res.json(await Child.find({parent:req.user._id}).sort({createdAt:-1}))));
app.post('/api/children', protect, asyncRoute(async (req,res) => {
  const {displayName,ageGroup}=req.body;
  if (!displayName || !ageGroup) return res.status(400).json({message:'Display name and age group are required.'});
  res.status(201).json(await Child.create({parent:req.user._id,displayName,ageGroup}));
}));
app.delete('/api/children/:id', protect, asyncRoute(async (req,res) => {
  const child=await Child.findOneAndDelete({_id:req.params.id,parent:req.user._id});
  if (!child) return res.status(404).json({message:'Profile not found.'});
  res.json({message:'Child profile deleted.'});
}));

// Get all artworks for the gallery
app.get('/api/artworks', asyncRoute(async (req, res) => {
  const filter = { isRemoved: false };

  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }

  const items = await Artwork.find(filter)
    .populate('parent', 'name')
    .populate('child', 'displayName ageGroup')
    .sort({ createdAt: -1 });

  res.json(items);
}));

// Upload artwork
app.post('/api/artworks', protect, imageUpload.single('image'), asyncRoute(async (req, res) => {
  const child = await Child.findOne({
    _id: req.body.child,
    parent: req.user._id
  });

  if (!child) {
    return res.status(400).json({ message: 'Choose one of your child profiles.' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'Please choose an artwork image.' });
  }

  // Upload image to Cloudinary
  const result = await cloudinary.uploader.upload(req.file.path, {
    folder: 'littlecanvas/artworks'
  });

  const item = await Artwork.create({
    parent: req.user._id,
    child: child._id,
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    ageGroup: child.ageGroup,
    image: result.secure_url,
    imagePublicId: result.public_id
  });

  // Delete temporary local image
  fs.unlink(req.file.path, () => {});

  res.status(201).json({
    message: 'Artwork uploaded successfully!',
    artwork: item
  });
}));


// Delete own artwork
app.delete('/api/artworks/:id', protect, asyncRoute(async (req, res) => {
  const artwork = await Artwork.findOne({
    _id: req.params.id,
    parent: req.user._id
  });

  if (!artwork) {
    return res.status(404).json({
      message: 'Artwork not found or you are not allowed to delete it.'
    });
  }

  // Delete image from Cloudinary
  if (artwork.imagePublicId) {
    await cloudinary.uploader.destroy(artwork.imagePublicId);
  }

  // Delete artwork from MongoDB
  await Artwork.deleteOne({ _id: artwork._id });

  res.json({
    message: 'Artwork deleted successfully.'
  });
}));

app.get('/api/artworks/mine', protect, asyncRoute(async (req,res) => res.json(await Artwork.find({parent:req.user._id}).populate('child','displayName').sort({createdAt:-1}))));
app.get('/api/artworks/:id', asyncRoute(async (req, res) => {
  const item = await Artwork.findById(req.params.id)
    .populate('parent', 'name')
    .populate('child', 'displayName ageGroup')
    .populate('comments.user', 'name');

  if (!item) {
    return res.status(404).json({ message: 'Artwork not found.' });
  }

  res.json(item);
}));
app.post('/api/artworks/:id/like', protect, asyncRoute(async (req, res) => {
  const item = await Artwork.findById(req.params.id);

  if (!item) {
    return res.status(404).json({ message: 'Artwork not found.' });
  }

  const idx = item.likes.findIndex(id => id.equals(req.user._id));

  if (idx >= 0) {
    item.likes.splice(idx, 1);
  } else {
    item.likes.push(req.user._id);
  }

  await item.save();

  res.json({ likes: item.likes.length, liked: idx < 0 });
}));
app.post('/api/artworks/:id/comments', protect, asyncRoute(async (req,res) => {
  const text=String(req.body.text||'').trim();
  if(!text || text.length>500) return res.status(400).json({message:'Comment must contain 1–500 characters.'});
  const item = await Artwork.findById(req.params.id);
  if(!item) return res.status(404).json({message:'Artwork not found.'});
  item.comments.push({user:req.user._id,text}); await item.save();
  await item.populate('comments.user','name'); res.status(201).json(item.comments.at(-1));
}));
app.post('/api/artworks/:id/report', protect, asyncRoute(async (req, res) => {

  const reason = String(req.body.reason || '').trim();

  if (!reason) {
    return res.status(400).json({
      message: 'Please provide a reason.'
    });
  }

  // Check whether the artwork exists
  const artwork = await Artwork.findById(req.params.id);

  if (!artwork) {
    return res.status(404).json({
      message: 'Artwork not found.'
    });
  }

  // Create the report
  await Report.create({
    reporter: req.user._id,
    targetType: 'artwork',
    target: artwork._id,
    reason
  });

  res.status(201).json({
    message: 'Report sent to moderators.'
  });

}));

app.get('/api/discussions', asyncRoute(async (_req,res) => res.json(await Discussion.find().populate('parent','name').populate('comments.user','name').sort({createdAt:-1}))));
app.post('/api/discussions', protect, asyncRoute(async (req,res) => {
  const {title,body,topic}=req.body;
  if(!title?.trim() || !body?.trim()) return res.status(400).json({message:'Title and message are required.'});
  res.status(201).json(await Discussion.create({parent:req.user._id,title:title.trim(),body:body.trim(),topic}));
}));
app.post('/api/discussions/:id/comments', protect, asyncRoute(async (req,res) => {
  const text=String(req.body.text||'').trim();
  if(!text || text.length>500) return res.status(400).json({message:'Comment must contain 1–500 characters.'});
  const post=await Discussion.findById(req.params.id);
  if(!post) return res.status(404).json({message:'Discussion not found.'});
  post.comments.push({user:req.user._id,text}); await post.save(); await post.populate('comments.user','name');
  res.status(201).json(post.comments.at(-1));
}));
app.post('/api/discussions/:id/report', protect, asyncRoute(async (req,res) => {
  if(!req.body.reason?.trim()) return res.status(400).json({message:'Please provide a reason.'});
  await Report.create({reporter:req.user._id,targetType:'discussion',target:req.params.id,reason:req.body.reason.trim()});
  res.status(201).json({message:'Report sent to moderators.'});
}));

app.get('/api/admin/stats', protect, adminOnly, asyncRoute(async (_req, res) => {
  const [users, children, artworks, discussions, reports] = await Promise.all([
    User.countDocuments({ role: 'parent' }),
    Child.countDocuments(),
    Artwork.countDocuments(),
    Discussion.countDocuments(),
    Report.countDocuments({ status: 'open' })
  ]);

  res.json({
    users,
    children,
    artworks,
    discussions,
    reports
  });
}));
app.get('/api/admin/artworks', protect, adminOnly, asyncRoute(async (_req,res) => res.json(await Artwork.find().populate('parent','name email').populate('child','displayName').sort({createdAt:-1}))));

app.get('/api/admin/reports', protect, adminOnly, asyncRoute(async (_req,res) => res.json(await Report.find().populate('reporter','name email').sort({createdAt:-1}))));

// Remove artwork reported by a user
app.patch('/api/admin/reports/:id/remove-artwork', protect, adminOnly, asyncRoute(async (req,res) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return res.status(404).json({ message: 'Report not found.' });
  }

  if (report.targetType !== 'artwork') {
    return res.status(400).json({ message: 'This report is not about artwork.' });
  }

  const artwork = await Artwork.findById(report.target);

  if (!artwork) {
    return res.status(404).json({ message: 'Artwork not found.' });
  }

  artwork.isRemoved = true;
  await artwork.save();

  report.status = 'reviewed';
  await report.save();

  res.json({ message: 'Artwork removed successfully.' });
}));

app.patch('/api/admin/reports/:id', protect, adminOnly, asyncRoute(async (req,res) => {
  if(!['reviewed','dismissed'].includes(req.body.status)) return res.status(400).json({message:'Invalid report status.'});
  const report=await Report.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true});
  if(!report) return res.status(404).json({message:'Report not found.'});
  res.json(report);
}));

app.use((err,_req,res,_next) => {
  console.error(err);
  if(err instanceof multer.MulterError) return res.status(400).json({message:err.message});
  res.status(500).json({message:err.message || 'Server error.'});
});
const port=process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/children_art_portal')
  .then(async () => {
    await createAdminAccount();

    app.listen(port, () => {
      console.log(`API running on http://localhost:${port}`);
    });
  })
  .catch(err => {
    console.error('Server startup failed:', err.message);
    process.exit(1);
  });