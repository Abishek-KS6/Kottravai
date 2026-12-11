export function ArtisanWorkshopAnimation() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-pink-100 bg-gradient-to-r from-[#FDF7FB] via-white to-[#FDF7FB] p-5 shadow-xs">
      <style>{`
        @keyframes walkIn {
          0% { transform: translateX(-60px); opacity: 0; }
          20% { opacity: 1; }
          45% { transform: translateX(0px); }
          100% { transform: translateX(0px); }
        }
        @keyframes craftBob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(-3deg); }
        }
        @keyframes sparkleFloat {
          0% { transform: translateY(0px) scale(0.7); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(-18px) scale(1.1); opacity: 0; }
        }
        @keyframes wheelRoll {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .artisan-walk { animation: walkIn 4s ease-out infinite alternate; }
        .craft-bob { animation: craftBob 2.2s ease-in-out infinite; transform-origin: center; }
        .sparkle-1 { animation: sparkleFloat 2.4s ease-in-out infinite; }
        .sparkle-2 { animation: sparkleFloat 2.4s ease-in-out 0.8s infinite; }
        .wheel-roll { animation: wheelRoll 6s linear infinite; transform-origin: 185px 98px; }
      `}</style>

      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B5128F]">
            Live Skill Hub • Tenkasi &amp; Madurai
          </span>
          <h3 className="font-display mt-2 text-lg font-bold text-[#2D1B4E]">
            Crafted by Rural Women Artisans
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Every Kottravai piece is hand-polished in safe, women-led village workshops—turning natural coconut shells and clay into dignified livelihoods.
          </p>
        </div>

        <svg
          viewBox="0 0 260 120"
          className="h-28 w-64 shrink-0"
          role="img"
          aria-label="Animated rural woman artisan crafting coconut shell bowls"
        >
          {/* Workshop floor */}
          <line x1="10" y1="108" x2="250" y2="108" stroke="#E9D5E6" strokeWidth="3" strokeLinecap="round" />

          {/* Rolling craft wheel */}
          <g className="wheel-roll">
            <circle cx="185" cy="98" r="14" fill="none" stroke="#B5128F" strokeWidth="2.5" strokeDasharray="6 4" />
            <circle cx="185" cy="98" r="4" fill="#2D1B4E" />
          </g>

          {/* Craft table */}
          <rect x="145" y="76" width="76" height="6" rx="3" fill="#8B5A2B" />
          <line x1="155" y1="82" x2="155" y2="108" stroke="#5C3317" strokeWidth="4" />
          <line x1="210" y1="82" x2="210" y2="108" stroke="#5C3317" strokeWidth="4" />

          {/* Coconut shell bowl on table */}
          <g className="craft-bob">
            <path d="M168 76 A16 14 0 0 0 200 76 Z" fill="#5C3317" />
            <ellipse cx="184" cy="76" rx="16" ry="3.5" fill="#8B5A2B" />
          </g>

          {/* Sparkles */}
          <circle cx="176" cy="60" r="2.5" fill="#B5128F" className="sparkle-1" />
          <circle cx="194" cy="56" r="2" fill="#F59E0B" className="sparkle-2" />

          {/* Walking Woman Artisan */}
          <g className="artisan-walk">
            {/* Saree drape / body */}
            <path d="M88 52 L114 52 L120 96 L82 96 Z" fill="#B5128F" />
            <path d="M90 52 L112 72 L106 96 L86 96 Z" fill="#2D1B4E" opacity="0.85" />
            {/* Head & bun */}
            <circle cx="101" cy="36" r="11" fill="#C68642" />
            <circle cx="91" cy="34" r="5" fill="#1F1A17" />
            {/* Arm reaching to craft */}
            <path d="M110 58 Q132 62 152 70" fill="none" stroke="#C68642" strokeWidth="5" strokeLinecap="round" />
            {/* Feet */}
            <line x1="94" y1="96" x2="90" y2="108" stroke="#C68642" strokeWidth="4" strokeLinecap="round" />
            <line x1="108" y1="96" x2="114" y2="108" stroke="#C68642" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  )
}
