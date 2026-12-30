export interface Student {
  id?: number;
  name: string;
  email: string;
  department: string;
  courses?: Course[];
}

export interface Course {
  id?: number;
  code: string;
  title: string;
}

export class StudentRecord implements Student {
  constructor(
    public name = '',
    public email = '',
    public department = '',
    public id?: number,
    public courses: Course[] = [],
  ) {}
}

export interface StudentPage {
  content: Student[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
