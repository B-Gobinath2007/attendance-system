const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// GET attendance report with filters
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate, department, class: cls, section } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (cls) filter.class = cls;
    if (section) filter.section = section;
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(new Date(startDate).setHours(0,0,0,0)),
        $lte: new Date(new Date(endDate).setHours(23,59,59,999))
      };
    }

    const records = await Attendance.find(filter)
      .populate('records.student', 'name registerNumber department class section')
      .sort({ date: -1 });

    // Aggregate by student
    const studentMap = {};
    records.forEach(att => {
      att.records.forEach(rec => {
        if (!rec.student) return;
        const sid = rec.student._id.toString();
        if (!studentMap[sid]) {
          studentMap[sid] = {
            student: rec.student,
            present: 0, absent: 0, od: 0, total: 0,
            percentage: 0
          };
        }
        studentMap[sid].total++;
        if (rec.status === 'Present') studentMap[sid].present++;
        else if (rec.status === 'Absent') studentMap[sid].absent++;
        else if (rec.status === 'OD') studentMap[sid].od++;
      });
    });

    // Calculate percentages
    Object.values(studentMap).forEach(s => {
      s.percentage = s.total > 0 ? Math.round(((s.present + s.od) / s.total) * 100) : 0;
    });

    const summary = {
      totalDays: records.length,
      totalPresent: 0, totalAbsent: 0, totalOD: 0
    };
    records.forEach(r => {
      r.records.forEach(rec => {
        if (rec.status === 'Present') summary.totalPresent++;
        else if (rec.status === 'Absent') summary.totalAbsent++;
        else if (rec.status === 'OD') summary.totalOD++;
      });
    });

    res.json({
      success: true,
      data: {
        summary,
        studentWise: Object.values(studentMap).sort((a, b) => a.student.name.localeCompare(b.student.name)),
        dailyRecords: records
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments({ isActive: true });

    const today = new Date();
    const todayStart = new Date(today.setHours(0,0,0,0));
    const todayEnd = new Date(today.setHours(23,59,59,999));

    const todayRecords = await Attendance.find({ date: { $gte: todayStart, $lte: todayEnd } });
    let todayPresent = 0, todayAbsent = 0, todayOD = 0;
    todayRecords.forEach(r => {
      r.records.forEach(rec => {
        if (rec.status === 'Present') todayPresent++;
        else if (rec.status === 'Absent') todayAbsent++;
        else if (rec.status === 'OD') todayOD++;
      });
    });

    // Last 7 days trend
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weekRecords = await Attendance.find({ date: { $gte: sevenDaysAgo } }).sort({ date: 1 });

    const trend = {};
    weekRecords.forEach(r => {
      const d = new Date(r.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      if (!trend[d]) trend[d] = { present: 0, absent: 0, od: 0, date: d };
      r.records.forEach(rec => {
        if (rec.status === 'Present') trend[d].present++;
        else if (rec.status === 'Absent') trend[d].absent++;
        else if (rec.status === 'OD') trend[d].od++;
      });
    });

    res.json({
      success: true,
      data: {
        totalStudents,
        today: { present: todayPresent, absent: todayAbsent, od: todayOD, total: todayPresent + todayAbsent + todayOD },
        trend: Object.values(trend)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
