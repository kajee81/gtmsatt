import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import {
  Calendar,
  School,
  Smartphone,
  Globe,
  ShieldCheck,
  Monitor,
  RefreshCw,
} from 'lucide-react';
import schoolCrest from '../assets/images/school_crest_real_1790691315810.jpg';

export const Header: React.FC = () => {
  const {
    schoolInfo,
    language,
    setLanguage,
    setActiveTab,
    userRole,
    setUserRole,
    isSyncing,
    syncNow,
  } = useSchool();
  const t = translations[language];

  const todayFormatted = new Intl.DateTimeFormat(language === 'ta' ? 'ta-LK' : 'en-LK', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5">
        <div className="flex items-center justify-between gap-3">
          
          {/* Logo & School Name */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src={schoolCrest}
                alt="கிளி/பரந்தன் அ.த.க பாடசாலை உத்தியோகபூர்வ இலச்சினை"
                className="w-13 h-13 sm:w-16 sm:h-16 rounded-full object-cover ring-2 ring-amber-400 bg-white shadow-md"
              />
              <div className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 rounded-full p-0.5" title="Since 1925">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="min-w-0">
              {/* Line 1: School Name (once only) + Motto Badge */}
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-xl font-black tracking-tight text-amber-300">
                  {schoolInfo.nameTamil}
                </h1>
                <span className="text-[10px] font-bold text-amber-950 bg-amber-400 px-1.5 py-0.5 rounded font-sans">
                  யாவர்க்கும் கல்வி
                </span>
                <span className="hidden sm:inline-block text-[11px] font-mono text-slate-200 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  தொகை மதிப்பீட்டு இல: {schoolInfo.censusNumber}
                </span>
              </div>

              {/* Line 2: "மாணவர் வரவு" + "GS: KN/44 பரந்தன் ☎ 0775269373" */}
              <div className="flex items-center gap-2 flex-wrap mt-1">
                <span className="text-xs sm:text-sm font-black text-white bg-blue-700/90 px-2 py-0.5 rounded-md shadow-xs">
                  மாணவர் வரவு
                </span>
                <span className="text-xs font-semibold text-amber-200">
                  GS: {schoolInfo.gsDivision}
                </span>
                <span className="text-slate-400">·</span>
                <a
                  href={`tel:${schoolInfo.phone}`}
                  className="text-xs font-mono font-bold text-emerald-400 hover:text-emerald-300 hover:underline flex items-center gap-1"
                >
                  ☎ {schoolInfo.phone}
                </a>
                <span className="hidden md:inline text-slate-400">·</span>
                <span className="hidden md:inline text-[11px] text-slate-300 font-medium">
                  {schoolInfo.division} - {schoolInfo.zone}
                </span>
              </div>
            </div>
          </div>

          {/* Right Action Controls: Role Switcher, Cloud Sync, Today, Language toggle, Mobile Install Button */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Live Cloud Sync Indicator & Refresh Button */}
            <button
              onClick={syncNow}
              disabled={isSyncing}
              className="flex items-center gap-1 px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs border border-slate-700 transition"
              title="சேவையகத்துடன் நேரலை ஒத்திசைவு (Sync)"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline text-[11px] font-mono text-emerald-300">நேரலை</span>
            </button>

            {/* Role Switcher (Teacher Phone vs Principal Desktop) */}
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
              <button
                onClick={() => setUserRole('teacher')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition ${
                  userRole === 'teacher'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="வகுப்பு ஆசிரியர் பயன்முறை"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>ஆசிரியர்</span>
              </button>

              <button
                onClick={() => setUserRole('principal')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition ${
                  userRole === 'principal'
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="அதிபர் கணனி மேசைப்பலகை"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>அதிபர்</span>
              </button>
            </div>

            {/* Today Date Pill */}
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800/80 rounded-lg text-xs text-slate-200 border border-slate-700">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px]">{todayFormatted}</span>
            </div>

            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'ta' ? 'en' : 'ta')}
              className="hidden sm:flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="மொழியை மாற்றுக / Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'ta' ? 'ENG' : 'தமிழ்'}</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
