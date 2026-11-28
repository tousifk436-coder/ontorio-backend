import mongoose from 'mongoose';

const transcriptSchema = new mongoose.Schema({
  surname: {
    type: String,
    required: true
  },
  givenName: {
    type: String,
    required: true
  },
  oenMin: {
    type: String,
    required: true
  },
  studentNumber: {
    type: String,
    required: true
  },
  dateOfIssue: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    required: true,
    enum: ['M', 'F']
  },
  dob: {
    year: String,
    month: String,
    day: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Transcript', transcriptSchema);
