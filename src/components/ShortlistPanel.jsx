import { Download, Star, Users, ArrowUpRight, Compass, ShieldCheck } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function ShortlistPanel({ candidates, onViewCandidate }) {
  // Sort candidates and slice top 5
  const shortlist = [...candidates]
    .sort((a, b) => b.match_score - a.match_score)
    .slice(0, 5);

  const getRecommendationBadge = (rec) => {
    switch (rec) {
      case 'Strong Hire':
        return <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">Strong Hire</span>;
      case 'Hire':
        return <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">Hire</span>;
      default:
        return <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">Consider</span>;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Executive Shortlist
          </h2>
          <p className="text-sm text-gray-500">The top 5 candidates prioritized by match accuracy and potential indexes.</p>
        </div>

        <a
          href={`${API_URL}/api/export/shortlist/csv`}
          download
          className="flex items-center gap-2 px-4 py-2 bg-[#6366f1]/15 hover:bg-[#6366f1]/25 border border-indigo-500/30 rounded-xl text-xs font-bold uppercase tracking-wider text-indigo-200 transition cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export Shortlist CSV
        </a>
      </div>

      {shortlist.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {/* Summary Box */}
          <div className="glass-panel p-5 bg-[#0c0f17]/80 border-indigo-500/20 flex gap-4 items-start">
            <div className="w-10 h-10 rounded-xl bg-indigo-950/40 border border-indigo-500/20 flex items-center justify-center flex-shrink-0 text-indigo-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-indigo-300 tracking-wider">AI Recruiter Synthesis</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                The top tier of our active talent pool consists of **{shortlist.filter(c => c.hiring_recommendation === 'Strong Hire').length} Strong Hire(s)**. 
                Our matching analysis shows high engineering competency alignment. We suggest scheduling technical screening panels for candidate **{shortlist[0]?.name}** first, followed by **{shortlist[1]?.name}**.
              </p>
            </div>
          </div>

          {/* Cards List */}
          <div className="space-y-4">
            {shortlist.map((cand, idx) => {
              const rank = idx + 1;
              return (
                <div 
                  key={cand.id} 
                  className="glass-panel p-5 bg-[#0c0f17]/70 hover:bg-[#111420]/80 transition duration-300 border border-white/5 relative group cursor-pointer"
                  onClick={() => onViewCandidate(cand)}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    {/* Left: Info */}
                    <div className="flex gap-4">
                      {/* Big rank number */}
                      <div className="w-10 h-10 rounded-xl bg-white/3 border border-white/5 flex items-center justify-center font-extrabold text-gray-300 text-sm group-hover:border-indigo-500/40 transition">
                        #{rank}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-gray-200 text-sm">{cand.name}</h3>
                          {getRecommendationBadge(cand.hiring_recommendation)}
                          {cand.is_hidden_gem && (
                            <span className="text-[8px] font-bold uppercase text-amber-300 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.2 rounded">
                              Hidden Gem
                            </span>
                          )}
                        </div>
                        
                        <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
                          {cand.why_this_candidate}
                        </p>

                        {/* Badges for skills */}
                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                          {cand.required_skills_found.slice(0, 5).map((s, sIdx) => (
                            <span key={sIdx} className="text-[9px] font-semibold bg-white/3 border border-white/5 text-indigo-300 px-2 py-0.5 rounded">
                              {s}
                            </span>
                          ))}
                          {cand.required_skills_found.length > 5 && (
                            <span className="text-[9px] font-semibold text-gray-500 px-1.5 py-0.5">
                              +{cand.required_skills_found.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Scores & Action */}
                    <div className="flex items-center md:flex-col md:items-end justify-between md:justify-start gap-4 md:gap-2">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <span className="text-[9px] uppercase font-bold text-gray-500 block">Match Score</span>
                          <span className="text-sm font-extrabold text-indigo-300">{cand.match_score}%</span>
                        </div>
                        <div className="text-center">
                          <span className="text-[9px] uppercase font-bold text-gray-500 block">Potential</span>
                          <span className="text-sm font-extrabold text-purple-300">{cand.potential_score}%</span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewCandidate(cand);
                        }}
                        className="px-3.5 py-1.5 bg-white/5 border border-white/5 group-hover:bg-indigo-600 group-hover:border-indigo-500 hover:text-white rounded-lg text-xs font-semibold text-gray-300 transition flex items-center gap-1 mt-2 cursor-pointer"
                      >
                        Report <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="glass-panel p-10 text-center text-gray-500">
          No shortlisted candidates yet.
        </div>
      )}
    </div>
  );
}

export default ShortlistPanel;
