// Timetable for each department and section
export const timetable = {
  CSE: {
    A: {
      Monday: [
        { time: '09:00-10:00', subject: 'Database Management Systems' },
        { time: '10:00-11:00', subject: 'Operating Systems' },
        { time: '11:00-12:00', subject: 'Theory of Computation' },
        { time: '12:00-13:00', subject: 'LUNCH' },
        { time: '13:00-14:00', subject: 'Software Development Practices' },
        { time: '14:00-15:00', subject: 'Machine Learning Techniques' }
      ],
      Tuesday: [
        { time: '09:00-10:00', subject: 'Design and Analysis of Algorithms' },
        { time: '10:00-11:00', subject: 'Database Management Systems' },
        { time: '11:00-12:00', subject: 'Pattern Recognition' },
        { time: '12:00-13:00', subject: 'LUNCH' },
        { time: '13:00-14:00', subject: 'Operating Systems' },
        { time: '14:00-15:00', subject: 'Web Technologies' }
      ],
      Wednesday: [
        { time: '09:00-10:00', subject: 'Machine Learning Techniques' },
        { time: '10:00-11:00', subject: 'Software Development Practices' },
        { time: '11:00-12:00', subject: 'Database Management Systems' },
        { time: '12:00-13:00', subject: 'LUNCH' },
        { time: '13:00-14:00', subject: 'Theory of Computation' },
        { time: '14:00-15:00', subject: 'Design and Analysis of Algorithms' }
      ],
      Thursday: [
        { time: '09:00-10:00', subject: 'Operating Systems' },
        { time: '10:00-11:00', subject: 'Pattern Recognition' },
        { time: '11:00-12:00', subject: 'Software Development Practices' },
        { time: '12:00-13:00', subject: 'LUNCH' },
        { time: '13:00-14:00', subject: 'Web Technologies' },
        { time: '14:00-15:00', subject: 'Machine Learning Techniques' }
      ],
      Friday: [
        { time: '09:00-10:00', subject: 'Design and Analysis of Algorithms' },
        { time: '10:00-11:00', subject: 'Theory of Computation' },
        { time: '11:00-12:00', subject: 'Operating Systems' },
        { time: '12:00-13:00', subject: 'LUNCH' },
        { time: '13:00-14:00', subject: 'Database Management Systems' },
        { time: '14:00-15:00', subject: 'Software Development Practices' }
      ]
    },
    B: {
      Monday: [
        { time: '09:00-10:00', subject: 'Operating Systems' },
        { time: '10:00-11:00', subject: 'Database Management Systems' },
        { time: '11:00-12:00', subject: 'Software Development Practices' }
      ],
      Tuesday: [
        { time: '09:00-10:00', subject: 'Machine Learning Techniques' },
        { time: '10:00-11:00', subject: 'Theory of Computation' },
        { time: '11:00-12:00', subject: 'Design and Analysis of Algorithms' }
      ],
      Wednesday: [
        { time: '09:00-10:00', subject: 'Web Technologies' },
        { time: '10:00-11:00', subject: 'Pattern Recognition' },
        { time: '11:00-12:00', subject: 'Operating Systems' }
      ],
      Thursday: [
        { time: '09:00-10:00', subject: 'Database Management Systems' },
        { time: '10:00-11:00', subject: 'Machine Learning Techniques' },
        { time: '11:00-12:00', subject: 'Software Development Practices' }
      ],
      Friday: [
        { time: '09:00-10:00', subject: 'Theory of Computation' },
        { time: '10:00-11:00', subject: 'Design and Analysis of Algorithms' },
        { time: '11:00-12:00', subject: 'Database Management Systems' }
      ]
    }
  },
  IT: {
    A: {
      Monday: [
        { time: '09:00-10:00', subject: 'Web Development' },
        { time: '10:00-11:00', subject: 'Mobile Computing' },
        { time: '11:00-12:00', subject: 'Cloud Computing' }
      ],
      Tuesday: [
        { time: '09:00-10:00', subject: 'Cyber Security' },
        { time: '10:00-11:00', subject: 'Data Analytics' },
        { time: '11:00-12:00', subject: 'Web Development' }
      ],
      Wednesday: [
        { time: '09:00-10:00', subject: 'Cloud Computing' },
        { time: '10:00-11:00', subject: 'Cyber Security' },
        { time: '11:00-12:00', subject: 'Mobile Computing' }
      ],
      Thursday: [
        { time: '09:00-10:00', subject: 'Data Analytics' },
        { time: '10:00-11:00', subject: 'Web Development' },
        { time: '11:00-12:00', subject: 'Cloud Computing' }
      ],
      Friday: [
        { time: '09:00-10:00', subject: 'Mobile Computing' },
        { time: '10:00-11:00', subject: 'Cyber Security' },
        { time: '11:00-12:00', subject: 'Data Analytics' }
      ]
    }
  },
  ECE: {
    A: {
      Monday: [
        { time: '09:00-10:00', subject: 'Digital Electronics' },
        { time: '10:00-11:00', subject: 'Microprocessors' },
        { time: '11:00-12:00', subject: 'Communication Systems' }
      ],
      Tuesday: [
        { time: '09:00-10:00', subject: 'Control Systems' },
        { time: '10:00-11:00', subject: 'VLSI Design' },
        { time: '11:00-12:00', subject: 'Digital Electronics' }
      ],
      Wednesday: [
        { time: '09:00-10:00', subject: 'Microprocessors' },
        { time: '10:00-11:00', subject: 'Communication Systems' },
        { time: '11:00-12:00', subject: 'Control Systems' }
      ],
      Thursday: [
        { time: '09:00-10:00', subject: 'VLSI Design' },
        { time: '10:00-11:00', subject: 'Digital Electronics' },
        { time: '11:00-12:00', subject: 'Microprocessors' }
      ],
      Friday: [
        { time: '09:00-10:00', subject: 'Communication Systems' },
        { time: '10:00-11:00', subject: 'Control Systems' },
        { time: '11:00-12:00', subject: 'VLSI Design' }
      ]
    }
  },
  MECH: {
    A: {
      Monday: [
        { time: '09:00-10:00', subject: 'Thermodynamics' },
        { time: '10:00-11:00', subject: 'Fluid Mechanics' },
        { time: '11:00-12:00', subject: 'Heat Transfer' }
      ],
      Tuesday: [
        { time: '09:00-10:00', subject: 'Machine Design' },
        { time: '10:00-11:00', subject: 'Manufacturing Processes' },
        { time: '11:00-12:00', subject: 'Thermodynamics' }
      ],
      Wednesday: [
        { time: '09:00-10:00', subject: 'Fluid Mechanics' },
        { time: '10:00-11:00', subject: 'Heat Transfer' },
        { time: '11:00-12:00', subject: 'Machine Design' }
      ],
      Thursday: [
        { time: '09:00-10:00', subject: 'Manufacturing Processes' },
        { time: '10:00-11:00', subject: 'Thermodynamics' },
        { time: '11:00-12:00', subject: 'Fluid Mechanics' }
      ],
      Friday: [
        { time: '09:00-10:00', subject: 'Heat Transfer' },
        { time: '10:00-11:00', subject: 'Machine Design' },
        { time: '11:00-12:00', subject: 'Manufacturing Processes' }
      ]
    }
  },
  CIVIL: {
    A: {
      Monday: [
        { time: '09:00-10:00', subject: 'Structural Analysis' },
        { time: '10:00-11:00', subject: 'Geotechnical Engineering' },
        { time: '11:00-12:00', subject: 'Transportation Engineering' }
      ],
      Tuesday: [
        { time: '09:00-10:00', subject: 'Environmental Engineering' },
        { time: '10:00-11:00', subject: 'Construction Management' },
        { time: '11:00-12:00', subject: 'Structural Analysis' }
      ],
      Wednesday: [
        { time: '09:00-10:00', subject: 'Geotechnical Engineering' },
        { time: '10:00-11:00', subject: 'Transportation Engineering' },
        { time: '11:00-12:00', subject: 'Environmental Engineering' }
      ],
      Thursday: [
        { time: '09:00-10:00', subject: 'Construction Management' },
        { time: '10:00-11:00', subject: 'Structural Analysis' },
        { time: '11:00-12:00', subject: 'Geotechnical Engineering' }
      ],
      Friday: [
        { time: '09:00-10:00', subject: 'Transportation Engineering' },
        { time: '10:00-11:00', subject: 'Environmental Engineering' },
        { time: '11:00-12:00', subject: 'Construction Management' }
      ]
    }
  }
};

// Function to get current subject based on time
export const getCurrentSubject = (department, section) => {
  const now = new Date();
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const currentTime = `${hours}:${minutes}`;

  if (!timetable[department]?.[section]?.[dayName]) {
    return null;
  }

  const daySchedule = timetable[department][section][dayName];
  
  for (const slot of daySchedule) {
    const [startTime] = slot.time.split('-');
    const [startHour, startMin] = startTime.split(':');
    const slotStart = parseInt(startHour) * 60 + parseInt(startMin);
    const slotEnd = slotStart + 60;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    if (currentMinutes >= slotStart && currentMinutes < slotEnd) {
      return slot.subject;
    }
  }

  return null;
};

export default timetable;
