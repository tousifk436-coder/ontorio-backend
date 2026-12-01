import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  subjectName: { type: String, required: true },
  subjectCode: { type: String, required: true },
  level: { type: String, default: '12' }
}, { _id: false });

const ontarioTranscriptSchema = new mongoose.Schema({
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
  dateOfEntry: {
    year: String,
    month: String,
    day: String
  },
  dateOfIssue: {
    type: String,
    required: true
  },
  courses: [courseSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('OntarioTranscript', ontarioTranscriptSchema);
