import React from 'react';

interface PrincipalSealProps {
  className?: string;
  showDate?: boolean;
}

export const PrincipalSeal: React.FC<PrincipalSealProps> = ({
  className = '',
  showDate = true,
}) => {
  const currentDate = new Intl.DateTimeFormat('en-GB').format(new Date());

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      {/* Handwritten Digital Signature in Blue Ink */}
      <div className="relative -mb-3 z-10">
        <svg
          viewBox="0 0 280 85"
          className="w-44 sm:w-52 h-auto text-blue-900 drop-shadow-xs"
          style={{ transform: 'rotate(-2deg)' }}
        >
          {/* Handwritten path resembling M. kajeepan */}
          <path
            d="M 25,60 
               L 32,18 
               L 48,52 
               L 62,14 
               L 70,55 
               C 72,56 75,56 78,55 
               M 79,53 A 2.5,2.5 0 1 1 79,52.9
               M 92,16 
               L 95,65 
               M 94,40 
               C 105,28 116,30 114,46 
               C 112,58 102,57 95,50 
               L 125,65 
               C 132,60 138,48 144,52 
               C 148,56 150,62 155,54 
               C 160,42 165,42 168,54 
               C 172,42 176,42 180,53 
               C 183,50 188,48 190,56 
               L 192,78 
               C 192,84 195,84 198,75 
               C 202,52 210,48 218,52 
               C 225,58 235,50 248,52 
               C 260,54 270,52 278,54"
            fill="none"
            stroke="#223a82"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle dot above j */}
          <circle cx="150" cy="38" r="2.2" fill="#223a82" />
        </svg>
      </div>

      {/* Official Purple Rubber Stamp (இறப்பர் முத்திரை) */}
      <div
        className="px-4 py-2 text-center rounded border border-purple-800/40 bg-purple-50/20 shadow-2xs"
        style={{
          color: '#4a2574',
          fontFamily: "'Times New Roman', Times, serif",
          transform: 'rotate(-0.8deg)',
        }}
      >
        <div className="font-extrabold text-[15px] sm:text-[16px] tracking-wider leading-snug">
          M. KAJEEPAN
        </div>
        <div className="font-semibold text-[13px] sm:text-[14px] leading-snug">
          Principal
        </div>
        <div className="font-semibold text-[13px] sm:text-[14px] leading-snug">
          Kn/Paranthan G.T.M. School
        </div>
        <div className="font-semibold text-[12px] sm:text-[13px] leading-snug">
          Paranthan, Kilinochchi.
        </div>
        {showDate && (
          <div className="text-[10px] font-mono text-purple-900/80 mt-0.5 border-t border-purple-300/40 pt-0.5">
            Date: {currentDate}
          </div>
        )}
      </div>
    </div>
  );
};
