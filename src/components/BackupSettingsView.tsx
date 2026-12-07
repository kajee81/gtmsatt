import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import {
  Smartphone,
  Download,
  Upload,
  RefreshCw,
  School,
  Shield,
  HelpCircle,
  Check,
  AlertTriangle,
  ArrowRight,
  Edit,
  Save,
  X,
  Phone,
  MapPin,
  FileCheck,
} from 'lucide-react';
import schoolCrest from '../assets/images/school_crest_real_1790691315810.jpg';
import { PrincipalSeal } from './PrincipalSeal';

export const BackupSettingsView: React.FC = () => {
  const {
    schoolInfo,
    updateSchoolInfo,
    students,
    teachers,
    gsDivisions,
    attendanceRecords,
    exportDatabaseJson,
    importDatabaseJson,
    resetToDefaultData,
    language,
  } = useSchool();
  const t = translations[language];

  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(
    null
  );

  // Edit School Profile Modal
  const [isEditingSchool, setIsEditingSchool] = useState(false);
  const [schoolName, setSchoolName] = useState(schoolInfo.nameTamil);
  const [censusNo, setCensusNo] = useState(schoolInfo.censusNumber);
  const [division, setDivision] = useState(schoolInfo.division);
  const [zone, setZone] = useState(schoolInfo.zone);
  const [gsDivision, setGsDivision] = useState(schoolInfo.gsDivision);
  const [gsOfficerName, setGsOfficerName] = useState(schoolInfo.gsOfficerName || '');
  const [gsOfficerPhone, setGsOfficerPhone] = useState(schoolInfo.gsOfficerPhone || '');
  const [phone, setPhone] = useState(schoolInfo.phone);
  const [principalName, setPrincipalName] = useState(schoolInfo.principalName);
  const [address, setAddress] = useState(schoolInfo.address);

  const handleSaveSchoolInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolInfo({
      ...schoolInfo,
      nameTamil: schoolName.trim(),
      shortName: schoolName.trim(),
      censusNumber: censusNo.trim(),
      division: division.trim(),
      zone: zone.trim(),
      gsDivision: gsDivision.trim(),
      gsOfficerName: gsOfficerName.trim(),
      gsOfficerPhone: gsOfficerPhone.trim(),
      phone: phone.trim(),
      principalName: principalName.trim(),
      address: address.trim(),
    });
    setIsEditingSchool(false);
    setMessage({ text: 'பாடசாலை விபரங்கள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!', type: 'success' });
    setTimeout(() => setMessage(null), 3500);
  };

  const handleExport = () => {
    const jsonStr = exportDatabaseJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Kiliparanthan_Attendance_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ text: 'முழுத் தரவு காப்புநகல் (Backup) வெற்றிகரமாக தரவிறக்கப்பட்டது!', type: 'success' });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDatabaseJson(content);
        if (success) {
          setMessage({ text: 'காப்புநகல் வெற்றிகரமாக மீட்டெடுக்கப்பட்டது!', type: 'success' });
        } else {
          setMessage({ text: 'கோப்பை வாசிப்பதில் பிழை ஏற்பட்டது. சரியான JSON கோப்பைத் தெரிவு செய்க.', type: 'error' });
        }
        setTimeout(() => setMessage(null), 4000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (
      window.confirm(
        'எச்சரிக்கை: நீங்கள் உள்ளிட்ட அனைத்து விபரங்களும் நீக்கப்பட்டு மாதிரித் தரவுகளுக்கு மீட்டமைக்கப்படும். தொடரவா?'
      )
    ) {
      resetToDefaultData();
      setMessage({ text: 'மாதிரித் தரவுகளுக்கு வெற்றிகரமாக மீட்டமைக்கப்பட்டது.', type: 'success' });
      setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* Toast Message */}
      {message && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-600 text-white'
              : 'bg-rose-600 text-white'
          }`}
        >
          {message.type === 'success' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Android Phone App Guide Card (Crucial for user request) */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-blue-800">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-amber-400 text-slate-950 rounded-2xl shrink-0 shadow">
            <Smartphone className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold">
              ஆண்ட்ராய்ட் (Android) போனில் ஒரு ஆப்பாகப் பயன்படுத்துவது எப்படி?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">
              இந்த செயலியை இணைய இணைப்பு (Offline) இன்றி போனில் ஒரு சாதாரண செயலி (PWA App) போன்று பயன்படுத்தலாம்.
            </p>
          </div>
        </div>

        {/* Step-by-Step Installation Cards */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-xl border border-white/10 text-xs space-y-1">
            <div className="font-bold text-amber-300 text-sm">படி 1: Chrome உலாவி</div>
            <p className="text-slate-200">
              உங்கள் ஆண்ட்ராய்ட் போனில் Chrome உலாவியில் இந்த பக்கத்தைத் திறக்கவும்.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-xl border border-white/10 text-xs space-y-1">
            <div className="font-bold text-amber-300 text-sm">படி 2: மெனு தெரிவு</div>
            <p className="text-slate-200">
              வலது மேல் மூலையிலுள்ள 3 புள்ளிகள் <strong>(⋮)</strong> ஐ அழுத்தவும்.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-xl border border-white/10 text-xs space-y-1">
            <div className="font-bold text-amber-300 text-sm">படி 3: முகப்புத் திரையில் சேர்</div>
            <p className="text-slate-200">
              <strong>"Add to Home screen"</strong> அல்லது <strong>"Install App"</strong> என்பதைத் தொடவும்.
            </p>
          </div>
        </div>
      </div>

      {/* School Information Profile */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <img
              src={schoolCrest}
              alt="School Crest"
              className="w-13 h-13 object-contain rounded-full border border-slate-200 shadow-xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  {schoolInfo.nameTamil}
                </h3>
                <span className="text-[10px] font-bold text-amber-950 bg-amber-400 px-1.5 py-0.5 rounded">
                  யாவர்க்கும் கல்வி
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {schoolInfo.division} - {schoolInfo.zone} · தொகை மதிப்பீட்டு இலக்கம்: <span className="font-bold font-mono text-blue-900">{schoolInfo.censusNumber}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setSchoolName(schoolInfo.nameTamil);
              setCensusNo(schoolInfo.censusNumber);
              setDivision(schoolInfo.division);
              setZone(schoolInfo.zone);
              setGsDivision(schoolInfo.gsDivision);
              setPhone(schoolInfo.phone);
              setPrincipalName(schoolInfo.principalName);
              setAddress(schoolInfo.address);
              setIsEditingSchool(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 transition"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>பாடசாலை விபரம் திருத்து</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs text-slate-700">
          <div className="p-2.5 bg-slate-50 rounded-lg">
            <span className="text-slate-400 block font-semibold">தொகை மதிப்பீட்டு இலக்கம்:</span>
            <span className="font-bold text-blue-950 text-sm font-mono">{schoolInfo.censusNumber}</span>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg">
            <span className="text-slate-400 block font-semibold">கோட்டம் & வலயம்:</span>
            <span className="font-semibold text-slate-800">{schoolInfo.division} - {schoolInfo.zone}</span>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg">
            <span className="text-slate-400 block font-semibold">பாடசாலையின் GS பிரிவு:</span>
            <span className="font-bold text-slate-800">{schoolInfo.gsDivision}</span>
            {schoolInfo.gsOfficerName && (
              <div className="mt-1 pt-1 border-t border-slate-200/60 text-[11px] text-slate-600">
                <span>அலுவலர்: <strong>{schoolInfo.gsOfficerName}</strong></span>
                {schoolInfo.gsOfficerPhone && (
                  <span className="ml-2 font-mono text-emerald-700">☎ {schoolInfo.gsOfficerPhone}</span>
                )}
              </div>
            )}
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg">
            <span className="text-slate-400 block font-semibold">அதிபர் விபரம்:</span>
            <span className="font-bold text-slate-900">{schoolInfo.principalName}</span>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg">
            <span className="text-slate-400 block font-semibold">பாடசாலை தொலைபேசி:</span>
            <a href={`tel:${schoolInfo.phone}`} className="font-mono font-bold text-emerald-800 hover:underline">
              ☎ {schoolInfo.phone}
            </a>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg">
            <span className="text-slate-400 block font-semibold">முகவரி:</span>
            <span>{schoolInfo.address}</span>
          </div>
        </div>

        {/* Attached Principal Seal & Signature Display Card */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/60 p-4 rounded-xl">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>இணைக்கப்பட்ட உத்தியோகபூர்வ அதிபர் முத்திரை & கையொப்பம்</span>
            </div>
            <p className="text-[11px] text-slate-500 max-w-md">
              அனைத்து மாணவர் வரவு அறிக்கைகள், அச்சுப் படிவங்கள் மற்றும் சான்றிதழ்களில் தானாகவே இந்த உத்தியோகபூர்வ கையொப்பமும் இறப்பர் முத்திரையும் இடம்பெறும்.
            </p>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
            <PrincipalSeal />
          </div>
        </div>
      </div>

      {/* Backup and Restore Controls */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-5 space-y-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">
            தரவு காப்புநகல் & பாதுகாப்பு (Backup & Restore)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            உங்கள் போனில் பதியப்படும் மாணவர் விபரங்கள் மற்றும் வரவுகளை காப்புநகல் எடுத்து பாதுகாத்துக் கொள்ளலாம்.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Export Button */}
          <button
            onClick={handleExport}
            className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl text-left transition flex flex-col justify-between space-y-2 group"
          >
            <div className="p-2 bg-blue-100 text-blue-900 rounded-lg w-fit group-hover:bg-blue-200">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">காப்புநகல் பதிவிறக்கு</div>
              <div className="text-xs text-slate-500 mt-0.5">
                மாணவர் விபரங்கள் மற்றும் அனைத்து வரவுகளையும் JSON கோப்பாகப் பெற
              </div>
            </div>
          </button>

          {/* Import Button */}
          <label className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl text-left transition flex flex-col justify-between space-y-2 cursor-pointer group">
            <div className="p-2 bg-emerald-100 text-emerald-900 rounded-lg w-fit group-hover:bg-emerald-200">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">காப்புநகலை உள்ளிடு</div>
              <div className="text-xs text-slate-500 mt-0.5">
                முன்பு சேமித்த JSON கோப்பைத் தெரிவு செய்து மீளமைக்க
              </div>
            </div>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="p-4 bg-rose-50/50 hover:bg-rose-50 border border-rose-200 rounded-xl text-left transition flex flex-col justify-between space-y-2 group"
          >
            <div className="p-2 bg-rose-100 text-rose-900 rounded-lg w-fit group-hover:bg-rose-200">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-rose-950 text-sm">முழுத் தரவுகளையும் அழிக்க (Clear All)</div>
              <div className="text-xs text-rose-700/80 mt-0.5">
                மாணவர்கள், ஆசிரியர்கள், GS பிரிவுகள், வரவுகளை முழுமையாக நீக்க
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Edit School Profile Modal */}
      {isEditingSchool && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                பாடசாலை விபரங்களைத் திருத்து (Edit School Profile)
              </h3>
              <button
                onClick={() => setIsEditingSchool(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSchoolInfo} className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  பாடசாலைப் பெயர் (தமிழ்) *
                </label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    தொகை மதிப்பீட்டு இலக்கம் (Census No) *
                  </label>
                  <input
                    type="text"
                    required
                    value={censusNo}
                    onChange={(e) => setCensusNo(e.target.value)}
                    placeholder="10063"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    பாடசாலையின் GS பிரிவு *
                  </label>
                  <input
                    type="text"
                    required
                    value={gsDivision}
                    onChange={(e) => setGsDivision(e.target.value)}
                    placeholder="KN/44 பரந்தன்"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* GS Officer Details */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    கிராம அலுவலர் பெயர் (GS Officer)
                  </label>
                  <input
                    type="text"
                    value={gsOfficerName}
                    onChange={(e) => setGsOfficerName(e.target.value)}
                    placeholder="GS அலுவலர் பெயர்"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    அவரின் தொலைபேசி (GS Phone)
                  </label>
                  <input
                    type="tel"
                    value={gsOfficerPhone}
                    onChange={(e) => setGsOfficerPhone(e.target.value)}
                    placeholder="077-XXXXXXX"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-600 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    கோட்டம் (Division) *
                  </label>
                  <input
                    type="text"
                    required
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    placeholder="கண்டாவளைக் கோட்டம்"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    கல்வி வலயம் (Zone) *
                  </label>
                  <input
                    type="text"
                    required
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    placeholder="கிளிநொச்சி வடக்கு வலயம்"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    அதிபர் பெயர் (Principal) *
                  </label>
                  <input
                    type="text"
                    required
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    placeholder="M. KAJEEPAN"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    பாடசாலை தொலைபேசி (Phone) *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="021-228-5432"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  பாடசாலை முகவரி
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="பரந்தன், கிளிநொச்சி"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingSchool(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  ரத்து
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition shadow-xs"
                >
                  சேமிக்கவும்
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
