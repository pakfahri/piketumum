import type { Student, Task, Gender, ScheduleData } from '../types';

/**
 * Guesses gender based on common Indonesian name patterns.
 * This is a heuristic and may not be 100% accurate.
 * @param name - The student's name.
 * @returns 'P' for Female, 'L' for Male.
 */
const guessGender = (name: string): Gender => {
  const lowerName = name.toLowerCase();
  const femaleEndings = ['a', 'i', 'u'];
  const femaleSubstrings = ['ti', 'ni', 'sri', 'putri', 'ayu', 'indah'];

  if (femaleEndings.some(ending => lowerName.endsWith(ending))) {
    return 'P';
  }
  if (femaleSubstrings.some(sub => lowerName.includes(sub))) {
    return 'P';
  }
  return 'L';
};

/**
 * Parses raw text into an array of Student objects.
 * Supports three formats, checked in order:
 * 1. Detailed: Name\tClass\tGender (L/P)
 * 2. Smart: Full Name ClassName (e.g., "Budi Santoso 7A")
 * 3. Simple: one name per line.
 * @param text - The raw string from the textarea.
 * @returns An array of Student objects.
 */
export const parseStudents = (text: string): Student[] => {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line)
    .map((line, index) => {
      // 1. Check for detailed tab-separated format first
      const tabParts = line.split('\t');
      if (tabParts.length === 3 && (tabParts[2].toUpperCase() === 'L' || tabParts[2].toUpperCase() === 'P')) {
        return {
          id: `${Date.now()}-student-${index}`,
          name: tabParts[0].trim(),
          class: tabParts[1].trim(),
          gender: tabParts[2].toUpperCase() as Gender,
        };
      }
      
      // 2. Check for space-separated format with class at the end
      const spaceParts = line.split(/\s+/);
      if (spaceParts.length > 1) {
        const lastPart = spaceParts[spaceParts.length - 1];
        // A simple check for a class name: contains a digit.
        if (/\d/.test(lastPart)) {
          const name = spaceParts.slice(0, -1).join(' ');
          return {
            id: `${Date.now()}-student-${index}`,
            name: name,
            class: lastPart,
            gender: guessGender(name),
          };
        }
      }

      // 3. Fallback to simple format (full line is name)
      return {
        id: `${Date.now()}-student-${index}`,
        name: line,
        class: 'Unknown',
        gender: guessGender(line),
      };
    });
};


/**
 * Parses raw text into an array of Task objects.
 * Format: Task Name\tLocation\tGender Restriction (L/P/-)
 * @param text - The raw string from the textarea.
 * @returns An array of Task objects.
 */
export const parseTasks = (text: string): Task[] => {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line)
    .map((line, index) => {
      const parts = line.split('\t');
      const name = parts[0]?.trim() || `Task ${index + 1}`;
      const location = parts[1]?.trim() || 'General Area';
      const genderRaw = parts[2]?.trim().toUpperCase();
      const genderRestriction = genderRaw === 'L' || genderRaw === 'P' ? (genderRaw as Gender) : null;

      return {
        id: `${Date.now()}-task-${index}`,
        name,
        location,
        genderRestriction,
      };
    });
};

/**
 * Generates a duty schedule by assigning students to tasks.
 * @param students - Array of Student objects.
 * @param tasks - Array of Task objects.
 * @returns An object containing the schedule and a list of unassigned students.
 */
export const generateSchedule = (students: Student[], tasks: Task[]): { schedule: ScheduleData, unassigned: Student[] } => {
  if (tasks.length === 0 || students.length === 0) {
    return { schedule: {}, unassigned: students };
  }
  
  const shuffledStudents = [...students].sort(() => Math.random() - 0.5);
  const unassigned: Student[] = [];
  
  const schedule: ScheduleData = {};
  tasks.forEach(task => {
    if (!schedule[task.location]) {
      schedule[task.location] = [];
    }
    schedule[task.location].push({ task, students: [] });
  });

  const taskSlots: { task: Task; students: Student[] }[] = Object.values(schedule).flat();

  let taskIndex = 0;
  shuffledStudents.forEach(student => {
    let assigned = false;
    for (let i = 0; i < taskSlots.length; i++) {
      const currentTaskSlotIndex = (taskIndex + i) % taskSlots.length;
      const slot = taskSlots[currentTaskSlotIndex];
      
      const restriction = slot.task.genderRestriction;
      if (!restriction || restriction === student.gender) {
        slot.students.push(student);
        taskIndex = (currentTaskSlotIndex + 1) % taskSlots.length;
        assigned = true;
        break;
      }
    }
    if (!assigned) {
      unassigned.push(student);
    }
  });

  return { schedule, unassigned };
};

/**
 * Converts the schedule data to a CSV string and triggers a download.
 * @param schedule - The schedule data to export.
 */
export const exportToCsv = (schedule: ScheduleData) => {
    let csvContent = "data:text/csv;charset=utf-8,Location,Task,Student Name,Class,Gender\n";

    for (const location in schedule) {
        schedule[location].forEach(assignedTask => {
            if (assignedTask.students.length === 0) {
                const row = [location, assignedTask.task.name, '(No one assigned)', '', ''].join(',');
                csvContent += row + "\n";
            } else {
                assignedTask.students.forEach(student => {
                    const row = [location, assignedTask.task.name, student.name, student.class, student.gender].join(',');
                    csvContent += row + "\n";
                });
            }
        });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `duty_roster_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};