import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import { Student } from '../types';
import { GRADES_LIST } from '../data/initialData';
import {
  UserPlus,
  Search,
  Filter,
  Edit,
  Trash2,
  PhoneCall,
  MapPin,
  GraduationCap,
  Calendar,
  X,
  Check,
  Percent,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

export const StudentsView: React.FC = () => {
  const {
    students,
    teachers,
    gsDivisions,
    addStudent,
    updateStudent,
    deleteStudent,
    addGSDivision,
    getStudentAttendanceStats,
    language,
    setActiveTab,
  } = useSchool();
  const t = translations[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>('all');
  const [selectedGSFilter, setSelectedGSFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedStudentForDetail, setSelectedStudentForDetail] = useState<Student | null>(null);

  // Form State
  const [formIndexNumber, setFormIndexNumber] = useState('');
  const [formName, setFormName] = useState('');
  const [formParentName, setFormParentName] = useState('');
  const [formGrade, setFormGrade] = useState(GRADES_LIST[0]);
  const [formClassTeacher, setFormClassTeacher] = useState('');
  const [formGSDivisionId, setFormGSDivisionId] = useState('');
  const [newGSInput, setNewGSInput] = useState('');
  const [isAddingCustomGS, setIsAddingCustomGS] = useState(false);
  const [formGender, setFormGender] = useState<'male' | 'female'>('male');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');

  // Whenever formGrade changes in the form, automatically suggest the assigned teacher
  const handleGradeChangeInForm = (grade: string) => {
    setFormGrade(grade);
    const assigned = teachers.find((tch) => tch.gradeAssigned === grade);
    if (assigned) {
      setFormClassTeacher(assigned.name);
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    const nextNum = String(students.length + 1).padStart(3, '0');
    setFormIndexNumber(`KP/2026/${nextNum}`);
    setFormName('');
    setFormParentName('');
    const defaultGrade = GRADES_LIST[0];
    setFormGrade(defaultGrade);
    const firstAssigned = teachers.find((tch) => tch.gradeAssigned === defaultGrade);
    setFormClassTeacher(firstAssigned ? firstAssigned.name : (teachers[0]?.name || ''));
    setFormGSDivisionId(gsDivisions[0]?.id || '');
    setNewGSInput('');
    setIsAddingCustomGS(false);
    setFormGender('male');
    setFormPhone('');
    setFormAddress('');
    setIsModalOpen(true);
  };

  const openEditModal = (st: Student) => {
    setEditingStudent(st);
    setFormIndexNumber(st.indexNumber);
    setFormName(st.name);
    setFormParentName(st.parentName);
    setFormGrade(st.grade);
    setFormClassTeacher(st.classTeacher);
    setFormGSDivisionId(st.gsDivisionId);
    setNewGSInput('');
    setIsAddingCustomGS(false);
    setFormGender(st.gender);
    setFormPhone(st.phone);
    setFormAddress(st.address || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formIndexNumber.trim() || !formName.trim() || !formParentName.trim()) return;

    let targetGSId = formGSDivisionId;

    // If custom GS division was entered, add it automatically
    if (isAddingCustomGS && newGSInput.trim()) {
      const customCode = `KN/${String(gsDivisions.length + 1).padStart(2, '0')}`;
      const newDivision = {
        code: customCode,
        name: newGSInput.trim(),
        zone: 'கந்தாவளை',
      };
      addGSDivision(newDivision);
      // fallback matching by name
      targetGSId = `custom-${newGSInput.trim()}`;
    }

    if (editingStudent) {
      updateStudent({
        ...editingStudent,
        indexNumber: formIndexNumber.trim(),
        name: formName.trim(),
        parentName: formParentName.trim(),
        grade: formGrade,
        classTeacher: formClassTeacher.trim(),
        gsDivisionId: targetGSId,
        gender: formGender,
        phone: formPhone.trim(),
        address: formAddress.trim(),
      });
    } else {
      addStudent({
        indexNumber: formIndexNumber.trim(),
        name: formName.trim(),
        parentName: formParentName.trim(),
        grade: formGrade,
        classTeacher: formClassTeacher.trim(),
        gsDivisionId: targetGSId,
        gender: formGender,
        phone: formPhone.trim(),
        address: formAddress.trim(),
      });
    }
    setIsModalOpen(false);
  };

  // Filtered Students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (!s.active) return false;
      if (selectedGradeFilter !== 'all' && s.grade !== selectedGradeFilter) return false;
      if (selectedGSFilter !== 'all' && s.gsDivisionId !== selectedGSFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = s.name.toLowerCase().includes(q);
        const matchesIndex = s.indexNumber.toLowerCase().includes(q);
        const matchesParent = s.parentName.toLowerCase().includes(q);
        if (!matchesName && !matchesIndex && !matchesParent) return false;
      }
      return true;
    });
  }, [students, selectedGradeFilter, selectedGSFilter, searchQuery]);

  const getGSName = (id: string) => {
    const found = gsDivisions.find((g) => g.id === id);
    return found ? found.name : 'குறிப்பிடப்படவில்லை';
  };

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* Workflow Guidance Notice (Teachers & GS Divisions First) */}
      {(teachers.length === 0 || gsDivisions.length === 0) && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-amber-400 text-slate-950 rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                </span>
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  மாணவர்கள் உள்ளீடு செய்வதற்கு முன் கவனிக்க வேண்டியவை (முன்னுரிமை படிமுறை)
                </h3>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed max-w-2xl">
                மாணவர்களைப் பதிவு செய்யும் போது அவர்களின் <strong>வகுப்பு ஆசிரியர் பெயர்</strong> மற்றும் <strong>GS பிரிவு</strong> ஆகியவற்றை கீழ்தோன்றும் பட்டியலில் (Dropdown list) இருந்து நேரடியாகத் தெரிவு செய்ய வேண்டும். எனவே முதலாவதாக ஆசிரியர்களையும், GS பிரிவுகளையும் உள்ளிடவும்.
              </p>
            </div>

            {/* Quick Step Action Buttons */}
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => setActiveTab('teachers')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs ${
                  teachers.length > 0
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-blue-900 text-white hover:bg-blue-800'
                }`}
              >
                <span>1. ஆசிரியர்கள் ({teachers.length})</span>
                {teachers.length > 0 ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('gs_divisions')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs ${
                  gsDivisions.length > 0
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-blue-900 text-white hover:bg-blue-800'
                }`}
              >
                <span>2. GS பிரிவுகள் ({gsDivisions.length})</span>
                {gsDivisions.length > 0 ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Action & Search Bar */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Title & Total Count */}
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>{t.studentDirectory}</span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-blue-100 text-blue-900 rounded-full">
                {students.length} மாணவர்கள்
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              சுட்டெண், வகுப்பு ஆசிரியர் பெயர் மற்றும் GS டிவிஷன் விபரங்கள்
            </p>
          </div>

          {/* Add Student Button */}
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-sm font-semibold shadow-xs transition active:scale-95 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.addStudentBtn}</span>
          </button>

        </div>

        {/* Search & Filter Controls */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              placeholder={t.searchStudentPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          {/* Grade Filter */}
          <div className="relative">
            <select
              value={selectedGradeFilter}
              onChange={(e) => setSelectedGradeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
            >
              <option value="all">அனைத்து வகுப்புகளும் (All Grades)</option>
              {GRADES_LIST.map((gr) => (
                <option key={gr} value={gr}>
                  {gr}
                </option>
              ))}
            </select>
          </div>

          {/* GS Division Filter */}
          <div className="relative">
            <select
              value={selectedGSFilter}
              onChange={(e) => setSelectedGSFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
            >
              <option value="all">அனைத்து GS பிரிவுகளும் (All GS Divisions)</option>
              {gsDivisions.map((gs) => (
                <option key={gs.id} value={gs.id}>
                  {gs.code} - {gs.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Student Cards Grid (Mobile friendly & Desktop responsive) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredStudents.map((st) => {
          const stats = getStudentAttendanceStats(st.id);
          const isLow = stats.percentage < 75;
          const isModerate = stats.percentage >= 75 && stats.percentage < 85;

          return (
            <div
              key={st.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header: Index, Grade, Attendance badge */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">
                      {st.indexNumber}
                    </span>
                    <span className="ml-2 text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {st.grade}
                    </span>
                  </div>

                  {/* Attendance Percentage Indicator */}
                  <div
                    className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                      isLow
                        ? 'bg-rose-100 text-rose-800'
                        : isModerate
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                    title={`மொத்த நாட்கள்: ${stats.totalDays}, வந்தவை: ${stats.presentDays}`}
                  >
                    <Percent className="w-3 h-3" />
                    <span>{stats.percentage}%</span>
                  </div>
                </div>

                {/* Name */}
                <h3 className="text-base font-bold text-slate-900 mt-2">
                  {st.name}
                </h3>

                {/* Details list */}
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-semibold">பெற்றோர்:</span>
                    <span className="truncate">{st.parentName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-semibold">வகுப்பு ஆசிரியர்:</span>
                    <span className="text-blue-900 font-medium truncate">{st.classTeacher}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-slate-700">{getGSName(st.gsDivisionId)}</span>
                  </div>
                  {st.phone && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <PhoneCall className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <a href={`tel:${st.phone}`} className="text-emerald-700 hover:underline font-mono">
                        {st.phone}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForDetail(st)}
                  className="text-xs text-blue-700 font-semibold hover:underline"
                >
                  வரவு விபரம் காண்க
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(st)}
                    className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                    title={t.editStudent}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`${st.name} மாணவரின் விபரத்தை நீக்க விரும்புகிறீர்களா?`)) {
                        deleteStudent(st.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="நீக்குக"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {students.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 sm:p-10 text-center border border-slate-200 shadow-xs max-w-xl mx-auto space-y-4 my-6">
          <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center mx-auto">
            <UserPlus className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              மாணவர் பதிவேடு புதிய பதிவுகளுக்கு தயார்!
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              மாணவர்களை உள்ளீடு செய்வதற்கு முன் <strong>ஆசிரியர்களையும், GS பிரிவுகளையும்</strong> முதலில் உள்ளிடுவது பரிந்துரைக்கப்படுகிறது. அதன் பின் மாணவர்கள் உள்ளிடும் போது ஆசிரியர்களும் GS பிரிவுகளும் டிராப் டவுன் பட்டியலில் கிடைக்கும்.
            </p>
          </div>

          {/* Quick Guidance Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left text-xs pt-1">
            <div
              onClick={() => setActiveTab('teachers')}
              className="p-3 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50 cursor-pointer transition flex items-center justify-between"
            >
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase">படி 1</span>
                <div className="font-bold text-slate-900">ஆசிரியர்கள் உள்ளீடு</div>
                <div className="text-[11px] text-slate-500">
                  {teachers.length > 0 ? `✅ ${teachers.length} ஆசிரியர்கள் தயார்` : 'ஆசிரியர்கள் சேர்க்க'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-900" />
            </div>

            <div
              onClick={() => setActiveTab('gs_divisions')}
              className="p-3 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50 cursor-pointer transition flex items-center justify-between"
            >
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase">படி 2</span>
                <div className="font-bold text-slate-900">GS பிரிவுகள் உள்ளீடு</div>
                <div className="text-[11px] text-slate-500">
                  {gsDivisions.length > 0 ? `✅ ${gsDivisions.length} பிரிவுகள் தயார்` : 'GS பிரிவுகள் சேர்க்க'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-900" />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-sm font-bold shadow-xs transition active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>மாணவரைப் பதிவு செய்க (Add Student)</span>
            </button>
          </div>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-slate-200 text-slate-500 text-sm">
          தேடலுக்குரிய மாணவர்கள் எவரும் கிடைக்கவில்லை.
        </div>
      ) : null}

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingStudent ? t.editStudent : t.addStudentBtn}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              
              {/* Row 1: Index Number & Gender */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.indexNo} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formIndexNumber}
                    onChange={(e) => setFormIndexNumber(e.target.value)}
                    placeholder="KP/2026/001"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.gender}
                  </label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as 'male' | 'female')}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="male">{t.male}</option>
                    <option value="female">{t.female}</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Student Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.studentName} *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="எ.கா: க. விதுஷன் (K. Vithushan)"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              {/* Row 3: Parents Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.parentName} *
                </label>
                <input
                  type="text"
                  required
                  value={formParentName}
                  onChange={(e) => setFormParentName(e.target.value)}
                  placeholder="எ.கா: கந்தசாமி & வசந்தா"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              {/* Row 4: Grade and Class Teacher */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.selectGrade} *
                  </label>
                  <select
                    value={formGrade}
                    onChange={(e) => handleGradeChangeInForm(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none font-medium"
                  >
                    {GRADES_LIST.map((gr) => (
                      <option key={gr} value={gr}>
                        {gr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Class Teacher Dropdown */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.classTeacherLabel} (டிராப் டவுன்) *
                    </label>
                    {teachers.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsModalOpen(false);
                          setActiveTab('teachers');
                        }}
                        className="text-[11px] text-blue-700 font-bold hover:underline flex items-center gap-0.5"
                      >
                        <span>+ ஆசிரியர் சேர்க்க</span>
                      </button>
                    )}
                  </div>

                  {teachers.length > 0 ? (
                    <select
                      required
                      value={formClassTeacher}
                      onChange={(e) => {
                        const selectedTeacherName = e.target.value;
                        setFormClassTeacher(selectedTeacherName);
                        // If this teacher has an assigned grade, suggest it
                        const matched = teachers.find((tch) => tch.name === selectedTeacherName);
                        if (matched?.gradeAssigned) {
                          setFormGrade(matched.gradeAssigned);
                        }
                      }}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none font-medium"
                    >
                      <option value="">-- வகுப்பு ஆசிரியரைத் தெரிவு செய்க --</option>
                      {teachers.map((tch) => (
                        <option key={tch.id} value={tch.name}>
                          {tch.name} ({tch.gradeAssigned})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="space-y-1">
                      <input
                        type="text"
                        required
                        value={formClassTeacher}
                        onChange={(e) => setFormClassTeacher(e.target.value)}
                        placeholder="வகுப்பு ஆசிரியர் பெயர் உள்ளிடு"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-amber-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                      />
                      <p className="text-[11px] text-amber-700 font-medium">
                        ⚠️ ஆசிரியர்கள் இதுவரை சேர்க்கப்படவில்லை. ஆசிரியர்கள் பகுதியில் ஆசிரியர்களை முதலில் உள்ளிடவும்.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 5: GS Division Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    கிராம அலுவலர் (GS) பிரிவு (டிராப் டவுன்) *
                  </label>
                  {gsDivisions.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsModalOpen(false);
                        setActiveTab('gs_divisions');
                      }}
                      className="text-[11px] text-blue-700 font-bold hover:underline flex items-center gap-0.5"
                    >
                      + GS பிரிவு சேர்க்க
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomGS(!isAddingCustomGS)}
                      className="text-[11px] text-blue-700 hover:underline font-medium"
                    >
                      {isAddingCustomGS ? 'பட்டியலிலிருந்து தெரிவு செய்' : '+ புதிய GS பிரிவு உள்ளிடு'}
                    </button>
                  )}
                </div>

                {gsDivisions.length === 0 ? (
                  <div className="space-y-1">
                    <input
                      type="text"
                      required
                      value={newGSInput}
                      onChange={(e) => setNewGSInput(e.target.value)}
                      placeholder="எ.கா: KN/44 பரந்தன்"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-amber-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                    <p className="text-[11px] text-amber-700 font-medium">
                      ⚠️ GS பிரிவுகள் இதுவரை சேர்க்கப்படவில்லை. GS பிரிவுகள் பகுதியில் முதலில் சேர்க்கவும்.
                    </p>
                  </div>
                ) : isAddingCustomGS ? (
                  <div className="space-y-1">
                    <input
                      type="text"
                      required
                      value={newGSInput}
                      onChange={(e) => setNewGSInput(e.target.value)}
                      placeholder="எ.கா: KN/44 பரந்தன் அல்லது குமரபுரம்"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                    <p className="text-[11px] text-slate-500">
                      * புதிய GS பிரிவு பெயர் தானாகவே சேமிக்கப்படும்
                    </p>
                  </div>
                ) : (
                  <select
                    required
                    value={formGSDivisionId}
                    onChange={(e) => setFormGSDivisionId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none font-medium"
                  >
                    <option value="">-- GS பிரிவைத் தெரிவு செய்க --</option>
                    {gsDivisions.map((gs) => (
                      <option key={gs.id} value={gs.id}>
                        {gs.code} - {gs.name} {gs.officerName ? `(அலுவலர்: ${gs.officerName})` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Row 6: Phone & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.phone}
                  </label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="077-XXXXXXX"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.address}
                  </label>
                  <input
                    type="text"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="எ.கா: பிரதான வீதி, பரந்தன்"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  ரத்து செய்க
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition shadow-xs"
                >
                  {editingStudent ? 'சேமிக்கவும்' : 'பதிவு செய்க'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Detail Modal (Attendance Record Profile) */}
      {selectedStudentForDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-blue-950 text-white p-4 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs bg-blue-800 px-2 py-0.5 rounded text-amber-300">
                  {selectedStudentForDetail.indexNumber}
                </span>
                <h3 className="text-base font-bold mt-1">
                  {selectedStudentForDetail.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedStudentForDetail(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Content */}
            <div className="p-4 space-y-4">
              {(() => {
                const stats = getStudentAttendanceStats(selectedStudentForDetail.id);
                return (
                  <div>
                    {/* Big Percentage Card */}
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex items-center justify-around text-center">
                      <div>
                        <div className="text-2xl font-bold text-blue-950">
                          {stats.percentage}%
                        </div>
                        <div className="text-[11px] text-slate-500 font-semibold uppercase">வருகை வீதம்</div>
                      </div>
                      <div className="h-8 w-px bg-slate-200" />
                      <div>
                        <div className="text-2xl font-bold text-emerald-700">
                          {stats.presentDays}
                        </div>
                        <div className="text-[11px] text-slate-500 font-semibold uppercase">வந்த நாட்கள்</div>
                      </div>
                      <div className="h-8 w-px bg-slate-200" />
                      <div>
                        <div className="text-2xl font-bold text-rose-700">
                          {stats.absentDays}
                        </div>
                        <div className="text-[11px] text-slate-500 font-semibold uppercase">வராத நாட்கள்</div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-slate-700">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">வகுப்பு:</span>
                        <span className="font-bold">{selectedStudentForDetail.grade}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">வகுப்பு ஆசிரியர்:</span>
                        <span className="font-semibold text-blue-900">{selectedStudentForDetail.classTeacher}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">பெற்றோர்:</span>
                        <span>{selectedStudentForDetail.parentName}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">GS பிரிவு:</span>
                        <span>{getGSName(selectedStudentForDetail.gsDivisionId)}</span>
                      </div>
                      {selectedStudentForDetail.phone && (
                        <div className="flex justify-between py-1 border-b border-slate-100 items-center">
                          <span className="text-slate-500">தொலைபேசி:</span>
                          <a
                            href={`tel:${selectedStudentForDetail.phone}`}
                            className="inline-flex items-center gap-1 font-mono text-emerald-700 font-bold"
                          >
                            <PhoneCall className="w-3 h-3" />
                            {selectedStudentForDetail.phone}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 text-right">
              <button
                onClick={() => setSelectedStudentForDetail(null)}
                className="px-4 py-1.5 bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-300"
              >
                மூடுக
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
