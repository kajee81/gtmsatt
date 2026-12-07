import React, { useState, useMemo, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import { GRADES_LIST } from '../data/initialData';
import { GSDivision, Student } from '../types';
import { OfficialPrintReport } from './OfficialPrintReport';
import { GSSinglePagePrintReport } from './GSSinglePagePrintReport';
import { PrincipalSeal } from './PrincipalSeal';
import {
  BarChart3,
  Percent,
  MapPin,
  Users,
  Printer,
  Download,
  AlertTriangle,
  PhoneCall,
  CheckCircle2,
  Calendar,
  Filter,
  Clock,
  UserX,
  FileSpreadsheet,
  RotateCcw,
  Building,
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const {
    schoolInfo,
    students,
    teachers,
    gsDivisions,
    getClassAttendanceStats,
    getGSDivisionStats,
    getStudentsByPercentageRange,
    getStudentAttendanceStats,
    language,
  } = useSchool();
  const t = translations[language];

  // Active sub-report view
  const [reportType, setReportType] = useState<
    'class_wise' | 'percentage_filter' | 'gs_wise'
  >('class_wise');

  // ========================================================
  // DATE RANGE FILTER STATE (User: "எந்த தேதியிலிருந்து எந்த தேதி வரைக்கும் அறிக்கை தேவைப்படுகிறது")
  // ========================================================
  const currentYear = new Date().getFullYear();

  // Helper to format date YYYY-MM-DD
  const formatDateStr = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Date range states: Default to this month
  const [startDate, setStartDate] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  });

  const [endDate, setEndDate] = useState<string>(() => {
    return formatDateStr(new Date());
  });

  const [activeDatePreset, setActiveDatePreset] = useState<string>('this_month');

  // Date Preset Handlers
  const handleApplyDatePreset = (preset: string) => {
    setActiveDatePreset(preset);
    const now = new Date();

    if (preset === 'today') {
      const todayStr = formatDateStr(now);
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === 'this_week') {
      const day = now.getDay();
      const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(now.setDate(diffToMonday));
      setStartDate(formatDateStr(monday));
      setEndDate(formatDateStr(new Date()));
    } else if (preset === 'this_month') {
      const firstDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      setStartDate(firstDay);
      setEndDate(formatDateStr(new Date()));
    } else if (preset === 'last_month') {
      const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastDayOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      setStartDate(formatDateStr(prevMonth));
      setEndDate(formatDateStr(lastDayOfPrevMonth));
    } else if (preset === 'term1') {
      setStartDate(`${currentYear}-01-01`);
      setEndDate(`${currentYear}-04-30`);
    } else if (preset === 'term2') {
      setStartDate(`${currentYear}-05-01`);
      setEndDate(`${currentYear}-08-31`);
    } else if (preset === 'term3') {
      setStartDate(`${currentYear}-09-01`);
      setEndDate(`${currentYear}-12-31`);
    } else if (preset === 'full_year') {
      setStartDate(`${currentYear}-01-01`);
      setEndDate(`${currentYear}-12-31`);
    } else if (preset === 'all') {
      setStartDate('');
      setEndDate('');
    }
  };

  // Human-readable date range description
  const formattedRangeLabel = useMemo(() => {
    if (!startDate && !endDate) return 'முழு கல்வியாண்டு (அனைத்து திகதிகளும்)';
    if (startDate === endDate) return `${startDate} (ஒரே நாள்)`;
    if (startDate && !endDate) return `${startDate} முதல் இன்று வரை`;
    if (!startDate && endDate) return `${endDate} வரை`;
    return `${startDate} முதல் ${endDate} வரை`;
  }, [startDate, endDate]);

  // ========================================================
  // PERCENTAGE FILTER TAB STATE
  // ========================================================
  const [minPct, setMinPct] = useState<number>(0);
  const [maxPct, setMaxPct] = useState<number>(75);
  const [selectedPreset, setSelectedPreset] = useState<'critical' | 'moderate' | 'high' | 'custom'>('critical');
  const [filterGrade, setFilterGrade] = useState<string>('all');
  const [filterGSForPct, setFilterGSForPct] = useState<string>('all');

  const applyPreset = (preset: 'critical' | 'moderate' | 'high' | 'custom') => {
    setSelectedPreset(preset);
    if (preset === 'critical') {
      setMinPct(0);
      setMaxPct(74);
    } else if (preset === 'moderate') {
      setMinPct(75);
      setMaxPct(84);
    } else if (preset === 'high') {
      setMinPct(85);
      setMaxPct(100);
    }
  };

  // Filtered Students for Percentage Report (Respecting Date Range & GS Filter)
  const percentageStudents = useMemo(() => {
    return getStudentsByPercentageRange(
      minPct,
      maxPct,
      filterGrade,
      startDate || undefined,
      endDate || undefined,
      filterGSForPct
    );
  }, [minPct, maxPct, filterGrade, startDate, endDate, filterGSForPct, getStudentsByPercentageRange]);

  // ========================================================
  // GS DIVISION-WISE REPORT STATE & ADVANCED FILTERS
  // User: "ஒவ்வொரு ஜிஎஸ் பிரிவினருக்கும் தெரிவு செய்து, அந்த ஜிஎஸ் பிரிவுக்குள் வராத மாணவர்களின் அறிக்கையைத் தயாரிக்கும் போது, வராத மாணவர்களின் பெயர், வராத நாட்களின் எண்ணிக்கை, நடைபெற்ற பாடசாலை நாட்களின் எண்ணிக்கை ஆகியவற்றை மட்டும் காட்டினால் போதும். அந்த விடயங்களை மட்டும் பிரிண்ட் பண்ணினால் போதும். இந்த ஜிஎஸ் என்ற பிரிவு இப்ப வரையில்லை. மற்றது கீழே அதிகாரிகள் கையொப்பம் என்ற விஷயங்கள் மட்டும் இருந்தால் போதும்."
  // ========================================================
  const [selectedGSId, setSelectedGSId] = useState<string>(() => gsDivisions[0]?.id || 'all');
  const [gsAbsenteeCriteria, setGsAbsenteeCriteria] = useState<
    'all' | 'lt_50' | 'lt_75' | 'lt_80' | 'absent_gte_1' | 'absent_gte_3' | 'absent_gte_5' | 'custom'
  >('absent_gte_1');
  const [gsCustomMaxPct, setGsCustomMaxPct] = useState<number>(75);
  const [gsFilterGrade, setGsFilterGrade] = useState<string>('all');

  // Helper: check if a student belongs to a given GS division
  const isStudentInGS = (student: Student, division: GSDivision | null | undefined): boolean => {
    if (!student || !division) return false;
    if (student.gsDivisionId === division.id) return true;
    if (student.gsDivisionId === division.code) return true;
    if (student.gsDivisionId && student.gsDivisionId.toLowerCase() === division.name.toLowerCase()) return true;
    if (student.address && student.address.includes(division.name)) return true;
    return false;
  };

  // Ensure default GS is selected if available
  useEffect(() => {
    if ((selectedGSId === 'all' || !selectedGSId) && gsDivisions.length > 0) {
      setSelectedGSId(gsDivisions[0].id);
    }
  }, [gsDivisions]);

  // Selected GS info for active view and print
  const currentSelectedGS = useMemo(() => {
    if (selectedGSId === 'all') return gsDivisions[0] || null;
    return gsDivisions.find((g) => g.id === selectedGSId || g.code === selectedGSId) || gsDivisions[0] || null;
  }, [selectedGSId, gsDivisions]);

  // GS Division summary stats (Respecting Date Range)
  const gsStats = useMemo(() => {
    return getGSDivisionStats(startDate || undefined, endDate || undefined);
  }, [getGSDivisionStats, startDate, endDate]);

  // Detailed GS Absent Students list filtered by Date Range, GS division, Grade & Absentee criteria
  const gsFilteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        if (!s.active) return false;
        if (selectedGSId !== 'all') {
          const targetGS = gsDivisions.find((g) => g.id === selectedGSId || g.code === selectedGSId);
          if (targetGS && !isStudentInGS(s, targetGS)) return false;
        }
        if (gsFilterGrade !== 'all' && s.grade !== gsFilterGrade) return false;
        return true;
      })
      .map((student) => {
        const stats = getStudentAttendanceStats(
          student.id,
          startDate || undefined,
          endDate || undefined
        );
        const gsInfo = gsDivisions.find((g) => isStudentInGS(student, g)) || currentSelectedGS;
        return {
          student,
          stats,
          gsInfo,
          gsName: gsInfo ? `${gsInfo.code} ${gsInfo.name}` : 'பொதுப் பிரிவு',
        };
      })
      .filter(({ stats }) => {
        // Show students who have absences or meet the criteria
        if (gsAbsenteeCriteria === 'all') return stats.absentDays >= 1 || stats.percentage < 100;
        if (gsAbsenteeCriteria === 'lt_50') return stats.percentage < 50;
        if (gsAbsenteeCriteria === 'lt_75') return stats.percentage < 75;
        if (gsAbsenteeCriteria === 'lt_80') return stats.percentage < 80;
        if (gsAbsenteeCriteria === 'absent_gte_1') return stats.absentDays >= 1;
        if (gsAbsenteeCriteria === 'absent_gte_3') return stats.absentDays >= 3;
        if (gsAbsenteeCriteria === 'absent_gte_5') return stats.absentDays >= 5;
        if (gsAbsenteeCriteria === 'custom') return stats.percentage <= gsCustomMaxPct;
        return stats.absentDays >= 1;
      })
      .sort((a, b) => {
        if (b.stats.absentDays !== a.stats.absentDays) {
          return b.stats.absentDays - a.stats.absentDays;
        }
        return a.stats.percentage - b.stats.percentage;
      });
  }, [
    students,
    selectedGSId,
    gsFilterGrade,
    gsAbsenteeCriteria,
    gsCustomMaxPct,
    startDate,
    endDate,
    gsDivisions,
    currentSelectedGS,
    getStudentAttendanceStats,
  ]);

  // Class-wise summary for all grades (Respecting Date Range)
  const classWiseSummaries = useMemo(() => {
    return GRADES_LIST.map((grade) => {
      const stats = getClassAttendanceStats(grade, startDate || undefined, endDate || undefined);
      const teacher = teachers.find((tch) => tch.gradeAssigned === grade);
      return {
        grade,
        teacher: teacher ? teacher.name : 'பொறுப்பாளர் இல்லை',
        phone: teacher?.phone,
        ...stats,
      };
    });
  }, [teachers, getClassAttendanceStats, startDate, endDate]);

  // Overall School Average (Respecting Date Range)
  const overallSchoolStats = useMemo(() => {
    let totalPresent = 0;
    let totalPossible = 0;
    let totalAbsent = 0;
    students.forEach((st) => {
      if (st.active) {
        const stats = getStudentAttendanceStats(st.id, startDate || undefined, endDate || undefined);
        totalPossible += stats.totalDays;
        totalPresent += stats.presentDays;
        totalAbsent += stats.absentDays;
      }
    });
    const avg = totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 100;
    return {
      totalStudents: students.length,
      averagePercentage: avg,
      totalPossibleDays: totalPossible,
      totalPresent,
      totalAbsent,
    };
  }, [students, getStudentAttendanceStats, startDate, endDate]);

  const getGSName = (id: string) => {
    const found = gsDivisions.find((g) => g.id === id);
    return found ? `${found.code} ${found.name}` : 'பொது';
  };

  // ========================================================
  // PRINT MODAL PREVIEWS
  // ========================================================
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [printGrade, setPrintGrade] = useState<string>('all');
  const [printIsGSReport, setPrintIsGSReport] = useState<boolean>(false);

  // Standard Printable Students
  const printableStudents = useMemo(() => {
    if (printIsGSReport) {
      return gsFilteredStudents.map(({ student, stats, gsName }) => ({
        student,
        stats,
        gsName,
      }));
    }

    let filtered = students.filter((s) => s.active);
    if (printGrade !== 'all') {
      filtered = filtered.filter((s) => s.grade === printGrade);
    }
    return filtered.map((s) => ({
      student: s,
      stats: getStudentAttendanceStats(s.id, startDate || undefined, endDate || undefined),
      gsName: getGSName(s.gsDivisionId),
    }));
  }, [
    printIsGSReport,
    gsFilteredStudents,
    students,
    printGrade,
    startDate,
    endDate,
    getStudentAttendanceStats,
  ]);

  // Single Page GS Print Report States
  const [showGSSinglePageModal, setShowGSSinglePageModal] = useState<boolean>(false);
  const [targetGSDivisionForPrint, setTargetGSDivisionForPrint] = useState<GSDivision | null>(null);

  // Criteria label in Tamil
  const currentCriteriaLabel = useMemo(() => {
    if (gsAbsenteeCriteria === 'lt_50') return 'வருகை < 50% (இடைவிலகல் ஆபத்து)';
    if (gsAbsenteeCriteria === 'lt_75') return 'வருகை < 75% உள்ள மாணவர்கள்';
    if (gsAbsenteeCriteria === 'lt_80') return 'வருகை < 80% உள்ள மாணவர்கள்';
    if (gsAbsenteeCriteria === 'absent_gte_1') return 'இக்காலப்பகுதியில் வரத் தவறியவர்கள் (>= 1 நாள்)';
    if (gsAbsenteeCriteria === 'absent_gte_3') return '3 நாட்களுக்கு மேல் வராதவர்கள்';
    if (gsAbsenteeCriteria === 'absent_gte_5') return '5 நாட்களுக்கு மேல் வராதவர்கள்';
    if (gsAbsenteeCriteria === 'custom') return `வரவு <= ${gsCustomMaxPct}% உள்ளவர்கள்`;
    return 'அனைத்து மாணவர்களும்';
  }, [gsAbsenteeCriteria, gsCustomMaxPct]);

  // Open 1-Page GS Single Page Print Report
  const handleOpenGSSinglePagePrint = (division?: GSDivision) => {
    const div = division || currentSelectedGS || gsDivisions[0] || null;
    if (div) {
      setTargetGSDivisionForPrint(div);
      setShowGSSinglePageModal(true);
    }
  };

  // Compute absent students for target GS division to print strictly on 1 page
  const targetGSDivisionStudents = useMemo(() => {
    if (!targetGSDivisionForPrint) return [];
    return students
      .filter((s) => s.active && isStudentInGS(s, targetGSDivisionForPrint))
      .map((student) => ({
        student,
        stats: getStudentAttendanceStats(
          student.id,
          startDate || undefined,
          endDate || undefined
        ),
      }))
      .filter(({ stats }) => {
        if (gsAbsenteeCriteria === 'all') return stats.absentDays >= 1 || stats.percentage < 100;
        if (gsAbsenteeCriteria === 'lt_50') return stats.percentage < 50;
        if (gsAbsenteeCriteria === 'lt_75') return stats.percentage < 75;
        if (gsAbsenteeCriteria === 'lt_80') return stats.percentage < 80;
        if (gsAbsenteeCriteria === 'absent_gte_1') return stats.absentDays >= 1;
        if (gsAbsenteeCriteria === 'absent_gte_3') return stats.absentDays >= 3;
        if (gsAbsenteeCriteria === 'absent_gte_5') return stats.absentDays >= 5;
        if (gsAbsenteeCriteria === 'custom') return stats.percentage <= gsCustomMaxPct;
        return stats.absentDays >= 1;
      })
      .sort((a, b) => {
        if (b.stats.absentDays !== a.stats.absentDays) {
          return b.stats.absentDays - a.stats.absentDays;
        }
        return a.stats.percentage - b.stats.percentage;
      });
  }, [
    targetGSDivisionForPrint,
    students,
    startDate,
    endDate,
    gsAbsenteeCriteria,
    gsCustomMaxPct,
  ]);

  // Print helper for GS Division Report (opens dedicated 1-page report)
  const openGSPrintModal = (divisionOrEvent?: GSDivision | React.MouseEvent) => {
    if (divisionOrEvent && 'id' in divisionOrEvent && 'code' in divisionOrEvent) {
      handleOpenGSSinglePagePrint(divisionOrEvent as GSDivision);
    } else {
      handleOpenGSSinglePagePrint();
    }
  };

  const openGeneralPrintModal = () => {
    setPrintIsGSReport(false);
    setShowPrintModal(true);
  };

  // ========================================================
  // CSV EXPORT GENERATOR (Respects Date Range & Selected Tab)
  // ========================================================
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'சுட்டெண் (Index),மாணவர் பெயர் (Name),பெற்றோர் (Parent),வகுப்பு (Grade),GS பிரிவு (GS Division),GS அலுவலர் (GS Officer),தொலைபேசி (Phone),காலப்பகுதி (Period),வந்த நாட்கள் (Present),வராதவை (Absent),வரவு % (Attendance %)\n';

    const targetList =
      reportType === 'gs_wise'
        ? gsFilteredStudents.map(({ student, stats, gsInfo }) => ({
            student,
            stats,
            gsName: gsInfo ? `${gsInfo.code} ${gsInfo.name}` : 'பொது',
            officer: gsInfo?.officerName || '',
          }))
        : reportType === 'percentage_filter'
        ? percentageStudents.map(({ student, stats }) => ({
            student,
            stats,
            gsName: getGSName(student.gsDivisionId),
            officer: '',
          }))
        : students.map((s) => ({
            student: s,
            stats: getStudentAttendanceStats(s.id, startDate || undefined, endDate || undefined),
            gsName: getGSName(s.gsDivisionId),
            officer: '',
          }));

    targetList.forEach(({ student, stats, gsName, officer }) => {
      const row = [
        `"${student.indexNumber}"`,
        `"${student.name}"`,
        `"${student.parentName}"`,
        `"${student.grade}"`,
        `"${gsName}"`,
        `"${officer}"`,
        `"${student.phone || ''}"`,
        `"${formattedRangeLabel}"`,
        stats.presentDays,
        stats.absentDays,
        `"${stats.percentage}%"`,
      ].join(',');
      csvContent += row + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Kiliparanthan_School_${reportType}_Report_${startDate || 'all'}_to_${endDate || 'today'}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* ======================================================== */}
      {/* TOP BANNER WITH SCHOOL HEADER & OVERALL AVERAGE */}
      {/* ======================================================== */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-4 sm:p-6 shadow-md border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold mb-2">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>உத்தியோகபூர்வ வரவுப் பகுப்பாய்வு & அறிக்கை மையம்</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {schoolInfo.shortName} - வரவு அறிக்கைகள்
            </h2>
            <div className="text-xs text-slate-300 mt-1 flex items-center gap-2 flex-wrap">
              <span className="text-amber-300 font-semibold">{schoolInfo.division} - {schoolInfo.zone}</span>
              <span>·</span>
              <span>தொகை மதிப்பீட்டு இல: <strong>{schoolInfo.censusNumber}</strong></span>
              <span>·</span>
              <span>GS: {schoolInfo.gsDivision}</span>
              {schoolInfo.phone && (
                <>
                  <span>·</span>
                  <span>☎ {schoolInfo.phone}</span>
                </>
              )}
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="flex items-center gap-3 bg-slate-800/90 p-3 rounded-xl border border-slate-700/80 shrink-0">
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">காலப்பகுதி சராசரி</div>
              <div className="text-2xl font-black text-amber-400">
                {overallSchoolStats.averagePercentage}%
              </div>
            </div>
            <div className="h-8 w-px bg-slate-700" />
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">மொத்த மாணவர்கள்</div>
              <div className="text-2xl font-bold text-white">
                {overallSchoolStats.totalStudents}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-700" />
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">வராதவை</div>
              <div className="text-xl font-bold text-rose-400">
                {overallSchoolStats.totalAbsent}
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* GLOBAL DATE RANGE SELECTOR (User: "எந்த தேதியிலிருந்து எந்த தேதி வரைக்கும் அறிக்கை தேவைப்படுகிறது என்பதையும் நாங்கள் செட் பண்ணி எடுக்கக் கூடியதாக இருக்க வேண்டும்") */}
        {/* ======================================================== */}
        <div className="mt-4 pt-4 border-t border-slate-800/90 bg-slate-900/60 p-3 rounded-xl border border-slate-700/60">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Date Inputs */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold shrink-0">
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>அறிக்கைக் காலப்பகுதி:</span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-700">
                <span className="text-slate-400 text-[11px]">தொடக்கம்:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setActiveDatePreset('custom');
                  }}
                  className="bg-transparent text-white font-medium focus:outline-none text-xs cursor-pointer"
                />
              </div>

              <span className="text-slate-500 font-bold">-</span>

              <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-700">
                <span className="text-slate-400 text-[11px]">முடிவு:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setActiveDatePreset('custom');
                  }}
                  className="bg-transparent text-white font-medium focus:outline-none text-xs cursor-pointer"
                />
              </div>

              <span className="text-amber-200/90 text-xs font-semibold bg-blue-950/70 px-2.5 py-1 rounded-md border border-blue-800/50">
                📅 {formattedRangeLabel}
              </span>
            </div>

            {/* Quick Date Presets */}
            <div className="flex items-center gap-1 flex-wrap text-[11px]">
              <span className="text-slate-400 text-[10px] uppercase font-semibold mr-1">விரைவுத் தெரிவு:</span>
              {[
                { id: 'today', label: 'இன்று' },
                { id: 'this_week', label: 'இந்த வாரம்' },
                { id: 'this_month', label: 'இந்த மாதம்' },
                { id: 'last_month', label: 'கடந்த மாதம்' },
                { id: 'term1', label: '1ம் தவணை' },
                { id: 'term2', label: '2ம் தவணை' },
                { id: 'term3', label: '3ம் தவணை' },
                { id: 'all', label: 'முழுமை' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleApplyDatePreset(p.id)}
                  className={`px-2 py-1 rounded-md font-semibold transition ${
                    activeDatePreset === p.id
                      ? 'bg-amber-400 text-slate-950 shadow-2xs font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs & Export Controls */}
        <div className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-2">
          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-800/90 p-1 rounded-xl">
            <button
              onClick={() => setReportType('class_wise')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                reportType === 'class_wise'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              1. {t.tabClassWise}
            </button>

            <button
              onClick={() => setReportType('percentage_filter')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                reportType === 'percentage_filter'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              2. {t.tabPercentageFilter}
            </button>

            <button
              onClick={() => setReportType('gs_wise')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                reportType === 'gs_wise'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              3. 🏛️ {t.tabGSDivisionWise} (GS பகுப்பாய்வு)
            </button>
          </div>

          {/* Export & Print Triggers */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition"
              title="CSV கோப்பாக தரவிறக்குக"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.exportCsv}</span>
            </button>

            {reportType === 'gs_wise' ? (
              <button
                onClick={openGSPrintModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg shadow-sm transition active:scale-95"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>GS உத்தியோகபூர்வ அறிக்கை அச்சிடுக</span>
              </button>
            ) : (
              <button
                onClick={openGeneralPrintModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-sm transition active:scale-95"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t.printReport}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. CLASS-WISE ATTENDANCE REPORT */}
      {/* ======================================================== */}
      {reportType === 'class_wise' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <span>வகுப்பு ரீதியான வரவு ஒப்பீட்டு அறிக்கை</span>
                  <span className="text-xs font-normal text-slate-500">
                    ({formattedRangeLabel})
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  தெரிவு செய்யப்பட்ட காலப்பகுதிக்கான ஒவ்வொரு வகுப்பினதும் பொறுப்பாசிரியர், வருகை மற்றும் வீதம்
                </p>
              </div>

              <div className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium self-start sm:self-auto">
                மொத்த வகுப்புகள்: {GRADES_LIST.length}
              </div>
            </div>

            {/* Class Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {classWiseSummaries.map((cls) => {
                const isGood = cls.percentage >= 80;
                const isWarning = cls.percentage >= 70 && cls.percentage < 80;
                const isLow = cls.percentage < 70;

                return (
                  <div
                    key={cls.grade}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 transition bg-slate-50/50 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900">
                        {cls.grade}
                      </span>
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-full ${
                          isGood
                            ? 'bg-emerald-100 text-emerald-800'
                            : isWarning
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {cls.percentage}% வரவு
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between">
                        <span>பொறுப்பாசிரியர்:</span>
                        <strong className="text-slate-900">{cls.teacher}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>மாணவர் எண்ணிக்கை:</span>
                        <span className="font-semibold">{cls.totalStudents}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>வந்தவை: <strong className="text-emerald-700">{cls.present}</strong></span>
                        <span>வராதவை: <strong className="text-rose-700">{cls.absent}</strong></span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isGood
                            ? 'bg-emerald-500'
                            : isWarning
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, cls.percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. PERCENTAGE FILTER REPORT */}
      {/* ======================================================== */}
      {reportType === 'percentage_filter' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  வரவு விழுக்காடு / சதவீத அடிப்படையிலான வடிகட்டல் அறிக்கை
                </h3>
                <p className="text-xs text-slate-500">
                  காலப்பகுதி: <strong>{formattedRangeLabel}</strong> | குறிப்பிட்ட வரவு சதவீத எல்லைக்குள் உள்ள மாணவர்களைக் கண்டறிய
                </p>
              </div>

              <div className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-900 rounded-lg">
                கண்டறியப்பட்டவர்கள்: {percentageStudents.length} மாணவர்கள்
              </div>
            </div>

            {/* Filter Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Presets */}
              <div className="sm:col-span-5 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  முன்னமைக்கப்பட்ட வரம்புகள் (Presets)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => applyPreset('critical')}
                    className={`px-2 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center justify-center text-center ${
                      selectedPreset === 'critical'
                        ? 'bg-rose-600 text-white shadow-2xs'
                        : 'bg-rose-50 text-rose-900 hover:bg-rose-100 border border-rose-200'
                    }`}
                  >
                    <span>அபாயம் (&lt; 75%)</span>
                  </button>

                  <button
                    onClick={() => applyPreset('moderate')}
                    className={`px-2 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center justify-center text-center ${
                      selectedPreset === 'moderate'
                        ? 'bg-amber-600 text-white shadow-2xs'
                        : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
                    }`}
                  >
                    <span>சராசரி (75-84%)</span>
                  </button>

                  <button
                    onClick={() => applyPreset('high')}
                    className={`px-2 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center justify-center text-center ${
                      selectedPreset === 'high'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    <span>சிறந்தது (&gt; 85%)</span>
                  </button>
                </div>
              </div>

              {/* Class Filter */}
              <div className="sm:col-span-3 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  வகுப்பு தெரிவு
                </label>
                <select
                  value={filterGrade}
                  onChange={(e) => setFilterGrade(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  <option value="all">அனைத்து வகுப்புகளும்</option>
                  {GRADES_LIST.map((gr) => (
                    <option key={gr} value={gr}>
                      {gr}
                    </option>
                  ))}
                </select>
              </div>

              {/* GS Division Filter */}
              <div className="sm:col-span-4 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  கிராம அலுவலர் (GS) பிரிவு
                </label>
                <select
                  value={filterGSForPct}
                  onChange={(e) => setFilterGSForPct(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  <option value="all">அனைத்து GS பிரிவுகளும்</option>
                  {gsDivisions.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.code} - {g.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom Slider Toggle */}
              <div className="sm:col-span-12 pt-2 border-t border-slate-100 space-y-1.5">
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="font-semibold">தனிப்பயன் வரம்பு: {minPct}% - {maxPct}%</span>
                  <span className="text-[11px] text-slate-500">ஸ்லைடரை நகர்த்தி சதவீத வரம்பை மாற்றவும்</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-600">{minPct}%</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={maxPct}
                    onChange={(e) => {
                      setSelectedPreset('custom');
                      setMaxPct(Number(e.target.value));
                    }}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <span className="text-xs font-bold text-blue-900">{maxPct}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results List */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900">
                தெரிவு செய்யப்பட்ட மாணவர்கள் ({percentageStudents.length} மாணவர்கள்)
              </span>
              <span className="text-xs text-slate-500">
                காலப்பகுதி: {formattedRangeLabel} | வரம்பு: {minPct}% - {maxPct}%
              </span>
            </div>

            {percentageStudents.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm">
                இக்காலப்பகுதியில் இந்த சதவீத வரம்பிற்குள் மாணவர்கள் எவரும் இல்லை.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {percentageStudents.map(({ student, stats }) => {
                  const isCritical = stats.percentage < 75;

                  return (
                    <div
                      key={student.id}
                      className="p-3 sm:px-4 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center font-bold shrink-0 ${
                            isCritical
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : stats.percentage >= 85
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-100 text-amber-900 border border-amber-200'
                          }`}
                        >
                          <span className="text-xs leading-none">{stats.percentage}%</span>
                          <span className="text-[9px] uppercase font-semibold text-slate-600">வரவு</span>
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded">
                              {student.indexNumber}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900 truncate">
                              {student.name}
                            </h4>
                            <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                              {student.grade}
                            </span>
                          </div>

                          <div className="mt-1 flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                            <span>பெற்றோர்: <strong>{student.parentName}</strong></span>
                            <span>GS: {getGSName(student.gsDivisionId)}</span>
                            <span>ஆசிரியர்: {student.classTeacher}</span>
                            <span className="text-rose-700 font-semibold">
                              (வராத நாட்கள்: {stats.absentDays} / இயங்கியவை: {stats.totalDays})
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Parent Direct Action Link */}
                      <div className="self-end sm:self-center shrink-0">
                        {student.phone ? (
                          <a
                            href={`tel:${student.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition active:scale-95"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>அழைக்க: {student.phone}</span>
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400 italic">தொலைபேசி இல்லை</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. GS DIVISION-WISE REPORT & ABSENTEEISM ANALYSIS */}
      {/* User requirement: "ஒவ்வொரு ஜிஎஸ் எநத பிரிவுகளுக்குள்ள வராத மாணவர்கள் எவ்வளவு வீதத்துக்குள்ள வர இல்ல, எந்த கால பகுதிக்குள்ள வராத ஆட்கள் என்றதையும் நாங்கள் செட் பண்ணி எடுக்கக் கூடிய மாதிரி ஆப்ஷன்ஸ் வேணும்." */}
      {/* ======================================================== */}
      {reportType === 'gs_wise' && (
        <div className="space-y-4">
          {/* GS Filter Bar */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Building className="w-5 h-5 text-amber-600" />
                  <span>கிராம அலுவலர் (GS) பிரிவு வரவு & இடைவிலகல் பகுப்பாய்வு</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  காலப்பகுதி: <strong>{formattedRangeLabel}</strong> | வராத மாணவர்கள், வருகை வீத எல்லை மற்றும் GS பிரிவுகளுக்கான விசேட அறிக்கை
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={openGSPrintModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg shadow-sm transition active:scale-95"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>GS உத்தியோகபூர்வ அறிக்கை (Print / PDF)</span>
                </button>
              </div>
            </div>

            {/* Interactive GS Division Switcher Buttons */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-800">
                  1. ஒவ்வொரு கிராம அலுவலர் (GS) பிரிவையும் தெரிவு செய்க:
                </label>
                <span className="text-[11px] text-amber-800 font-semibold bg-amber-100 px-2.5 py-0.5 rounded-full">
                  தெரிவு: <strong>{currentSelectedGS ? `${currentSelectedGS.code} - ${currentSelectedGS.name}` : 'அனைத்தும்'}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {gsDivisions.map((g) => {
                  const isSelected = selectedGSId === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedGSId(g.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer border ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm ring-2 ring-amber-400'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-300'
                      }`}
                    >
                      <Building className={`w-3.5 h-3.5 ${isSelected ? 'text-slate-950' : 'text-slate-500'}`} />
                      <span>{g.code} - {g.name}</span>
                      {g.officerName && (
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${isSelected ? 'bg-amber-600/30 text-slate-950' : 'bg-slate-200 text-slate-600'}`}>
                          {g.officerName}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Selected GS Division Card */}
            {currentSelectedGS && (
              <div className="p-3.5 bg-linear-to-r from-amber-50 via-amber-100/60 to-amber-50 rounded-xl border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-500 text-slate-950 font-black text-xs px-2 py-0.5 rounded shadow-xs">
                      {currentSelectedGS.code}
                    </span>
                    <span className="font-black text-slate-950 text-sm sm:text-base">
                      {currentSelectedGS.name} கிராம அலுவலர் பிரிவு
                    </span>
                  </div>
                  <div className="text-slate-700 mt-1 flex items-center gap-3 flex-wrap">
                    <span>கோட்டம்: <strong>{currentSelectedGS.zone || 'கண்டாவளை'}</strong></span>
                    <span>·</span>
                    <span>கிராம அலுவலர்: <strong>{currentSelectedGS.officerName || 'கிராம அலுவலர்'}</strong></span>
                    {currentSelectedGS.officerPhone && (
                      <>
                        <span>·</span>
                        <span className="font-mono">☎ <strong>{currentSelectedGS.officerPhone}</strong></span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenGSSinglePagePrint(currentSelectedGS)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition active:scale-95 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>🖨️ {currentSelectedGS.name} 1-Page அச்சு அறிக்கை</span>
                  </button>
                </div>
              </div>
            )}

            {/* GS Filter Secondary Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-2 border-t border-slate-100">
              {/* GS Division Dropdown */}
              <div className="sm:col-span-4 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  GS பிரிவு மாற்று (Dropdown)
                </label>
                <select
                  value={selectedGSId}
                  onChange={(e) => setSelectedGSId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium cursor-pointer"
                >
                  {gsDivisions.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.code} - {g.name} {g.officerName ? `(அலுவலர்: ${g.officerName})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Absenteeism / Attendance Threshold Filter */}
              <div className="sm:col-span-5 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  2. வராத மாணவர்கள் வடிகட்டி
                </label>
                <select
                  value={gsAbsenteeCriteria}
                  onChange={(e) => setGsAbsenteeCriteria(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-semibold text-slate-900 cursor-pointer"
                >
                  <option value="absent_gte_1">📅 இக்காலப்பகுதியில் வரத் தவறியவர்கள் (&gt;= 1 நாள்)</option>
                  <option value="absent_gte_3">📅 3 நாட்களுக்கு மேல் வராதவர்கள் (&gt;= 3 நாட்கள்)</option>
                  <option value="absent_gte_5">📅 5 நாட்களுக்கு மேல் வராதவர்கள் (&gt;= 5 நாட்கள்)</option>
                  <option value="lt_75">⚠️ வருகை &lt; 75% உள்ள மாணவர்கள் (கவனிக்கப்பட வேண்டியவர்கள்)</option>
                  <option value="lt_50">🚨 வருகை &lt; 50% உள்ள மாணவர்கள் (அதிதீவிர இடைவிலகல் அபாயம்)</option>
                  <option value="lt_80">⚠️ வருகை &lt; 80% உள்ள மாணவர்கள்</option>
                  <option value="all">அனைத்து மாணவர்களும்</option>
                  <option value="custom">தனிப்பயன் வரவு சதவீதம் (Slider Custom %)</option>
                </select>
              </div>

              {/* Class Filter */}
              <div className="sm:col-span-3 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  3. வகுப்பு வடிகட்டல்
                </label>
                <select
                  value={gsFilterGrade}
                  onChange={(e) => setGsFilterGrade(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none cursor-pointer"
                >
                  <option value="all">அனைத்து வகுப்புகளும்</option>
                  {GRADES_LIST.map((gr) => (
                    <option key={gr} value={gr}>
                      {gr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom Slider if custom chosen */}
              {gsAbsenteeCriteria === 'custom' && (
                <div className="sm:col-span-12 p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5">
                  <div className="flex justify-between text-xs text-amber-950 font-bold">
                    <span>அதிகபட்ச வரவு சதவீதம்: {gsCustomMaxPct}% அல்லது அதற்கும் குறைவானவர்கள்</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={gsCustomMaxPct}
                    onChange={(e) => setGsCustomMaxPct(Number(e.target.value))}
                    className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                  />
                </div>
              )}
            </div>
          </div>

          {/* GS Summary Cards Overview Table */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4">
            <h4 className="font-bold text-sm text-slate-900 mb-2.5">
              அனைத்துப் பிரிவுகளினதும் வரவு நிலவரம் ({formattedRangeLabel})
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <th className="p-2.5 font-bold">குறியீடு</th>
                    <th className="p-2.5 font-bold">GS பிரிவு பெயர்</th>
                    <th className="p-2.5 font-bold">கிராம அலுவலர் விபரம்</th>
                    <th className="p-2.5 font-bold text-center">மாணவர் தொகை</th>
                    <th className="p-2.5 font-bold text-center">இக்காலப்பகுதி வரவு %</th>
                    <th className="p-2.5 font-bold text-center">வராத நாட்கள்</th>
                    <th className="p-2.5 font-bold text-center">செயல்</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {gsStats.map(({ division, studentCount, absentCount, percentage }) => {
                    const isLow = percentage < 75;
                    const isGood = percentage >= 85;
                    const isSelected = selectedGSId === division.id;

                    return (
                      <tr
                        key={division.id}
                        className={`hover:bg-slate-50 transition cursor-pointer ${
                          isSelected ? 'bg-amber-50/80 font-medium' : ''
                        }`}
                        onClick={() => setSelectedGSId(isSelected ? 'all' : division.id)}
                      >
                        <td className="p-2.5 font-mono font-bold text-blue-900">
                          {division.code}
                        </td>
                        <td className="p-2.5 font-bold text-slate-900">
                          {division.name}
                        </td>
                        <td className="p-2.5 text-slate-600">
                          {division.officerName ? (
                            <span>
                              {division.officerName} {division.officerPhone ? `(☎ ${division.officerPhone})` : ''}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">குறிப்பிடப்படவில்லை</span>
                          )}
                        </td>
                        <td className="p-2.5 text-center font-bold text-slate-800">
                          {studentCount}
                        </td>
                        <td className="p-2.5 text-center">
                          <span
                            className={`font-black text-xs px-2.5 py-0.5 rounded-full ${
                              isLow
                                ? 'bg-rose-100 text-rose-800'
                                : isGood
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {percentage}%
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-bold text-rose-700">
                          {absentCount}
                        </td>
                        <td className="p-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5 flex-wrap">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedGSId(division.id);
                              }}
                              className={`px-2.5 py-1 rounded text-[11px] font-bold transition ${
                                isSelected
                                  ? 'bg-amber-600 text-white shadow-2xs'
                                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                              }`}
                            >
                              {isSelected ? 'தெரிவு செய்யப்பட்டுள்ளது' : 'பட்டியல்'}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenGSSinglePagePrint(division);
                              }}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-[11px] shadow-2xs transition inline-flex items-center gap-1"
                              title="இந்த GS பிரிவுக்கான 1-Page உத்தியோகபூர்வ அச்சு அறிக்கை"
                            >
                              <Printer className="w-3 h-3" />
                              <span>1-Page அச்சு</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ======================================================== */}
          {/* SIMPLIFIED ABSENT STUDENTS TABLE ACCORDING TO GS CRITERIA */}
          {/* User: "வராத மாணவர்களின் பெயர், வராத நாட்களின் எண்ணிக்கை, நடைபெற்ற பாடசாலை நாட்களின் எண்ணிக்கை ஆகியவற்றை மட்டும் காட்டினால் போதும். அந்த விடயங்களை மட்டும் பிரிண்ட் பண்ணினால் போதும்." */}
          {/* ======================================================== */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <UserX className="w-4 h-4 text-rose-600" />
                  <span>
                    வராத மாணவர்கள் பட்டியல் ({gsFilteredStudents.length} மாணவர்கள்)
                  </span>
                </span>
                <p className="text-xs text-slate-500 mt-0.5">
                  GS பிரிவு: <strong>{currentSelectedGS ? `${currentSelectedGS.code} - ${currentSelectedGS.name}` : 'அனைத்து பிரிவுகளும்'}</strong> | காலப்பகுதி: <strong>{formattedRangeLabel}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded border border-slate-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>CSV தரவிறக்கு</span>
                </button>
                <button
                  onClick={() => handleOpenGSSinglePagePrint(currentSelectedGS || undefined)}
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg shadow-2xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>🖨️ 1-Page அச்சிடுக</span>
                </button>
              </div>
            </div>

            {gsFilteredStudents.length === 0 ? (
              <div className="p-8 text-center text-slate-600 text-sm">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <div className="font-bold text-slate-900">
                  இக்காலப்பகுதியில் இப்பிரிவில் வராத மாணவர்கள் எவரும் இல்லை!
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {currentSelectedGS ? `${currentSelectedGS.code} - ${currentSelectedGS.name}` : ''} பிரிவைச் சேர்ந்த அனைத்து மாணவர்களும் பாடசாலைக்குத் திருப்திகரமாக வருகை தந்துள்ளனர்.
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200 font-bold">
                      <th className="p-3 text-center w-12">இல.</th>
                      <th className="p-3">வராத மாணவர் பெயர்</th>
                      <th className="p-3 text-center w-20">வகுப்பு</th>
                      <th className="p-3">முகவரி</th>
                      <th className="p-3 text-center w-28">தொடர்பு எண்</th>
                      <th className="p-3 text-center w-36 font-bold text-slate-800">
                        நடைபெற்ற நாட்கள்
                      </th>
                      <th className="p-3 text-center w-32 font-black text-rose-700">
                        வராத நாட்கள்
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {gsFilteredStudents.map(({ student, stats }, index) => {
                      return (
                        <tr
                          key={student.id}
                          className={`hover:bg-slate-50 transition ${
                            index % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'
                          }`}
                        >
                          <td className="p-3 text-center font-mono font-bold text-slate-600">
                            {index + 1}
                          </td>
                          <td className="p-3 font-bold text-slate-950">
                            <div className="flex items-center gap-2">
                              <span>{student.name}</span>
                              {student.indexNumber && (
                                <span className="font-mono text-[10px] text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded">
                                  {student.indexNumber}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-center font-semibold text-slate-700">
                            {student.grade}
                          </td>
                          <td className="p-3 text-slate-700">
                            {student.address || '-'}
                          </td>
                          <td className="p-3 text-center font-mono text-slate-800">
                            {student.phone || '-'}
                          </td>
                          <td className="p-3 text-center font-mono font-bold text-slate-900 text-sm">
                            {stats.totalDays}
                          </td>
                          <td className="p-3 text-center font-mono font-black text-rose-700 text-sm">
                            <span className="bg-rose-50 text-rose-700 px-2.5 py-1 rounded-md border border-rose-200">
                              {stats.absentDays} நாட்கள்
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* OFFICIAL PRINCIPAL AUTHENTICATION BANNER WITH SEAL */}
      {/* ======================================================== */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-[11px] font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">
            உத்தியோகபூர்வ அங்கீகாரம் (Official Authentication)
          </span>
          <h4 className="text-sm font-bold text-slate-900">
            {schoolInfo.nameTamil} - அதிபர் ஒப்புதல் & இறப்பர் முத்திரை
          </h4>
          <p className="text-xs text-slate-500 max-w-md">
            அனைத்து அறிக்கைகளும் பாடசாலை அதிபரால் சரிபார்க்கப்பட்டு உத்தியோகபூர்வமாக உறுதிப்படுத்தப்பட்டு அச்சிடப்படுகின்றன.
          </p>
          <div className="pt-2 flex items-center gap-2 justify-center sm:justify-start">
            <button
              onClick={openGeneralPrintModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-2xs transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>பாடசாலை பொது அச்சு அறிக்கை</span>
            </button>
            <button
              onClick={openGSPrintModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold shadow-2xs transition"
            >
              <Building className="w-3.5 h-3.5" />
              <span>GS பிரிவு உத்தியோகபூர்வ அறிக்கை</span>
            </button>
          </div>
        </div>
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-2xs shrink-0">
          <PrincipalSeal />
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. DEDICATED SINGLE-PAGE GS DIVISION PRINT REPORT */}
      {/* (User: "அந்த இனம் காணப்பட்ட மாணவர்களின் விவரம், எந்த ஜிஎஸ் பிரிவு மற்றும் அதுக்குள்ள அதிகாரி ஒப்பம் ஆகிய விஷயங்களை மட்டும் ஒரு பேஜ்ல பிரிண்ட் பண்ணக்கூடிய மாதிரி வரணும்") */}
      {/* ======================================================== */}
      {showGSSinglePageModal && targetGSDivisionForPrint && (
        <GSSinglePagePrintReport
          schoolInfo={schoolInfo}
          gsDivision={targetGSDivisionForPrint}
          dateRange={formattedRangeLabel}
          identifiedCriteria={currentCriteriaLabel}
          students={targetGSDivisionStudents}
          onClose={() => setShowGSSinglePageModal(false)}
        />
      )}

      {/* ======================================================== */}
      {/* 2. GENERAL OFFICIAL PRINT REPORT MODAL PREVIEW */}
      {/* ======================================================== */}
      {showPrintModal && (
        <OfficialPrintReport
          schoolInfo={schoolInfo}
          title={
            printIsGSReport
              ? 'கிராம அலுவலர் (GS) பிரிவு வாரியான மாணவர் இடைவிலகல் / வரவின்மை கண்காணிப்பு அறிக்கை'
              : 'மாணவர் உத்தியோகபூர்வ வரவுப் பதிவேட்டு அறிக்கை'
          }
          subtitle={
            printIsGSReport
              ? 'பிரதேச செயலகம் மற்றும் கிராம அலுவலர் தொடர் நடவடிக்கைகளுக்கான உத்தியோகபூர்வ சமர்ப்பிப்பு'
              : 'கிளிபரந்தன் அ.த.க பாடசாலை - அரச கல்வி அமைச்சு அறிக்கை வடிவம்'
          }
          grade={printGrade === 'all' ? undefined : printGrade}
          dateRange={formattedRangeLabel}
          isGSReport={printIsGSReport}
          gsDivisionName={currentSelectedGS ? `${currentSelectedGS.code} - ${currentSelectedGS.name}` : undefined}
          officerName={currentSelectedGS?.officerName}
          officerPhone={currentSelectedGS?.officerPhone}
          studentsData={printableStudents}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
};
