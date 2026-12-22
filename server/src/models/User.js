import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'instructor', 'learner'], default: 'learner', required: true },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' }
}, { timestamps: true, versionKey: false });
userSchema.index({ email: 1 }, { unique: true });
export default mongoose.model('User', userSchema);
