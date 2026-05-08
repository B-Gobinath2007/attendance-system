const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'OD'],
    required: true
  },
  odReason: {
    type: String,
    enum: ['Workshop', 'Symposium', 'Sports Event', 'Placement Training', 'Hackathon', 'Conference', 'Industrial Visit', 'Other'],
    default: null
  },
  odDetails: {
    type: String,
    trim: true
  }
});

const attendanceSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  department: {
    type: String,
    required: true,
    enum: ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AIDS', 'AIML', 'CSD', 'Other']
  },
  class: {
    type: String,
    required: true,
    enum: ['I', 'II', 'III', 'IV']
  },
  section: {
    type: String,
    required: true,
    enum: ['A', 'B', 'C', 'D', 'E']
  },
  records: [attendanceRecordSchema],
  markedBy: {
    type: String,
    default: 'Teacher'
  }
}, { timestamps: true });

// Compound index to prevent duplicate attendance for same class/date
attendanceSchema.index({ date: 1, department: 1, class: 1, section: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
