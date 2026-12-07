export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Student {
  id: string;
  indexNumber: string; // சுட்டெண்
  name: string; // மாணவர் பெயர்
  parentName: string; // தாய்/தந்தை பெயர்
  grade: string; // வகுப்பு (தரம் 1, 2, ..., 11)
  classTeacher: string; // வகுப்பு ஆசிரியர் பெயர்
  gsDivisionId: string; // கிராம சேவகர் பிரிவு ID
  gender: 'male' | 'female'; // பால்
  phone: string; // தொடர்பு எண்
  address?: string; // முகவரி
  active: boolean;
}

export interface Teacher {
  id: string;
  name: string;
  gradeAssigned: string; // வகுப்பு
  phone: string;
  subject?: string;
}

export interface GSDivision {
  id: string;
  code: string; // எ.கா: KN/44
  name: string; // எ.கா: பரந்தன்
  zone?: string; // வலயம்/கோட்டம் (கண்டாவளை)
  officerName?: string; // கிராம அலுவலர் பெயர் (GS Officer Name)
  officerPhone?: string; // கிராம அலுவலர் தொலைபேசி எண் (GS Officer Phone)
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  grade: string;
  status: AttendanceStatus;
  reason?: string;
  updatedAt: string;
}

export interface SchoolInfo {
  nameTamil: string;
  nameEnglish: string;
  shortName: string;
  censusNumber: string; // தொகை மதிப்பீட்டு இலக்கம்: 10063
  zone: string; // கிளிநொச்சி வடக்கு வலயம்
  division: string; // கண்டாவளைக் கோட்டம்
  gsDivision: string; // GS: KN/44 பரந்தன்
  gsOfficerName?: string; // GS கிராம அலுவலர் பெயர்
  gsOfficerPhone?: string; // GS தொலைபேசி
  address: string;
  principalName: string; // M. Kajeepan
  phone: string; // 0775269373
  academicYear?: string;
  motto?: string;
  since?: string;
}

export type ActiveTab = 'attendance' | 'students' | 'teachers' | 'gs_divisions' | 'reports' | 'backup';

export type UserRole = 'teacher' | 'principal';

export interface GradeSubmissionStatus {
  grade: string;
  teacherName: string;
  teacherPhone: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  percentage: number;
  isSubmitted: boolean;
  lastUpdated?: string | null;
}
