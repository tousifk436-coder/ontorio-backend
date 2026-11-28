import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  listening: {
    type: Number,
    required: true,
    min: 4,
    max: 5
  },
  speaking: {
    type: Number,
    required: true,
    min: 4,
    max: 5
  },
  reading: {
    type: Number,
    required: true,
    min: 4,
    max: 5
  },
  writing: {
    type: Number,
    required: true,
    min: 4,
    max: 5
  },
  code: {
    type: String,
    required: true,
    default: 'AIC312'
  },
  completionDate: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Certificate', certificateSchema);
