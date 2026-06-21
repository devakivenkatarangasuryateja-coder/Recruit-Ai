import { useState } from 'react';
import { Search, ArrowUpDown, Download, Star, Award, Sparkles, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function CandidateList({ candidates, onViewCandidate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('match_score');
  const [sortOrder, setSortOrder] = useState('desc');

  // Local sorting
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const filteredCandidates = candidates.filter(c => {
    const search = searchTerm.toLowerCase();
    const skillsList = [...c.required_skills_found, ...c.bonus_skills_found].join(' ').toLowerCase();
    return (
      c.name.toLowerCase().includes(search) ||
      c.contact.email.toLowerCase().includes(search) ||
      skillsList.includes(search)
    );
  });

  const sortedCandidates = [...filteredCandidates].sort((a, b) => {
    let aVal, bVal;
    if (sortBy === 'match_score') {
      aVal = a.match_score;
      bVal = b.match_score;
    } else if (sortBy === 'potential_score') {
      aVal = a.potential_score;
      bVal = b.potential_score;
    } else if (sortBy === 'experience') {
      aVal = a.years_experience;
      bVal = b.years_experience;
    } else if (sortBy === 'education') {
      aVal = a.education_info.degree_score;
      bVal = b.education_info.degree_score;
    }

    if (sortOrder === 'asc') {
      return aVal - bVal;
    } else {
      return bVal - aVal;
    }
  });

  const getRankBadge = (rank) => {
    if (rank === 1) {
      return (
        <span className="flex items-center gap-1 text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full shadow-[0_0_15px_rgba(245,158,11,0.1)]">
          <Award className="w-3.5 h-3.5 text-amber-400" />
          1st Rank
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="flex items-center gap-1 text-xs font-bold text-slate-300 bg-slate-500/10 border border-slate-500/30 px-2.5 py-0.5 rounded-full">
          <Award className="w-3.5 h-3.5 text-slate-400" />
          2nd Rank
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-700/10 border border-amber-700/20 px-2.5 py-0.5 rounded-full">
          <Award className="w-3.5 h-3.5 text-amber-700" />
          3rd Rank
        </span>
      );
    }
    return <span className="text-gray-400 text-xs font-bold px-2">{rank}th</span>;
  };

  const getRecommendationBadge = (rec) => {
    switch (rec) {
      case 'Strong Hire':
        return <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">Strong Hire</span>;
      case 'Hire':
        return <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">Hire</span>;
      case 'Consider':
        return <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">Consider</span>;
      default:
        return <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-md">Reject</span>;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header and exports */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Candidate Leaderboard
          </h2>
          <p className="text-sm text-gray-500">Ranks are updated instantly relative to the job requirements.</p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`${API_URL}/api/export/csv`}
            download
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-300 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-gray-400" />
            Export CSV Rankings
          </a>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search candidates by name or skill..."
            className="w-full bg-[#0c0f17]/60 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500/50 transition"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-gray-500 font-semibold mr-1">Sort by:</span>
          <button
            onClick={() => handleSort('match_score')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              sortBy === 'match_score'
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                : 'bg-white/3 border-transparent text-gray-400 hover:bg-white/5'
            }`}
          >
            Match Score <ArrowUpDown className="w-3 h-3" />
          </button>
          <button
            onClick={() => handleSort('potential_score')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              sortBy === 'potential_score'
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                : 'bg-white/3 border-transparent text-gray-400 hover:bg-white/5'
            }`}
          >
            Potential Score <ArrowUpDown className="w-3 h-3" />
          </button>
          <button
            onClick={() => handleSort('experience')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              sortBy === 'experience'
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                : 'bg-white/3 border-transparent text-gray-400 hover:bg-white/5'
            }`}
          >
            Experience <ArrowUpDown className="w-3 h-3" />
          </button>
          <button
            onClick={() => handleSort('education')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              sortBy === 'education'
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                : 'bg-white/3 border-transparent text-gray-400 hover:bg-white/5'
            }`}
          >
            Education <ArrowUpDown className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Leaderboard Table */}
      {sortedCandidates.length > 0 ? (
        <div className="glass-panel overflow-hidden border border-white/5 bg-[#0c0f17]/70">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-xs text-gray-500 font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Rank</th>
                  <th className="py-4 px-6">Candidate Details</th>
                  <th className="py-4 px-6 text-center">Match Score</th>
                  <th className="py-4 px-6 text-center">Potential Score</th>
                  <th className="py-4 px-6 text-center">Experience</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sortedCandidates.map((cand, index) => {
                  const rank = index + 1;
                  return (
                    <tr 
                      key={cand.id} 
                      className="hover:bg-white/2 transition cursor-pointer"
                      onClick={() => onViewCandidate(cand)}
                    >
                      {/* Rank */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        {getRankBadge(rank)}
                      </td>

                      {/* Details */}
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-200 text-sm">{cand.name}</span>
                            {cand.is_hidden_gem && (
                              <span className="flex items-center gap-0.5 text-[9px] font-bold uppercase text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.2 rounded">
                                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" /> Gem
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500 truncate max-w-xs">{cand.contact.email}</span>
                          <span className="text-[10px] text-indigo-400 font-medium mt-1 truncate max-w-xs">
                            {cand.education_info.highest_degree} in {cand.education_info.major}
                          </span>
                        </div>
                      </td>

                      {/* Match Score */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <div className="inline-flex flex-col items-center">
                          <span className="text-base font-extrabold text-indigo-300">{cand.match_score}%</span>
                          <div className="w-12 h-1 bg-white/5 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-indigo-500" style={{ width: `${cand.match_score}%` }} />
                          </div>
                        </div>
                      </td>

                      {/* Potential Score */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <div className="inline-flex flex-col items-center">
                          <span className="text-base font-extrabold text-purple-300">{cand.potential_score}%</span>
                          <div className="w-12 h-1 bg-white/5 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-purple-500" style={{ width: `${cand.potential_score}%` }} />
                          </div>
                        </div>
                      </td>

                      {/* Experience */}
                      <td className="py-4 px-6 text-center text-sm font-semibold text-gray-300 whitespace-nowrap">
                        {cand.years_experience} Yrs
                      </td>

                      {/* Recommendation */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        {getRecommendationBadge(cand.hiring_recommendation)}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-6 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onViewCandidate(cand)}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500 text-xs font-semibold text-indigo-300 hover:text-white transition cursor-pointer"
                        >
                          Talent Report
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-panel p-12 text-center text-gray-500 flex flex-col items-center justify-center">
          <AlertCircle className="w-8 h-8 text-gray-600 mb-2 animate-bounce" />
          No candidates matched your search criteria.
        </div>
      )}
    </div>
  );
}

export default CandidateList;
