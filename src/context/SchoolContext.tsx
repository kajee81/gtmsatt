import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Student,
  Teacher,
  GSDivision,
  AttendanceRecord,
  SchoolInfo,
  AttendanceStatus,
  ActiveTab,
  UserRole,
  GradeSubmissionStatus,
} from '../types';
import {
  initialSchoolInfo,
  initialGSDivisions,
  initialTeachers,
  initialStudents,
  initialAttendanceRecords,
  GRADES_LIST,
} from '../data/initialData';

interface SchoolContextType {
  schoolInfo: SchoolInfo;
  students: Student[];
  teachers: Teacher[];
  gsDivisions: GSDivision[];
  attendanceRecords: AttendanceRecord[];
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  language: 'ta' | 'en';
  setLanguage: (lang: 'ta' | 'en') => void;

  // Role and Mode for Teacher (Mobile) vs Principal (Desktop)
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  teacherGrade: string;
  setTeacherGrade: (grade: string) => void;

  // Cloud / Multi-Device Synchronization & Offline Detection
  isSyncing: boolean;
  isOnline: boolean;
  lastSyncTime: string | null;
  syncNow: () => Promise<void>;
  todayGradeStatuses: GradeSubmissionStatus[];

  // School profile action
  updateSchoolInfo: (info: SchoolInfo) => void;

