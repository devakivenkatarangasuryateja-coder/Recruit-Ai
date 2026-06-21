import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts';
import { Users, Percent, Compass, Award, Gem, CheckCircle, ArrowRight } from 'lucide-react';

const COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];

function Dashboard({ data, onViewCandidate }) {
  if (!data || data.total_candidates === 0) {
    return (
      <div className="glass-panel p-12 text-center max-w-xl mx-auto mt-10">
        <Users className="w-12 h-12 text-indigo-400 mx-auto mb-4 animate-pulse" />
        <h3 className="text-lg font-bold text-gray-200">No Talent Data Seeded</h3>
        <p className="text-sm text-gray-400 mt-2 mb-6">
          To get started, click the **Ingest Candidates & JD** button in the header, upload resume PDFs, and define the job criteria.
        </p>
      </div>
    );
  }

  // Extract top candidates for local leaderboard display
  const topCandidatesHeatmap = data.skill_gap_heatmap || [];
  // Group status values to show who has what
  // We can group heatmap data by candidate
  const candidateGrouped = {};
  topCandidatesHeatmap.forEach(item => {
    if (!candidateGrouped[item.candidate]) {
      candidateGrouped[item.candidate] = {};
    }
    candidateGrouped[item.candidate][item.skill] = item.status;
  });

  const uniqueSkills = Array.from(new Set(topCandidatesHeatmap.map(item => item.skill)));
  const uniqueCandidates = Object.keys(candidateGrouped);

  return (
    <div className="space-y-8 text-left">
      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="glass-panel p-5 bg-gradient-to-br from-indigo-950/20 to-[#0c0f17]/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-semibold uppercase">Total Resumes</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{data.total_candidates}</p>
          <span className="text-[10px] text-indigo-400/80 font-medium">Ingested & Analyzed</span>
        </div>

        <div className="glass-panel p-5 bg-gradient-to-br from-purple-950/20 to-[#0c0f17]/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-semibold uppercase">Avg Match</span>
            <Percent className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{data.average_match}%</p>
          <span className="text-[10px] text-purple-400/80 font-medium">Semantic Relevance</span>
        </div>

        <div className="glass-panel p-5 bg-gradient-to-br from-cyan-950/20 to-[#0c0f17]/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-semibold uppercase">Avg Potential</span>
            <Compass className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{data.average_potential}%</p>
          <span className="text-[10px] text-cyan-400/80 font-medium">Growth Index</span>
        </div>

        <div className="glass-panel p-5 bg-gradient-to-br from-emerald-950/20 to-[#0c0f17]/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-semibold uppercase">Strong Hires</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{data.strong_hires}</p>
          <span className="text-[10px] text-emerald-400/80 font-medium">Match &gt;= 85%</span>
        </div>

        <div className="glass-panel p-5 bg-gradient-to-br from-amber-950/20 to-[#0c0f17]/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-semibold uppercase">Hidden Gems</span>
            <Gem className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{data.hidden_gems}</p>
          <span className="text-[10px] text-amber-400/80 font-medium">High Runway Talents</span>
        </div>
      </div>

      {/* Row 2: Match Distribution & Hiring Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Match Score Distribution */}
        <div className="glass-panel p-6 bg-[#0c0f17]/80">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-6">Candidate Match Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.match_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e303a" />
                <XAxis dataKey="bucket" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111420', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                  labelStyle={{ color: '#9ca3af' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]}>
                  {data.match_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Funnel */}
        <div className="glass-panel p-6 bg-[#0c0f17]/80 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-6">Pipeline Hiring Funnel</h3>
            <div className="space-y-4">
              {data.funnel.map((stage, idx) => {
                const totalFirst = data.funnel[0].count;
                const percentage = totalFirst > 0 ? (stage.count / totalFirst) * 100 : 0;
                
                return (
                  <div key={idx} className="relative">
                    <div className="flex items-center justify-between text-xs font-semibold mb-1">
                      <span className="text-gray-300">{stage.stage}</span>
                      <span className="text-indigo-400">{stage.count} ({Math.round(percentage)}%)</span>
                    </div>
                    <div className="h-5 bg-white/5 border border-white/5 rounded-lg overflow-hidden flex">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500/80 to-purple-500/80 rounded-r-lg transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <span className="text-[10px] text-gray-500 mt-4 block">
            Funnels are automatically compiled from matching recommendation levels.
          </span>
        </div>
      </div>

      {/* Row 3: Experience Distribution & Education Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Experience distribution */}
        <div className="glass-panel p-6 bg-[#0c0f17]/80">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-6">Experience Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.experience_distribution}>
                <defs>
                  <linearGradient id="expGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e303a" />
                <XAxis dataKey="bucket" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111420', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="count" stroke="#a855f7" fillOpacity={1} fill="url(#expGlow)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Education Pie */}
        <div className="glass-panel p-6 bg-[#0c0f17]/80">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-6">Education Distribution</h3>
          <div className="h-64 flex flex-col md:flex-row items-center justify-between">
            <div className="w-full md:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.education_distribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="degree"
                  >
                    {data.education_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111420', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 space-y-2 pr-6">
              {data.education_distribution.map((entry, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-gray-300 font-semibold">{entry.degree}</span>
                  </div>
                  <span className="text-gray-400 font-bold">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Top Tech Found & Skill Gap Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Tech Found */}
        <div className="glass-panel p-6 bg-[#0c0f17]/80">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-6">Top Technologies Found</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.top_technologies} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#2e303a" />
                <XAxis type="number" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={11} tickLine={false} width={80} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111420', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Gap Heatmap */}
        <div className="glass-panel p-6 bg-[#0c0f17]/80 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-6">Skill Gap Heatmap (Top Candidates)</h3>
            
            {uniqueCandidates.length > 0 && uniqueSkills.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="py-2.5 font-bold text-gray-400">Candidate</th>
                      {uniqueSkills.map((skill, idx) => (
                        <th key={idx} className="py-2.5 px-2 font-bold text-gray-400 text-center truncate max-w-[80px]" title={skill}>
                          {skill}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {uniqueCandidates.map((candName, cIdx) => (
                      <tr key={cIdx} className="border-b border-white/5 hover:bg-white/3 transition">
                        <td className="py-3 font-semibold text-gray-200 truncate max-w-[120px]">{candName}</td>
                        {uniqueSkills.map((skill, sIdx) => {
                          const status = candidateGrouped[candName][skill];
                          return (
                            <td key={sIdx} className="py-3 px-2 text-center">
                              <div 
                                className={`w-5 h-5 mx-auto rounded-lg flex items-center justify-center font-bold border transition ${
                                  status === 1
                                    ? 'bg-indigo-600/30 border-indigo-500/40 text-indigo-300'
                                    : 'bg-red-950/20 border-red-500/20 text-red-400'
                                }`}
                                title={status === 1 ? 'Skill Found' : 'Missing Skill'}
                              >
                                {status === 1 ? '✓' : '✗'}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-gray-500">
                No skill overlaps computed yet. Define a JD and ingest resumes.
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 mt-6 text-[10px] text-gray-500">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-indigo-600/30 border border-indigo-500/40" /> Found</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-red-950/20 border border-red-500/20" /> Lacking</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
