import { Student, Teacher, GSDivision, AttendanceRecord, SchoolInfo } from '../types';

export const initialSchoolInfo: SchoolInfo = {
  nameTamil: 'கிளி/பரந்தன் அ.த.க பாடசாலை',
  nameEnglish: 'Kn/Paranthan G.T.M School',
  shortName: 'கிளி/பரந்தன் அ.த.க பாடசாலை',
  censusNumber: '10063',
  since: '1925',
  motto: 'யாவர்க்கும் கல்வி',
  division: 'கண்டாவளைக் கோட்டம்',
  zone: 'கிளிநொச்சி வடக்கு வலயம்',
  gsDivision: 'KN/44 பரந்தன்',
  address: 'பரந்தன், கிளிநொச்சி, இலங்கை',
  principalName: 'M. KAJEEPAN (அதிபர்)',
  phone: '0775269373',
  academicYear: '2026',
};

// Registered teachers of Kn/Paranthan G.T.M School
export const initialTeachers: Teacher[] = [
  {
    id: 't-1790775350487-64qq',
    name: 'திருமதி.வி.ஆனந்தகுமார்',
    gradeAssigned: 'தரம் 1',
    phone: '074 048 4198',
    subject: 'ஆரம்பப்பிரிவு',
  },
  {
    id: 't-1790775483151-4zfc',
    name: 'திருமதி.ரா.நவரட்ணம்',
    gradeAssigned: 'தரம் 3',
    phone: '074 156 4736',
    subject: 'ஆரம்பப்பிரிவு',
  },
  {
    id: 't-1790775580378-63b3',
    name: 'திருமதி.ஸ்ரீ.இன்பராஜன்',
    gradeAssigned: 'தரம் 4',
    phone: '076 984 4447',
    subject: 'ஆரம்பப்பிரிவு',
  },
  {
    id: 't-1790775657507-cxdn',
    name: 'திருமதி.ரா.நவரட்ணம்',
    gradeAssigned: 'தரம் 5',
    phone: '074 156 4736',
    subject: 'ஆரம்பப்பிரிவு',
  },
];

// Registered GS divisions of Kn/Paranthan G.T.M School
export const initialGSDivisions: GSDivision[] = [
  {
    id: 'gs-1790775839558-y8pu',
    code: 'KN/44',
    name: 'பெரியபரந்தன்',
    zone: 'கண்டாவளை',
    officerName: 'திரு.அஜித்குமார்',
    officerPhone: '0773578121',
  },
  {
    id: 'gs-kn45-umayalpuram',
    code: 'KN/45',
    name: 'உமையாள்புரம்',
    zone: 'கண்டாவளை',
    officerName: 'திரு.சிவகுமார்',
    officerPhone: '0774567890',
  },
  {
    id: 'gs-kn46-kumarapuram',
    code: 'KN/46',
    name: 'குமரபுரம்',
    zone: 'கண்டாவளை',
    officerName: 'திருமதி.கமலநாதன்',
    officerPhone: '0779876543',
  },
  {
    id: 'gs-kn43-south',
    code: 'KN/43',
    name: 'பரந்தன் தெற்கு',
    zone: 'கண்டாவளை',
    officerName: 'திரு.தர்மலிங்கம்',
    officerPhone: '0772345678',
  },
  {
    id: 'gs-1790775893305-11mu',
    code: 'KN/32',
    name: 'உருத்திரபுரம் வடக்கு',
    zone: 'கண்டாவளை',
    officerName: 'திரு.சுகந்தன்',
    officerPhone: '0771300054',
  },
];

export const initialStudents: Student[] = [];

export const initialAttendanceRecords: AttendanceRecord[] = [];

export const GRADES_LIST = [
  'தரம் 1',
  'தரம் 2',
  'தரம் 3',
  'தரம் 4',
  'தரம் 5',
  'தரம் 6',
  'தரம் 7',
  'தரம் 8',
  'தரம் 9',
];

// Optional demo sample data loader (only if the user explicitly clicks "மாதிரித் தரவுகளை ஏற்று" in settings)
export const sampleGSDivisionsDemo: GSDivision[] = [
  { id: 'gs-demo-1', code: 'KN/01', name: 'பரந்தன் மேற்கு', zone: 'கந்தாவளை' },
  { id: 'gs-demo-2', code: 'KN/02', name: 'பரந்தன் கிழக்கு', zone: 'கந்தாவளை' },
  { id: 'gs-demo-3', code: 'KN/03', name: 'குமரபுரம்', zone: 'கந்தாவளை' },
  { id: 'gs-demo-4', code: 'KN/04', name: 'உமையாள்புரம்', zone: 'கந்தாவளை' },
  { id: 'gs-demo-5', code: 'KN/05', name: 'கந்தாவளை', zone: 'கந்தாவளை' },
];
