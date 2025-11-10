
export type Gender = 'L' | 'P';

export interface Student {
  id: string;
  name: string;
  class: string;
  gender: Gender;
}

export interface Task {
  id: string;
  name: string;
  location: string;
  genderRestriction: Gender | null;
}

export interface AssignedTask {
  task: Task;
  students: Student[];
}

export interface ScheduleData {
  [location: string]: AssignedTask[];
}

export interface HistoryEntry {
  id: string;
  date: string;
  schedule: ScheduleData;
  unassigned: Student[];
}

export interface DragData {
  student: Student;
  sourceLocation: string;
  sourceTaskId: string;
}
