// Institution Data - Departments, Classes, and Subjects

export const departments = [
  { id: 1, name: "CSE", label: "Computer Science" },
  { id: 2, name: "IT", label: "Information Technology" },
  { id: 3, name: "ECE", label: "Electronics" },
  { id: 4, name: "MECH", label: "Mechanical" },
  { id: 5, name: "CIVIL", label: "Civil" }
];

export const classes = {
  CSE: [
    { id: 1, name: "CSE-A", section: "A" },
    { id: 2, name: "CSE-B", section: "B" },
    { id: 3, name: "CSE-C", section: "C" }
  ],
  IT: [
    { id: 4, name: "IT-A", section: "A" },
    { id: 5, name: "IT-B", section: "B" }
  ],
  ECE: [
    { id: 6, name: "ECE-A", section: "A" },
    { id: 7, name: "ECE-B", section: "B" }
  ],
  MECH: [
    { id: 8, name: "MECH-A", section: "A" }
  ],
  CIVIL: [
    { id: 9, name: "CIVIL-A", section: "A" }
  ]
};

export const subjects = {
  CSE: [
    { id: 1, name: "Mathematics", code: "MATH-101", type: "Theory" },
    { id: 2, name: "Data Structures", code: "DS-201", type: "Theory" },
    { id: 3, name: "Operating Systems", code: "OS-301", type: "Theory" },
    { id: 4, name: "DBMS", code: "DB-302", type: "Theory" },
    { id: 5, name: "Computer Networks", code: "CN-303", type: "Theory" },
    { id: 6, name: "Web Development", code: "WD-304", type: "Lab" },
    { id: 7, name: "Data Structures Lab", code: "DSL-201", type: "Lab" },
    { id: 8, name: "Database Lab", code: "DBL-302", type: "Lab" }
  ],
  IT: [
    { id: 9, name: "Mathematics", code: "MATH-101", type: "Theory" },
    { id: 10, name: "Software Engineering", code: "SE-201", type: "Theory" },
    { id: 11, name: "Database Systems", code: "DB-202", type: "Theory" },
    { id: 12, name: "Java Programming", code: "JAV-203", type: "Lab" },
    { id: 13, name: "Database Lab", code: "DBL-202", type: "Lab" }
  ],
  ECE: [
    { id: 14, name: "Mathematics", code: "MATH-101", type: "Theory" },
    { id: 15, name: "Digital Electronics", code: "DE-201", type: "Theory" },
    { id: 16, name: "Microprocessors", code: "MP-202", type: "Theory" },
    { id: 17, name: "Electronics Lab", code: "EL-201", type: "Lab" }
  ],
  MECH: [
    { id: 18, name: "Mathematics", code: "MATH-101", type: "Theory" },
    { id: 19, name: "Thermodynamics", code: "TM-201", type: "Theory" },
    { id: 20, name: "CAD", code: "CAD-202", type: "Lab" }
  ],
  CIVIL: [
    { id: 21, name: "Mathematics", code: "MATH-101", type: "Theory" },
    { id: 22, name: "Structural Analysis", code: "SA-201", type: "Theory" },
    { id: 23, name: "CAD", code: "CAD-202", type: "Lab" }
  ]
};

// Sample students data structure
export const studentsByClass = {
  "CSE-A": [
    { id: 1, name: "Aarav Sharma", rollNo: "2117240020001", email: "aarav.sharma@college.edu" },
    { id: 2, name: "Aditya Kumar", rollNo: "2117240020002", email: "aditya.kumar@college.edu" },
    { id: 3, name: "Amrita Patel", rollNo: "2117240020003", email: "amrita.patel@college.edu" },
    { id: 4, name: "Arjun Singh", rollNo: "2117240020004", email: "arjun.singh@college.edu" },
    { id: 5, name: "Ashok Verma", rollNo: "2117240020005", email: "ashok.verma@college.edu" }
  ],
  "CSE-B": [
    { id: 6, name: "Bhavesh Desai", rollNo: "2117240021001", email: "bhavesh.desai@college.edu" },
    { id: 7, name: "Bindu Sharma", rollNo: "2117240021002", email: "bindu.sharma@college.edu" },
    { id: 8, name: "Byomkesh Das", rollNo: "2117240021003", email: "byomkesh.das@college.edu" }
  ],
  "CSE-C": [
    { id: 9, name: "Chandrika Gupta", rollNo: "2117240022001", email: "chandrika.gupta@college.edu" },
    { id: 10, name: "Chirag Nair", rollNo: "2117240022002", email: "chirag.nair@college.edu" }
  ],
  "IT-A": [
    { id: 11, name: "Deepak Rao", rollNo: "2117240030001", email: "deepak.rao@college.edu" },
    { id: 12, name: "Divya Singh", rollNo: "2117240030002", email: "divya.singh@college.edu" }
  ],
  "IT-B": [
    { id: 13, name: "Esha Patel", rollNo: "2117240031001", email: "esha.patel@college.edu" }
  ],
  "ECE-A": [
    { id: 14, name: "Farhan Khan", rollNo: "2117240040001", email: "farhan.khan@college.edu" },
    { id: 15, name: "Falguni Sharma", rollNo: "2117240040002", email: "falguni.sharma@college.edu" }
  ],
  "ECE-B": [
    { id: 16, name: "Gagan Verma", rollNo: "2117240041001", email: "gagan.verma@college.edu" }
  ],
  "MECH-A": [
    { id: 17, name: "Hari Kumar", rollNo: "2117240050001", email: "hari.kumar@college.edu" }
  ],
  "CIVIL-A": [
    { id: 18, name: "Indu Patel", rollNo: "2117240060001", email: "indu.patel@college.edu" }
  ]
};

// Helper functions
export const getClassesByDepartment = (deptName) => {
  return classes[deptName] || [];
};

export const getSubjectsByDepartment = (deptName) => {
  return subjects[deptName] || [];
};

export const getStudentsByClass = (className) => {
  return studentsByClass[className] || [];
};

export const getDepartmentLabel = (deptName) => {
  const dept = departments.find(d => d.name === deptName);
  return dept ? dept.label : deptName;
};
