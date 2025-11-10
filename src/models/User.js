import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

export default mongoose.model('User', userSchema);
