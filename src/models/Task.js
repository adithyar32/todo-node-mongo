import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  dueDate: { type: Date },
  status: { type: String, enum: ['pending', 'completed'], default: 'pending', index: true },
  category: { type: String, default: 'General', index: true },
}, {
  timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
});

TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ userId: 1, status: 1, category: 1 });
TaskSchema.index({ userId: 1, title: 'text', description: 'text' }); // For search

export default mongoose.model('Task', TaskSchema);
