import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import { GSDivision } from '../types';
import {
  MapPin,
  Plus,
  Edit,
  Trash2,
  Users,
  Percent,
  X,
  Building2,
  Phone,
  UserCheck,
  PhoneCall,
  CheckCircle2,
} from 'lucide-react';

export const GSDivisionsView: React.FC = () => {
  const {
    gsDivisions,
    addGSDivision,
    updateGSDivision,
    deleteGSDivision,
    getGSDivisionStats,
    language,
    setActiveTab,
  } = useSchool();
  const t = translations[language];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGS, setEditingGS] = useState<GSDivision | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [zone, setZone] = useState('கண்டாவளை');
  const [officerName, setOfficerName] = useState('');
  const [officerPhone, setOfficerPhone] = useState('');

  const stats = getGSDivisionStats();

  const openAddModal = () => {
    setEditingGS(null);
    const nextCode = `KN/${String(gsDivisions.length + 1).padStart(2, '0')}`;
    setCode(nextCode);
    setName('');
    setZone('கண்டாவளை');
    setOfficerName('');
    setOfficerPhone('');
    setIsModalOpen(true);
  };

  const openEditModal = (gs: GSDivision) => {
    setEditingGS(gs);
    setCode(gs.code);
    setName(gs.name);
    setZone(gs.zone || 'கண்டாவளை');
    setOfficerName(gs.officerName || '');
    setOfficerPhone(gs.officerPhone || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;

    if (editingGS) {
      updateGSDivision({
        ...editingGS,
        code: code.trim(),
        name: name.trim(),
        zone: zone.trim(),
        officerName: officerName.trim(),
        officerPhone: officerPhone.trim(),
      });
      setSuccessMsg(`GS பிரிவு "${code.trim()} - ${name.trim()}" புதுப்பிக்கப்பட்டது!`);
    } else {
      addGSDivision({
        code: code.trim(),
        name: name.trim(),
        zone: zone.trim(),
        officerName: officerName.trim(),
        officerPhone: officerPhone.trim(),
      });
      setSuccessMsg(`GS பிரிவு "${code.trim()} - ${name.trim()}" வெற்றிகரமாகச் சேர்க்கப்பட்டது!`);
    }
    setTimeout(() => setSuccessMsg(null), 4000);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* Success Notification Alert */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-3.5 rounded-xl shadow-xs text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-900" />
            <span>கிராம அலுவலர் (GS) பிரிவுகள் முகாமைத்துவம்</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-blue-100 text-blue-900 rounded-full">
              {gsDivisions.length} பிரிவுகள்
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            மாணவர்கள் வசிக்கும் கிராம சேவகர் பிரிவுகள் மற்றும் வரவுப் பகுப்பாய்வு
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-sm font-semibold shadow-xs transition active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addGSBtn}</span>
        </button>
      </div>

      {/* GS Divisions Cards Grid or Empty State */}
      {gsDivisions.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-slate-200 shadow-xs max-w-lg mx-auto space-y-4 my-6">
          <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center mx-auto">
            <MapPin className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              கிராம அலுவலர் (GS) பிரிவுகள் இன்னும் சேர்க்கப்படவில்லை
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              பாடசாலை மாணவர்கள் வசிக்கும் கிராம சேவகர் பிரிவுகளை (எ.கா: பரந்தன் மேற்கு, குமரபுரம், கந்தாவளை போன்றவை) உள்ளீடு செய்ய கீழே உள்ள பொத்தானை அழுத்தவும்.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-sm font-bold shadow-xs transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>புதிய GS பிரிவு சேர்</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {stats.map(({ division, studentCount, percentage }) => {
            const isLow = percentage < 75;
            const isModerate = percentage >= 75 && percentage < 85;

            return (
              <div
                key={division.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-xs text-blue-900 bg-blue-50 px-2.5 py-1 rounded">
                      {division.code}
                    </span>
                    <div
                      className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                        isLow
                          ? 'bg-rose-100 text-rose-800'
                          : isModerate
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                      title="சராசரி வருகை சதவீதம்"
                    >
                      <Percent className="w-3 h-3" />
                      <span>{percentage}% வரவு</span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mt-2">
                    {division.name}
                  </h3>

                  <div className="mt-2 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>கோட்டம்: {division.zone || 'கண்டாவளைக் கோட்டம்'}</span>
                    </div>

                    {/* GS Officer Name & Phone */}
                    <div className="flex items-center gap-1.5 text-slate-800">
                      <UserCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                      <span className="font-semibold text-slate-500">கிராம அலுவலர்:</span>
                      <span className="font-bold text-slate-900 truncate">
                        {division.officerName || 'பதிவிடப்படவில்லை'}
                      </span>
                    </div>

                    {division.officerPhone && (
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <PhoneCall className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <a
                          href={`tel:${division.officerPhone}`}
                          className="font-mono font-bold text-emerald-700 hover:underline"
                        >
                          ☎ {division.officerPhone}
                        </a>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                      <Users className="w-3.5 h-3.5 text-blue-800" />
                      <span className="font-semibold text-slate-800">
                        {studentCount} மாணவர்கள் இங்கிருந்து பயில்கின்றனர்
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveTab('reports')}
                    className="text-xs text-blue-700 font-semibold hover:underline"
                  >
                    விரிவான அறிக்கை
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(division)}
                      className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                      title="திருத்துக"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `${division.name} (${division.code}) பிரிவை நீக்க விரும்புகிறீர்களா?`
                          )
                        ) {
                          deleteGSDivision(division.id);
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
      )}

      {/* Add / Edit GS Division Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingGS ? 'GS பிரிவு விபரம் திருத்து' : t.addGSBtn}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.gsCode} *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="KN/01"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.gsName} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="எ.கா: பரந்தன் மேற்கு / குமரபுரம்"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.zone} (கோட்டம் / வலயம்)
                </label>
                <input
                  type="text"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  placeholder="எ.கா: கண்டாவளைக் கோட்டம்"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              {/* GS Officer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    கிராம அலுவலர் பெயர் (GS Officer Name)
                  </label>
                  <input
                    type="text"
                    value={officerName}
                    onChange={(e) => setOfficerName(e.target.value)}
                    placeholder="எ.கா: திரு. க. சண்முகம்"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    அவரின் தொலைபேசி இலக்கம் (GS Phone)
                  </label>
                  <input
                    type="tel"
                    value={officerPhone}
                    onChange={(e) => setOfficerPhone(e.target.value)}
                    placeholder="077-XXXXXXX"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  ரத்து
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition"
                >
                  சேமிக்குக
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