  // Student actions
  addStudent: (student: Omit<Student, 'id' | 'active'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;

  // Teacher actions
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (teacher: Teacher) => void;
  deleteTeacher: (id: string) => void;

  // GS Division actions
  addGSDivision: (division: Omit<GSDivision, 'id'>) => void;
  updateGSDivision: (division: GSDivision) => void;
  deleteGSDivision: (id: string) => void;

  // Attendance actions
  markAttendance: (
    studentId: string,
    date: string,
    grade: string,
    status: AttendanceStatus,
    reason?: string
  ) => void;
  bulkMarkAttendance: (
    records: { studentId: string; grade: string; status: AttendanceStatus; reason?: string }[],
    date: string
  ) => void;
  getAttendanceForDateAndGrade: (date: string, grade: string) => Record<string, AttendanceRecord>;

  // Analytics & reporting helpers
  getStudentAttendanceStats: (
    studentId: string,
    startDate?: string,
    endDate?: string
  ) => {
    totalDays: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    excusedDays: number;
    percentage: number;
  };
  getClassAttendanceStats: (
    grade: string,
    startDate?: string,
    endDate?: string
  ) => {
    totalStudents: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    percentage: number;
  };
  getGSDivisionStats: (
    startDate?: string,
    endDate?: string
  ) => {
    division: GSDivision;
    studentCount: number;
    presentCount: number;
    absentCount: number;
    totalPossible: number;
    percentage: number;
  }[];
  getStudentsByPercentageRange: (
    minPct: number,
    maxPct: number,
    selectedGrade?: string,
    startDate?: string,
    endDate?: string,
    selectedGSId?: string
  ) => {
    student: Student;
    stats: {
      totalDays: number;
      presentDays: number;
      absentDays: number;
      lateDays: number;
      excusedDays: number;
      percentage: number;
    };
  }[];

  // Backup & Reset
  resetToDefaultData: () => void;
  exportDatabaseJson: () => string;
  importDatabaseJson: (jsonString: string) => boolean;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

const STORAGE_KEYS = {
  SCHOOL_INFO: 'kp_attendance_school_info_v4',
  STUDENTS: 'kp_attendance_students_v2',
  TEACHERS: 'kp_attendance_teachers_v2',
  GS_DIVISIONS: 'kp_attendance_gs_divisions_v2',
  ATTENDANCE: 'kp_attendance_records_v2',
  LANGUAGE: 'kp_attendance_lang_v2',
  ROLE: 'kp_attendance_role_v1',
  TEACHER_GRADE: 'kp_attendance_teacher_grade_v1',
};

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Clear any legacy demo data or old school info keys from previous run so app is 100% up-to-date
  useEffect(() => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key &&
          (key.includes('_v1') && key !== 'kp_attendance_role_v1' && key !== 'kp_attendance_teacher_grade_v1' ||
            key === 'kp_attendance_school_info_v2' ||
            key === 'kp_attendance_school_info_v3')
        ) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (e) {
      console.warn('Storage cleanup notice:', e);
    }
  }, []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('attendance');
  const [language, setLanguage] = useState<'ta' | 'en'>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
    return saved === 'en' ? 'en' : 'ta';
  });

  const [userRole, setUserRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROLE);
    if (saved === 'teacher' || saved === 'principal') return saved;
    return typeof window !== 'undefined' && window.innerWidth < 768 ? 'teacher' : 'principal';
  });

  const [teacherGrade, setTeacherGrade] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.TEACHER_GRADE) || 'தரம் 1';
  });

  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncNow();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SCHOOL_INFO);
      return saved ? JSON.parse(saved) : initialSchoolInfo;
    } catch {
      return initialSchoolInfo;
    }
  });

  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return saved ? JSON.parse(saved) : initialStudents;
    } catch {
      return initialStudents;
    }
  });

  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TEACHERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      try {
        localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(initialTeachers));
      } catch {}
      return initialTeachers;
    } catch {
      return initialTeachers;
    }
  });

  const [gsDivisions, setGsDivisions] = useState<GSDivision[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GS_DIVISIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge with initialGSDivisions to ensure all standard divisions exist
          const merged = [...parsed];
          initialGSDivisions.forEach((initDiv) => {
            const exists = merged.some(
              (m) => m.id === initDiv.id || m.code === initDiv.code || m.name === initDiv.name
            );
            if (!exists) {
              merged.push(initDiv);
            }
          });
          return merged;
        }
      }
      try {
        localStorage.setItem(STORAGE_KEYS.GS_DIVISIONS, JSON.stringify(initialGSDivisions));
      } catch {}
      return initialGSDivisions;
    } catch {
      return initialGSDivisions;
    }
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
      return saved ? JSON.parse(saved) : initialAttendanceRecords;
    } catch {
      return initialAttendanceRecords;
    }
  });

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch (e) {
      console.error('Failed to save students to localStorage', e);
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(teachers));
    } catch (e) {
      console.error('Failed to save teachers to localStorage', e);
    }
  }, [teachers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GS_DIVISIONS, JSON.stringify(gsDivisions));
    } catch (e) {
      console.error('Failed to save GS divisions to localStorage', e);
    }
  }, [gsDivisions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendanceRecords));
    } catch (e) {
      console.error('Failed to save attendance records to localStorage', e);
    }
  }, [attendanceRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
    } catch (e) {
      console.error('Failed to save language preference', e);
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHOOL_INFO, JSON.stringify(schoolInfo));
    } catch (e) {
      console.error('Failed to save school info to localStorage', e);
    }
  }, [schoolInfo]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROLE, userRole);
    } catch (e) {
      console.error('Failed to save role', e);
    }
  }, [userRole]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TEACHER_GRADE, teacherGrade);
    } catch (e) {
      console.error('Failed to save teacher grade', e);
    }
  }, [teacherGrade]);

  // Cloud Sync Function (Syncs teacher mobile and principal desktop with smart merging)
  const syncNow = async () => {
    // If browser is offline, skip network fetch completely and preserve local state
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsSyncing(false);
      return;
    }

    try {
      setIsSyncing(true);
      const res = await fetch('/api/data');
      if (res.ok) {
        const data = await res.json();
        if (data.schoolInfo) {
          setSchoolInfo((prev) => {
            const updated = { ...prev, ...data.schoolInfo };
            try {
              localStorage.setItem(STORAGE_KEYS.SCHOOL_INFO, JSON.stringify(updated));
            } catch {}
            return updated;
          });
        }

        // 1. Smart merge Teachers: Combine local and server by ID (never wipe local with empty server array)
        let mergedTeachers: Teacher[] = [];
        setTeachers((prev) => {
          const map = new Map<string, Teacher>();
          prev.forEach((t) => map.set(t.id, t));
          if (Array.isArray(data.teachers)) {
            data.teachers.forEach((t: Teacher) => map.set(t.id, t));
          }
          mergedTeachers = Array.from(map.values());
          try {
            localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(mergedTeachers));
          } catch {}
          return mergedTeachers;
        });

        // 2. Smart merge GS Divisions: Combine local and server by ID
        let mergedGS: GSDivision[] = [];
        setGsDivisions((prev) => {
          const map = new Map<string, GSDivision>();
          prev.forEach((g) => map.set(g.id, g));
          if (Array.isArray(data.gsDivisions)) {
            data.gsDivisions.forEach((g: GSDivision) => map.set(g.id, g));
          }
          mergedGS = Array.from(map.values());
          try {
            localStorage.setItem(STORAGE_KEYS.GS_DIVISIONS, JSON.stringify(mergedGS));
          } catch {}
          return mergedGS;
        });

        // 3. Smart merge Students: Combine local and server by ID
        let mergedStudents: Student[] = [];
        setStudents((prev) => {
          const map = new Map<string, Student>();
          prev.forEach((s) => map.set(s.id, s));
          if (Array.isArray(data.students)) {
            data.students.forEach((s: Student) => map.set(s.id, s));
          }
          mergedStudents = Array.from(map.values());
          try {
            localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(mergedStudents));
          } catch {}
          return mergedStudents;
        });

        // 4. Smart merge Attendance Records: Combine by date + studentId
        if (Array.isArray(data.attendanceRecords)) {
          setAttendanceRecords((prev) => {
            const map = new Map<string, AttendanceRecord>();
            prev.forEach((r) => map.set(`${r.date}_${r.studentId}`, r));
            data.attendanceRecords.forEach((r: AttendanceRecord) =>
              map.set(`${r.date}_${r.studentId}`, r)
            );
            const merged = Array.from(map.values());
            try {
              localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }

        // If local had teachers/GS divisions that server didn't have, persist merged lists to server
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          if (mergedTeachers.length > (data.teachers?.length || 0)) {
            fetch('/api/teachers', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(mergedTeachers),
            }).catch(() => {});
          }
          if (mergedGS.length > (data.gsDivisions?.length || 0)) {
            fetch('/api/gs-divisions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(mergedGS),
            }).catch(() => {});
          }
          if (mergedStudents.length > (data.students?.length || 0)) {
            fetch('/api/students', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(mergedStudents),
            }).catch(() => {});
          }
        }

        setLastSyncTime(new Date().toLocaleTimeString('ta-LK'));
      }
    } catch (e) {
      // Local fallback if offline
      console.log('Sync running in offline fallback mode:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Background auto-sync on load & periodic poll every 12 seconds
  useEffect(() => {
    syncNow();
    const interval = setInterval(syncNow, 12000);
    return () => clearInterval(interval);
  }, []);

  // School profile action
  const updateSchoolInfo = (info: SchoolInfo) => {
    setSchoolInfo(info);
    try {
      localStorage.setItem(STORAGE_KEYS.SCHOOL_INFO, JSON.stringify(info));
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        fetch('/api/school-info', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(info),
        }).catch(() => {});
      }
    } catch {}
  };

  // Student actions
  const addStudent = (studentData: Omit<Student, 'id' | 'active'>) => {
    const newStudent: Student = {
      ...studentData,
      id: `s-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      active: true,
    };
    setStudents((prev) => {
      const updated = [newStudent, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch('/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newStudent),
        }).catch(() => {});
      } catch {}
    }
  };

  const updateStudent = (updatedStudent: Student) => {
    setStudents((prev) => {
      const updated = prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s));
      try {
        localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch('/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedStudent),
        }).catch(() => {});
      } catch {}
    }
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch(`/api/students/${id}`, { method: 'DELETE' }).catch(() => {});
      } catch {}
    }
  };

  // Teacher actions (100% offline-first with immediate local storage)
  const addTeacher = (teacherData: Omit<Teacher, 'id'>) => {
    const newTeacher: Teacher = {
      ...teacherData,
      id: `t-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    };
    setTeachers((prev) => {
      const updated = [...prev, newTeacher];
      try {
        localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch('/api/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTeacher),
        }).catch((err) => console.warn('Teacher sync notice:', err));
      } catch {}
    }
  };

  const updateTeacher = (updatedTeacher: Teacher) => {
    setTeachers((prev) => {
      const updated = prev.map((t) => (t.id === updatedTeacher.id ? updatedTeacher : t));
      try {
        localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch('/api/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedTeacher),
        }).catch((err) => console.warn('Teacher sync notice:', err));
      } catch {}
    }
  };

  const deleteTeacher = (id: string) => {
    setTeachers((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch(`/api/teachers/${id}`, { method: 'DELETE' }).catch(() => {});
      } catch {}
    }
  };

  // GS Division actions (100% offline-first with immediate local storage)
  const addGSDivision = (divisionData: Omit<GSDivision, 'id'>) => {
    const newDivision: GSDivision = {
      ...divisionData,
      id: `gs-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    };
    setGsDivisions((prev) => {
      const updated = [...prev, newDivision];
      try {
        localStorage.setItem(STORAGE_KEYS.GS_DIVISIONS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch('/api/gs-divisions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newDivision),
        }).catch((err) => console.warn('GS sync notice:', err));
      } catch {}
    }
  };

  const updateGSDivision = (updatedDivision: GSDivision) => {
    setGsDivisions((prev) => {
      const updated = prev.map((d) => (d.id === updatedDivision.id ? updatedDivision : d));
      try {
        localStorage.setItem(STORAGE_KEYS.GS_DIVISIONS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch('/api/gs-divisions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedDivision),
        }).catch((err) => console.warn('GS sync notice:', err));
      } catch {}
    }
  };

  const deleteGSDivision = (id: string) => {
    setGsDivisions((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.GS_DIVISIONS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Storage error:', err);
      }
      return updated;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        fetch(`/api/gs-divisions/${id}`, { method: 'DELETE' }).catch(() => {});
      } catch {}
    }
  };

  // Attendance actions
  const markAttendance = (
    studentId: string,
    date: string,
    grade: string,
    status: AttendanceStatus,
    reason?: string
  ) => {
    setAttendanceRecords((prev) => {
      const existingIdx = prev.findIndex(
        (r) => r.studentId === studentId && r.date === date
      );
      const now = new Date().toISOString();

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          status,
          reason,
          grade,
          updatedAt: now,
        };
        return updated;
      } else {
        const newRecord: AttendanceRecord = {
          id: `att-${studentId}-${date}`,
          date,
          studentId,
          grade,
          status,
          reason,
          updatedAt: now,
        };
        return [newRecord, ...prev];
      }
    });
  };

  const bulkMarkAttendance = (
    records: { studentId: string; grade: string; status: AttendanceStatus; reason?: string }[],
    date: string
  ) => {
    setAttendanceRecords((prev) => {
      const now = new Date().toISOString();
      const updatedMap = new Map<string, AttendanceRecord>();

      // Load existing records for that date into map
      prev.forEach((r) => {
        if (r.date === date) {
          updatedMap.set(r.studentId, r);
        }
      });

      // Update or add from batch
      records.forEach((rec) => {
        updatedMap.set(rec.studentId, {
          id: `att-${rec.studentId}-${date}`,
          date,
          studentId: rec.studentId,
          grade: rec.grade,
          status: rec.status,
          reason: rec.reason,
          updatedAt: now,
        });
      });

      // Filter out all current records for that date and append new updated ones
      const untouchedRecords = prev.filter((r) => r.date !== date);
      return [...Array.from(updatedMap.values()), ...untouchedRecords];
    });
  };

  const getAttendanceForDateAndGrade = (date: string, grade: string) => {
    const map: Record<string, AttendanceRecord> = {};
    attendanceRecords.forEach((r) => {
      if (r.date === date && r.grade === grade) {
        map[r.studentId] = r;
      }
    });
    return map;
  };

  // Analytics
  const getStudentAttendanceStats = (
    studentId: string,
    startDate?: string,
    endDate?: string
  ) => {
    const studentRecords = attendanceRecords.filter((r) => {
      if (r.studentId !== studentId) return false;
      if (startDate && r.date < startDate) return false;
      if (endDate && r.date > endDate) return false;
      return true;
    });

    const totalDays = studentRecords.length;
    let presentDays = 0;
    let absentDays = 0;
    let lateDays = 0;
    let excusedDays = 0;

    studentRecords.forEach((r) => {
      if (r.status === 'present') presentDays++;
      else if (r.status === 'late') {
        lateDays++;
        // Late counts towards attendance with partial or full credit
        presentDays += 1;
      } else if (r.status === 'excused') excusedDays++;
      else if (r.status === 'absent') absentDays++;
    });

    const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

    return {
      totalDays,
      presentDays,
      absentDays,
      lateDays,
      excusedDays,
      percentage,
    };
  };

  const getClassAttendanceStats = (grade: string, startDate?: string, endDate?: string) => {
    const classStudents = students.filter((s) => s.grade === grade && s.active);
    const totalStudents = classStudents.length;

    if (!startDate && !endDate) {
      // Calculate overall aggregate across all history
      let totalRecords = 0;
      let totalPresent = 0;
      let totalAbsent = 0;
      let totalLate = 0;
      let totalExcused = 0;

      classStudents.forEach((student) => {
        const stats = getStudentAttendanceStats(student.id);
        totalRecords += stats.totalDays;
        totalPresent += stats.presentDays;
        totalAbsent += stats.absentDays;
        totalLate += stats.lateDays;
        totalExcused += stats.excusedDays;
      });

      const percentage =
        totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 100) : 100;

      return {
        totalStudents,
        present: totalPresent,
        absent: totalAbsent,
        late: totalLate,
        excused: totalExcused,
        percentage,
      };
    }

    // Filter by date range (or single date if startDate === endDate)
    const dayRecords = attendanceRecords.filter((r) => {
      if (r.grade !== grade) return false;
      if (startDate && r.date < startDate) return false;
      if (endDate && r.date > endDate) return false;
      return true;
    });

    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    dayRecords.forEach((r) => {
      if (r.status === 'present') present++;
      else if (r.status === 'late') {
        late++;
        present++;
      } else if (r.status === 'absent') absent++;
      else if (r.status === 'excused') excused++;
    });

    const percentage =
      dayRecords.length > 0 ? Math.round((present / dayRecords.length) * 100) : 100;

    return {
      totalStudents,
      present,
      absent,
      late,
      excused,
      percentage,
    };
  };

  const getGSDivisionStats = (startDate?: string, endDate?: string) => {
    return gsDivisions.map((division) => {
      const divisionStudents = students.filter(
        (s) => s.gsDivisionId === division.id && s.active
      );
      let totalPossible = 0;
      let presentCount = 0;
      let absentCount = 0;

      divisionStudents.forEach((st) => {
        const stats = getStudentAttendanceStats(st.id, startDate, endDate);
        totalPossible += stats.totalDays;
        presentCount += stats.presentDays;
        absentCount += stats.absentDays;
      });

      const percentage =
        totalPossible > 0 ? Math.round((presentCount / totalPossible) * 100) : 100;

      return {
        division,
        studentCount: divisionStudents.length,
        presentCount,
        absentCount,
        totalPossible,
        percentage,
      };
    });
  };

  const getStudentsByPercentageRange = (
    minPct: number,
    maxPct: number,
    selectedGrade?: string,
    startDate?: string,
    endDate?: string,
    selectedGSId?: string
  ) => {
    return students
      .filter((s) => {
        if (!s.active) return false;
        if (selectedGrade && selectedGrade !== 'all' && s.grade !== selectedGrade) {
          return false;
        }
        if (selectedGSId && selectedGSId !== 'all' && s.gsDivisionId !== selectedGSId) {
          return false;
        }
        return true;
      })
      .map((student) => ({
        student,
        stats: getStudentAttendanceStats(student.id, startDate, endDate),
      }))
      .filter((item) => item.stats.percentage >= minPct && item.stats.percentage <= maxPct)
      .sort((a, b) => a.stats.percentage - b.stats.percentage); // lowest attendance first
  };

  // Backup & Reset
  const resetToDefaultData = () => {
    setSchoolInfo(initialSchoolInfo);
    setStudents(initialStudents);
    setTeachers(initialTeachers);
    setGsDivisions(initialGSDivisions);
    setAttendanceRecords(initialAttendanceRecords);
    localStorage.removeItem(STORAGE_KEYS.SCHOOL_INFO);
    localStorage.removeItem(STORAGE_KEYS.STUDENTS);
    localStorage.removeItem(STORAGE_KEYS.TEACHERS);
    localStorage.removeItem(STORAGE_KEYS.GS_DIVISIONS);
    localStorage.removeItem(STORAGE_KEYS.ATTENDANCE);
  };

  const exportDatabaseJson = () => {
    const backup = {
      exportDate: new Date().toISOString(),
      schoolInfo,
      students,
      teachers,
      gsDivisions,
      attendanceRecords,
      version: '1.0',
    };
    return JSON.stringify(backup, null, 2);
  };

  const importDatabaseJson = (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (data.students && Array.isArray(data.students)) {
        if (data.schoolInfo) setSchoolInfo(data.schoolInfo);
        if (data.students) setStudents(data.students);
        if (data.teachers) setTeachers(data.teachers);
        if (data.gsDivisions) setGsDivisions(data.gsDivisions);
        if (data.attendanceRecords) setAttendanceRecords(data.attendanceRecords);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Import parse error', e);
      return false;
    }
  };

  // Live status calculation for all 9 grades for today (For Principal's Live Monitor)
  const todayGradeStatuses = useMemo<GradeSubmissionStatus[]>(() => {
    const today = new Date().toISOString().slice(0, 10);
    return GRADES_LIST.map((grade) => {
      const classStudents = students.filter((s) => s.active && s.grade === grade);
      const assignedTeacher = teachers.find((t) => t.gradeAssigned === grade);

      const classRecords = attendanceRecords.filter(
        (r) => r.date === today && r.grade === grade
      );

      const presentCount = classRecords.filter((r) => r.status === 'present').length;
      const absentCount = classRecords.filter((r) => r.status === 'absent').length;
      const lateCount = classRecords.filter((r) => r.status === 'late').length;

      const total = classStudents.length;
      const isSubmitted = total > 0 && classRecords.length >= total;
      const percentage = total > 0 ? Math.round(((presentCount + lateCount) / total) * 100) : 0;

      return {
        grade,
        teacherName: assignedTeacher?.name || 'ஒதுக்கப்படவில்லை',
        teacherPhone: assignedTeacher?.phone || '',
        totalStudents: total,
        presentCount,
        absentCount,
        lateCount,
        percentage,
        isSubmitted,
        lastUpdated: classRecords[0]?.updatedAt || null,
      };
    });
  }, [students, teachers, attendanceRecords]);

  return (
    <SchoolContext.Provider
      value={{
        schoolInfo,
        updateSchoolInfo,
        userRole,
        setUserRole,
        teacherGrade,
        setTeacherGrade,
        isSyncing,
        isOnline,
        lastSyncTime,
        syncNow,
        todayGradeStatuses,
        students,
        teachers,
        gsDivisions,
        attendanceRecords,
        activeTab,
        setActiveTab,
        language,
        setLanguage,
        addStudent,
        updateStudent,
        deleteStudent,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addGSDivision,
        updateGSDivision,
        deleteGSDivision,
        markAttendance,
        bulkMarkAttendance,
        getAttendanceForDateAndGrade,
        getStudentAttendanceStats,
        getClassAttendanceStats,
        getGSDivisionStats,
        getStudentsByPercentageRange,
        resetToDefaultData,
        exportDatabaseJson,
        importDatabaseJson,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};
