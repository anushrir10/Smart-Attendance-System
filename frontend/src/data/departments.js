// Multi-department system configuration
export const departments = [
  {
    name: 'CSE',
    fullName: 'Computer Science and Engineering',
    sections: ['A', 'B', 'C']
  },
  {
    name: 'IT',
    fullName: 'Information Technology',
    sections: ['A', 'B']
  },
  {
    name: 'ECE',
    fullName: 'Electronics and Communication Engineering',
    sections: ['A', 'B']
  },
  {
    name: 'MECH',
    fullName: 'Mechanical Engineering',
    sections: ['A', 'B']
  },
  {
    name: 'CIVIL',
    fullName: 'Civil Engineering',
    sections: ['A', 'B']
  }
];

// Subjects for each department
export const departmentSubjects = {
  CSE: [
    'Database Management Systems',
    'Operating Systems',
    'Theory of Computation',
    'Software Development Practices',
    'Machine Learning Techniques',
    'Design and Analysis of Algorithms',
    'Web Technologies',
    'Pattern Recognition'
  ],
  IT: [
    'Web Development',
    'Mobile Computing',
    'Cloud Computing',
    'Cyber Security',
    'Data Analytics',
    'IoT Systems',
    'Blockchain Technology'
  ],
  ECE: [
    'Digital Electronics',
    'Microprocessors',
    'Communication Systems',
    'Control Systems',
    'VLSI Design',
    'Embedded Systems',
    'Signal Processing'
  ],
  MECH: [
    'Thermodynamics',
    'Fluid Mechanics',
    'Heat Transfer',
    'Machine Design',
    'Manufacturing Processes',
    'Dynamics of Machines',
    'CAD/CAM'
  ],
  CIVIL: [
    'Structural Analysis',
    'Geotechnical Engineering',
    'Transportation Engineering',
    'Environmental Engineering',
    'Construction Management',
    'Hydraulics and Hydrology',
    'Surveying'
  ]
};

export default departments;
