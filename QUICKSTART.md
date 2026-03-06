# Quick Start Guide - Smart Attendance System

## 📋 Pre-requisites
- Node.js installed (v14+)
- npm installed
- Two terminal windows open

## 🚀 Quick Setup (3 minutes)

### Step 1: Start Backend Server
```bash
# Terminal 1 - Navigate to backend folder
cd backend

# Install dependencies (first time only)
npm install

# Start server
node server.js
```

**Expected Output:**
```
╔═══════════════════════════════════════════════╗
║     Smart Attendance System Backend           ║
║          Server Running on Port 5000          ║
╚═══════════════════════════════════════════════╝
```

### Step 2: Start Frontend Server
```bash
# Terminal 2 - Navigate to frontend folder
cd frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

**Expected Output:**
```
  VITE v3.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3001
  ➜  Press h for help
```

### Step 3: Open Application
- Open browser and go to: **http://localhost:3001**
- System is ready to use! ✅

## 🎯 First Time Usage

1. **Select Department**: CSE / IT / ECE / MECH / CIVIL
2. **Select Class**: CSE-A / CSE-B / CSE-C (etc.)
3. **Select Subject**: Choose from available subjects
4. **Select Date**: Pick a date for attendance
5. **Mark Students**: Click on student cards to mark Present/Absent/OD
6. **Save**: Click "Save Attendance" button
7. **View Analytics**: Navigate to Dashboard or Student Analysis

## 📱 Main Sections

### Navbar (Top)
- **Department Dropdown**: Select department
- **Class Selector**: Select specific class
- **Subject Dropdown**: Pick subject to track
- **Date Picker**: Choose attendance date
- **Settings Icon**: Logout option

### Sidebar (Left)
- **📝 Mark Attendance**: Record attendance
- **👁 View Attendance**: See recorded sessions
- **📊 Analytics Dashboard**: Class-wide statistics
- **👤 Student Analysis**: Individual student details

## 📊 Features Overview

### Mark Attendance
- Displays all students in selected class
- Quick status buttons for each student
- Real-time count of Present/Absent/OD
- Success/error messages after submission

### View Attendance
- Shows all recorded attendance sessions
- Organized by department, class, date
- Displays statistics for each session

### Analytics Dashboard
- Class attendance percentage
- Top performing students (⭐)
- At-risk students (⚠️)
- Subject-wise comparison
- Visual charts (Bar & Pie)

### Student Analysis
- Select individual student from dropdown
- Overall attendance percentage
- Risk level badge (Green/Orange/Red)
- Subject-wise breakdown table
- Attendance trend graph

## 🔧 Troubleshooting

### Port Already in Use
If port 5000 or 3001 is in use:

**Backend (5000):**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :5000   # Windows
```

**Frontend (3001):**
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :3001   # Windows
```

### CORS Errors
- Ensure backend is running on `http://localhost:5000`
- Check that frontend is trying to connect to correct URL
- Restart both servers

### Data Not Saving
1. Check browser console for errors (F12)
2. Verify backend is running
3. Check network tab to see API responses
4. Try refreshing page

## 📝 Sample Workflow

```
1. Open http://localhost:3001
2. Select CSE department
3. Select CSE-A class
4. Select DBMS subject
5. Select today's date
6. Click on students to mark attendance
7. Click "Save Attendance"
8. Go to "Analytics Dashboard" to see statistics
9. Go to "Student Analysis" to see individual details
```

## ✅ Verification Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3001
- [ ] Browser can access http://localhost:3001
- [ ] Department dropdown shows options
- [ ] Class list updates with department change
- [ ] Students load when class selected
- [ ] Attendance can be marked and saved
- [ ] Dashboard shows statistics
- [ ] Student analytics displays correctly

## 🎨 UI Navigation

```
┌─────────────────────────────────────────────────┐
│     Navbar (Dept | Class | Subject | Date)      │
├──────────────┬──────────────────────────────────┤
│              │                                  │
│   Sidebar    │          Main Content            │
│  (4 Menu     │      (Changes based on           │
│   Items)     │       selected menu)             │
│              │                                  │
└──────────────┴──────────────────────────────────┘
```

## 🎯 Common Tasks

### Mark Attendance for a Class
1. Navbar → Select Dept → Class → Subject → Date
2. Click "Mark Attendance" in sidebar
3. Mark each student (Present/Absent/OD)
4. Click "Save Attendance"

### View Class Analytics
1. Sidebar → "Analytics Dashboard"
2. See attendance percentages and charts
3. View top students and at-risk list

### Check Individual Student
1. Sidebar → "Student Analysis"
2. Select student from dropdown
3. View all statistics and trends

## 📞 Support

- Check README.md for detailed documentation
- Review logs in browser console (F12)
- Check backend server output for errors
- Verify all dependencies installed: `npm list`

---

**Ready to go!** Start marking attendance and tracking analytics. 🎉
