const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// GET attendance records with filters
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.class) filter.class = req.query.class;
    if (req.query.section) filter.section = req.query.section;
    if (req.query.date) {
      const d = new Date(req.query.date);
      filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) };
    }
    if (req.query.startDate && req.query.endDate) {
      filter.date = {
        $gte: new Date(new Date(req.query.startDate).setHours(0,0,0,0)),
        $lte: new Date(new Date(req.query.endDate).setHours(23,59,59,999))
      };
    }

    const records = await Attendance.find(filter)
      .populate('records.student', 'name registerNumber department class section')
      .sort({ date: -1 });

    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET today's attendance summary
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    const start = new Date(today.setHours(0,0,0,0));
    const end = new Date(today.setHours(23,59,59,999));

    const records = await Attendance.find({ date: { $gte: start, $lte: end } })
      .populate('records.student', 'name registerNumber department class section');

    let present = 0, absent = 0, od = 0;
    records.forEach(r => {
      r.records.forEach(rec => {
        if (rec.status === 'Present') present++;
        else if (rec.status === 'Absent') absent++;
        else if (rec.status === 'OD') od++;
      });
    });

    res.json({ success: true, data: { present, absent, od, total: present + absent + od, records } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST mark attendance
router.post('/', async (req, res) => {
  try {
    const { date, department, class: cls, section, records } = req.body;

    const attendanceDate = new Date(date);
    attendanceDate.setHours(12, 0, 0, 0);

    // Check if attendance already marked
    const existing = await Attendance.findOne({
      date: { $gte: new Date(new Date(date).setHours(0,0,0,0)), $lte: new Date(new Date(date).setHours(23,59,59,999)) },
      department, class: cls, section
    });

    if (existing) {
      // Update existing
      existing.records = records;
      await existing.save();
      const updated = await Attendance.findById(existing._id).populate('records.student', 'name registerNumber');
      return res.json({ success: true, message: 'Attendance updated', data: updated });
    }

    const attendance = await Attendance.create({
      date: attendanceDate, department, class: cls, section, records
    });

    const populated = await Attendance.findById(attendance._id).populate('records.student', 'name registerNumber');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET check if attendance already marked
router.get('/check', async (req, res) => {
  try {
    const { date, department, class: cls, section } = req.query;
    const existing = await Attendance.findOne({
      date: { $gte: new Date(new Date(date).setHours(0,0,0,0)), $lte: new Date(new Date(date).setHours(23,59,59,999)) },
      department, class: cls, section
    }).populate('records.student', 'name registerNumber');

    res.json({ success: true, exists: !!existing, data: existing });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
