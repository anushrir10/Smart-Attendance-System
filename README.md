# Smart Attendance System - Dashboard Version

A modern, comprehensive attendance management system built with React (Vite) frontend and Node.js/Express backend with a professional dashboard layout.

## 🎯 Features

### 1. **Department & Class Selection**
- Select from 5 departments: CSE, IT, ECE, MECH, CIVIL
- Dynamically loaded classes based on department selection
- Auto-loaded student list for selected class

### 2. **Subject Management**
- Department-specific subject selection
- Support for theory and lab subjects
- Subject-wise attendance tracking

### 3. **Mark Attendance**
- Clean, card-based UI for marking attendance
- Quick status options: Present, Absent, OD (On Duty)
- Real-time attendance statistics
- Date-based attendance recording

### 4. **Analytics Dashboard**
- Class-wide attendance overview
- Subject-wise attendance comparison
- Top performing and at-risk students
- Visual charts (Bar, Pie, Line, Doughnut)

### 5. **Student Analytics**
- Individual student attendance tracking
- Subject-wise attendance breakdown
- Attendance trend analysis
- Risk level indicators (Safe, At Risk, Critical)

### 6. **User Interface**
- Responsive navbar with all controls
- Collapsible sidebar navigation
- Glass-morphism design elements
- Modern color gradient theme
- Mobile-optimized layout

### 7. **Data Management**
- Persistent attendance records
- View historical attendance data
- Export-ready data structure

## 📁 Project Structure

```
Smart-Attendance-System/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Navbar.css
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Sidebar.css
│   │   │   ├── Attendance.jsx
│   │   │   ├── Attendance.css
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Dashboard.css
│   │   │   ├── StudentAnalytics.jsx
│   │   │   ├── StudentAnalytics.css
│   │   │   ├── AttendanceChart.jsx
│   │   │   └── AttendanceChart.css
│   │   ├── data/
│   │   │   ├── institutionData.js
│   │   │   └── classData.js (legacy)
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
│
└── backend/
    ├── server.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the Repository**
   ```bash
   cd Smart-Attendance-System
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

## 🏃 Running the Application

### Start Backend Server
```bash
cd backend
node server.js
```
Server runs on `http://localhost:5000`

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:3001` (or `http://localhost:5173`)

## 📊 Data Structure

### Attendance Record Format
```javascript
{
  id: 1234567890,
  department: "CSE",
  class: "CSE-A",
  subject: "DBMS",
  date: "2026-03-06",
  students: [
    {
      id: 1,
      name: "Aarav Sharma",
      rollNo: "2117240020001",
      status: "Present" | "Absent" | "OD"
    }
  ],
  timestamp: "2026-03-06T10:30:00Z"
}
```

## 🎨 UI Components

### Navbar
- Department dropdown
- Class selector
- Subject selector  
- Date picker
- Settings menu (Logout)

### Sidebar
- Mark Attendance
- View Attendance
- Analytics Dashboard
- Student Analysis

### Attendance Page
- Class information badge
- Student statistics cards
- Student cards with attendance selection
- Bulk submission

### Dashboard Page
- Key metrics cards
- Subject-wise bar chart
- Overall attendance doughnut chart
- Top students ranking
- At-risk students list

### Student Analytics Page
- Student selector dropdown
- Overall statistics
- Subject performance chart
- Attendance trend line chart
- Present vs Absent pie chart
- Subject coverage doughnut chart
- Detailed subject breakdown table

## 🔌 API Endpoints

### Save Attendance
```
POST /attendance
Body: {
  department: string,
  class: string,
  subject: string,
  date: string,
  students: Array
}
```

### Get All Records
```
GET /attendance
```

### Get Records by Class
```
GET /attendance/:class
```

### Get Class Statistics
```
GET /stats/:class
```

### Get Subject Statistics
```
GET /stats/subject/:class
```

### Get Student Analytics
```
GET /student-analytics/:class/:studentId
```

### Health Check
```
GET /health
```

## 🎓 Institution Data

### Departments
- CSE (Computer Science)
- IT (Information Technology)
- ECE (Electronics)
- MECH (Mechanical)
- CIVIL (Civil Engineering)

### Classes per Department
- CSE: CSE-A, CSE-B, CSE-C
- IT: IT-A, IT-B
- ECE: ECE-A, ECE-B
- MECH: MECH-A
- CIVIL: CIVIL-A

### Sample Subjects (CSE)
- Theory: Mathematics, Data Structures, Operating Systems, DBMS, Computer Networks, Web Development
- Lab: Data Structures Lab, Database Lab

## 🎨 Design Features

- **Color Palette**: Gradients from #667eea (blue) to #764ba2 (purple)
- **Typography**: Segoe UI for modern, clean appearance
- **Spacing**: Consistent 1.5rem grid-based layout
- **Shadows**: Subtle shadows for depth (0 2-4px blur)
- **Transitions**: Smooth 0.3s ease animations
- **Responsive**: Mobile-first design with breakpoints at 768px and 480px

## 📱 Responsive Breakpoints

- **Desktop**: Full sidebar + main content
- **Tablet (768px)**: Collapsible sidebar
- **Mobile (480px)**: Stack layout with icon-based navigation

## 🔐 Error Handling

- Safe array/object access with optional chaining (?.)
- Default values for missing data
- User-friendly error messages
- Loading states during data submission
- Validation checks before submission

## 💡 Usage Tips

1. **Mark Attendance**: Select Department → Select Class → Choose subject → Pick date → Mark students → Save
2. **View Records**: Navigate to "View Attendance" to see all recorded sessions
3. **Analytics**: Use "Analytics Dashboard" for class-wide insights
4. **Student Analysis**: Select individual student to see detailed performance metrics

## 🛠️ Technology Stack

### Frontend
- React 18+
- Vite (Build tool)
- CSS3 (Custom styling)
- Canvas API (Charts)

### Backend
- Node.js
- Express.js
- CORS enabled
- JSON data handling

## 📈 Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] User authentication system
- [ ] File export (PDF/Excel)
- [ ] Attendance notifications
- [ ] Predictive analytics
- [ ] Mobile app version
- [ ] Calendar view
- [ ] Filters and search

## 👨‍💻 Development Notes

- All components are functional React components
- State management using React hooks (useState, useEffect)
- CSS Modules can be added for component-scoped styling
- Backend is stateless and can be easily integrated with a database
- Chart rendering uses native Canvas API without external libraries

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Support

For issues or suggestions, please create an issue or contact the development team.

---

**Version**: 1.0  
**Last Updated**: March 6, 2026  
**Status**: Production Ready
