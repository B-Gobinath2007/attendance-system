# AttendX — Student Attendance & OD Management System
### Full-Stack MERN Application

---

## 🚀 Features

- **Dashboard** — Live stats, weekly trend charts, department distribution
- **Student Management** — Add / Edit / Delete students with department, class, section
- **Mark Attendance** — Mark Present / Absent / OD per student per day; editable if already marked
- **OD Records** — Browse all On-Duty entries with reason breakdown (Workshop, Symposium, Sports, Placement, etc.)
- **Reports** — Student-wise attendance % with progress bars; daily session log; date-range & class filters

---

## 📁 Project Structure

```
attendance-system/
├── backend/
│   ├── models/
│   │   ├── Student.js
│   │   └── Attendance.js
│   ├── routes/
│   │   ├── students.js
│   │   ├── attendance.js
│   │   ├── od.js
│   │   └── reports.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/   (Sidebar, Layout)
│   │   │   └── Dashboard/(StatCard)
│   │   ├── context/      (AppContext)
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Students.js
│   │   │   ├── MarkAttendance.js
│   │   │   ├── ODRecords.js
│   │   │   └── Reports.js
│   │   ├── utils/        (api.js)
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js >= 16
- MongoDB (local or MongoDB Atlas)

---

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and set your MONGODB_URI

# Start development server
npm run dev

# Or start production server
npm start
```

Backend runs at: `http://localhost:5000`

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs at: `http://localhost:3000`
Proxies API calls to `http://localhost:5000`

---

### 3. MongoDB Atlas (Cloud)

If using MongoDB Atlas:
1. Create a free cluster at https://cloud.mongodb.com
2. Get connection string
3. Set in `.env`: `MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/attendance_system`

---

## 🔌 API Endpoints

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | List all students (filter: `?department=CSE&class=II&section=A`) |
| POST | `/api/students` | Create student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Soft delete student |
| GET | `/api/students/stats/overview` | Total count + by-department |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance` | All records (filter by date, dept, class, section) |
| POST | `/api/attendance` | Mark / update attendance |
| GET | `/api/attendance/check` | Check if attendance marked for class+date |
| GET | `/api/attendance/today` | Today's present/absent/OD summary |

### OD Records
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/od` | All OD records (filter by date range, dept) |
| GET | `/api/od/stats` | OD count by reason + by department |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports` | Student-wise + daily attendance report |
| GET | `/api/reports/dashboard` | Dashboard stats + 7-day trend |

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Recharts, React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Styling | Custom CSS with CSS variables (dark theme) |

---

## 📦 Seed Data (Optional)

You can quickly populate the DB by POST-ing to `/api/students` a few times, then marking attendance via the UI.

---

## 🌐 Deployment

### Backend (e.g., Render / Railway)
1. Set `MONGODB_URI` environment variable
2. Set `PORT` (or use platform default)
3. Deploy `backend/` folder; start command: `node server.js`

### Frontend (e.g., Vercel / Netlify)
1. Set `REACT_APP_API_URL=https://your-backend-url/api`
2. Build: `npm run build`
3. Deploy the `build/` folder

---

## 📄 License
MIT — free to use and modify.
