const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

// GET all OD records
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.startDate && req.query.endDate) {
      filter.date = {
        $gte: new Date(new Date(req.query.startDate).setHours(0,0,0,0)),
        $lte: new Date(new Date(req.query.endDate).setHours(23,59,59,999))
      };
    }
    if (req.query.department) filter.department = req.query.department;

    const records = await Attendance.find(filter)
      .populate('records.student', 'name registerNumber department class section')
      .sort({ date: -1 });

    // Extract only OD records
    const odRecords = [];
    records.forEach(att => {
      att.records.forEach(rec => {
        if (rec.status === 'OD') {
          odRecords.push({
            _id: rec._id,
            date: att.date,
            department: att.department,
            class: att.class,
            section: att.section,
            student: rec.student,
            odReason: rec.odReason,
            odDetails: rec.odDetails
          });
        }
      });
    });

    res.json({ success: true, count: odRecords.length, data: odRecords });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET OD statistics
router.get('/stats', async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate('records.student', 'name registerNumber department');

    const reasonCount = {};
    const deptCount = {};
    let totalOD = 0;

    records.forEach(att => {
      att.records.forEach(rec => {
        if (rec.status === 'OD') {
          totalOD++;
          reasonCount[rec.odReason] = (reasonCount[rec.odReason] || 0) + 1;
          const dept = rec.student?.department || 'Unknown';
          deptCount[dept] = (deptCount[dept] || 0) + 1;
        }
      });
    });

    res.json({ success: true, data: { totalOD, byReason: reasonCount, byDepartment: deptCount } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
