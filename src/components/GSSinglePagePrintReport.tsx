import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SchoolInfo, Student, GSDivision } from '../types';
import { PrincipalSeal } from './PrincipalSeal';
import { Printer, X, Building, CheckCircle2 } from 'lucide-react';

interface GSSinglePagePrintReportProps {
  schoolInfo: SchoolInfo;
  gsDivision: GSDivision;
  dateRange: string;
  identifiedCriteria: string;
  students: {
    student: Student;
    stats: {
      totalDays: number;
      presentDays: number;
      absentDays: number;
      percentage: number;
    };
  }[];
  onClose: () => void;
}

export const GSSinglePagePrintReport: React.FC<GSSinglePagePrintReportProps> = ({
  schoolInfo,
  gsDivision,
  dateRange,
  identifiedCriteria,
  students,
  onClose,
}) => {
  // Isolate print view by adding 'has-print-modal' to body so background app elements are completely hidden
  useEffect(() => {
    document.body.classList.add('has-print-modal');
    return () => {
      document.body.classList.remove('has-print-modal');
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Intl.DateTimeFormat('ta-LK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const modalContent = (
    <div id="print-modal-portal" className="fixed inset-0 z-50 bg-slate-900/85 overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto">
      {/* On-Screen Action Bar (Hidden during print / PDF) */}
      <div className="max-w-4xl mx-auto mb-4 bg-slate-900 text-white p-3.5 rounded-xl flex items-center justify-between shadow-2xl no-print border border-slate-700">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-bold flex items-center gap-2">
              <span>GS பிரிவு உத்தியோகபூர்வ அறிக்கை (A4 ஒற்றைப் பக்கம்)</span>
              <span className="text-[11px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded">
                {gsDivision.code} - {gsDivision.name}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              முகவரி மற்றும் தொடர்பு எண் சேர்க்கப்பட்டு A4 Portrait அளவுக்குள் கச்சிதமாக வடிவமைக்கப்பட்டுள்ளது
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow-sm transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>அச்சிடுக / PDF சேமிக்க (Print / PDF)</span>
          </button>
          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs rounded-lg transition cursor-pointer"
            title="மூடுக"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* STRICT 1-PAGE A4 PRINTABLE DOCUMENT */}
      {/* Table includes: இல., மாணவர் பெயர், வகுப்பு, முகவரி, தொடர்பு எண், நடைபெற்ற நாட்கள், வராத நாட்கள் */}
      <div
        id="print-exclusive-document"
        className="max-w-[210mm] mx-auto bg-white p-5 sm:p-7 shadow-2xl rounded-xl print:shadow-none print:rounded-none print:p-0 print:m-0 text-black font-sans leading-tight border border-slate-200 print:border-none"
      >
        <style>
          {`
            @media print {
              @page {
                size: A4 portrait;
                margin: 10mm 12mm 10mm 12mm;
              }
              body {
                background: #ffffff !important;
                color: #000000 !important;
                margin: 0 !important;
                padding: 0 !important;
              }
              .no-print {
                display: none !important;
              }
              #print-exclusive-document {
                width: 100% !important;
                max-width: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
                border: none !important;
                box-shadow: none !important;
                page-break-after: avoid !important;
                page-break-inside: avoid !important;
              }
              .print-table {
                table-layout: fixed !important;
                width: 100% !important;
              }
              .print-table th, .print-table td {
                padding: 3.5px 5px !important;
                font-size: 9.5px !important;
                line-height: 1.25 !important;
                color: #000000 !important;
                word-break: break-word !important;
                vertical-align: middle !important;
              }
              .print-table th {
                background-color: #f1f5f9 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .signature-block {
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
            }
          `}
        </style>

        {/* 1. Minimal, Clean Official Title Header (No bulky crests, no complex banners) */}
        <div className="border-b-2 border-slate-900 pb-2 mb-3">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-950 tracking-tight">
                {schoolInfo.nameTamil}
              </h1>
              <div className="text-xs font-bold text-slate-800 mt-0.5">
                கிராம அலுவலர் பிரிவு:{' '}
                <span className="font-black text-slate-950 underline decoration-slate-400 underline-offset-2">
                  {gsDivision.code} - {gsDivision.name}
                </span>
                {gsDivision.officerName && (
                  <span className="text-slate-600 font-medium ml-2">
                    (அதிகாரி: {gsDivision.officerName})
                  </span>
                )}
              </div>
            </div>

            <div className="text-right text-xs shrink-0">
              <div className="font-bold text-slate-900">
                காலப்பகுதி: <span>{dateRange}</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                திகதி: {todayStr}
              </div>
            </div>
          </div>
        </div>

        {/* 2. THE TABLE (அட்டவணை: இல., மாணவர் பெயர், வகுப்பு, முகவரி, தொடர்பு எண், நடைபெற்ற நாட்கள், வராத நாட்கள்) */}
        <div className="mb-4">
          {students.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-slate-400 rounded-lg text-xs text-slate-700 my-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <div className="font-bold text-slate-900 text-sm">
                இக்காலப்பகுதியில் {gsDivision.code} - {gsDivision.name} பிரிவில் வராத மாணவர்கள் எவரும் இல்லை.
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                இப்பிரிவைச் சேர்ந்த அனைத்து மாணவர்களும் பாடசாலைக்கு ஒழுங்காக வருகை தந்துள்ளனர்.
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse border border-slate-400 print-table table-fixed">
                <colgroup>
                  <col className="w-[5%]" />
                  <col className="w-[23%]" />
                  <col className="w-[9%]" />
                  <col className="w-[27%]" />
                  <col className="w-[14%]" />
                  <col className="w-[11%]" />
                  <col className="w-[11%]" />
                </colgroup>
                <thead>
                  <tr className="bg-slate-100 text-slate-950 font-black border-b-2 border-slate-400 text-[11px]">
                    <th className="p-2 border border-slate-400 text-center">இல.</th>
                    <th className="p-2 border border-slate-400">மாணவர் பெயர்</th>
                    <th className="p-2 border border-slate-400 text-center">வகுப்பு</th>
                    <th className="p-2 border border-slate-400">முகவரி</th>
                    <th className="p-2 border border-slate-400 text-center">தொடர்பு எண்</th>
                    <th className="p-2 border border-slate-400 text-center font-bold">
                      நடைபெற்ற நாட்கள்
                    </th>
                    <th className="p-2 border border-slate-400 text-center font-black text-rose-800">
                      வராத நாட்கள்
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((item, index) => {
                    const { student, stats } = item;
                    return (
                      <tr
                        key={student.id}
                        className={`border-b border-slate-300 ${
                          index % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'
                        }`}
                      >
                        <td className="p-2 border border-slate-300 text-center font-mono font-bold text-slate-700">
                          {index + 1}
                        </td>
                        <td className="p-2 border border-slate-300 font-bold text-slate-950 leading-tight">
                          <div>{student.name}</div>
                          {student.indexNumber && (
                            <div className="text-[9.5px] text-slate-500 font-mono font-normal">
                              சுட்டெண்: {student.indexNumber}
                            </div>
                          )}
                        </td>
                        <td className="p-2 border border-slate-300 text-center font-semibold text-slate-800">
                          {student.grade}
                        </td>
                        <td className="p-2 border border-slate-300 text-slate-800 text-[10.5px] leading-tight">
                          {student.address || '-'}
                        </td>
                        <td className="p-2 border border-slate-300 text-center font-mono text-[10.5px] text-slate-900 whitespace-nowrap">
                          {student.phone || '-'}
                        </td>
                        <td className="p-2 border border-slate-300 text-center font-mono font-bold text-slate-900 text-xs">
                          {stats.totalDays}
                        </td>
                        <td className="p-2 border border-slate-300 text-center font-mono font-black text-rose-700 text-xs">
                          {stats.absentDays}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 3. OFFICIAL TWO-PARTY SIGNATURES (கீழே அதிகாரிகள் கையொப்பம் என்ற விஷயங்கள் மட்டும்) */}
        <div className="signature-block mt-5 pt-3 border-t border-slate-400 grid grid-cols-2 gap-6 items-start text-xs text-slate-900">
          {/* Side A: பாடசாலை அதிபர் (School Principal Seal & Signature) */}
          <div className="border border-slate-300 rounded-lg p-3 bg-slate-50/30 flex flex-col items-center text-center">
            <div className="text-[11px] font-bold text-slate-950 uppercase tracking-wide mb-1">
              பாடசாலை அதிபர் உறுதிப்படுத்தல்
            </div>

            <div className="my-1 scale-95 origin-center">
              <PrincipalSeal showDate={false} />
            </div>

            <div className="text-xs font-bold text-slate-950 mt-1">
              {schoolInfo.principalName}
            </div>
            <div className="text-[10px] text-slate-600">
              பாடசாலை அதிபர், {schoolInfo.nameTamil}
            </div>
            <div className="text-[9.5px] text-slate-500 font-mono mt-0.5">
              திகதி: {todayStr}
            </div>
          </div>

          {/* Side B: கிராம அலுவலர் (Grama Niladhari Officer Signature & Stamp) */}
          <div className="border border-slate-300 rounded-lg p-3 bg-slate-50/30 flex flex-col justify-between h-full">
            <div className="text-[11px] font-bold text-slate-950 uppercase tracking-wide text-center mb-1">
              கிராம அலுவலர் அதிகாரி ஒப்பம் & முத்திரை
            </div>

            <div className="grid grid-cols-2 gap-3 pt-6 mt-4 border-t border-dashed border-slate-300 text-[10px]">
              <div>
                <div className="text-[9.5px] text-slate-500 mb-6">அதிகாரி ஒப்பம் & திகதி:</div>
                <div className="border-b border-dotted border-slate-600 mt-1"></div>
                <div className="font-bold text-slate-900 mt-1">
                  {gsDivision.officerName || 'கிராம அலுவலர்'}
                </div>
                <div className="text-[9px] text-slate-600">
                  {gsDivision.code} - {gsDivision.name}
                </div>
              </div>
              <div>
                <div className="text-[9.5px] text-slate-500 text-center mb-1">அலுவலக முத்திரை (Seal):</div>
                <div className="h-16 border border-dashed border-slate-400 rounded flex items-center justify-center text-[9px] text-slate-400">
                  (இறப்பர் முத்திரை)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-3 text-center text-[9px] text-slate-400 border-t border-slate-200 pt-1.5">
          {schoolInfo.nameTamil} · கிராம அலுவலர் விசேட மாணவர் வரவின்மை அறிக்கை · {gsDivision.code} {gsDivision.name} · பக்கம் 1 / 1
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
