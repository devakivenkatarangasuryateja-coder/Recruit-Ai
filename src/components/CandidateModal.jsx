import { useState } from 'react';
import { X, Mail, Phone, Github, Linkedin, Calendar, GraduationCap, CheckCircle, AlertTriangle, Lightbulb, Code2, MessagesSquare, Printer, Award, ArrowUpRight, ShieldCheck, Heart } from 'lucide-react';

function CandidateModal({ candidate, onClose }) {
  const [activeTab, setActiveTab] = useState('overview');

  const handlePrint = () => {
    window.print();
  };

  const getRecommendationColor = (rec) => {
    switch (rec) {
      case 'Strong Hire': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'Hire': return 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10';
      case 'Consider': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      default: return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div className="relative w-full max-w-4xl bg-[#0c0f17]/95 border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden print:border-none print:shadow-none print:max-h-none print:overflow-visible print:bg-white print:text-black">
        
        {/* Modal Header */}
        <header className="p-6 border-b border-white/5 flex items-center justify-between no-print">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-900/40 border border-indigo-500/20 flex items-center justify-center font-bold text-indigo-300 text-lg">
              {candidate.name.split(' ').map(w => w[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-200">{candidate.name}</h2>
                {candidate.is_hidden_gem && (
                  <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                    ★ Hidden Gem
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500">{candidate.filename}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-semibold text-gray-300 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Export PDF Report
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-white rounded-xl hover:bg-white/5 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Print-Only Header Block */}
        <div className="hidden print:block p-8 border-b border-gray-200 text-left">
          <h1 className="text-3xl font-bold text-gray-900">{candidate.name}</h1>
          <p className="text-sm text-gray-500">Talent Intelligence & Hiring Suitability Report</p>
          <div className="grid grid-cols-2 gap-4 mt-4 text-xs text-gray-600">
            <div>Email: {candidate.contact.email}</div>
            <div>Phone: {candidate.contact.phone}</div>
            {candidate.contact.github && <div>GitHub: github.com/{candidate.contact.github}</div>}
            {candidate.contact.linkedin && <div>LinkedIn: linkedin.com/in/{candidate.contact.linkedin}</div>}
          </div>
        </div>

        {/* Tab Headers */}
        <div className="px-6 border-b border-white/5 flex gap-4 no-print">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
              activeTab === 'overview' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('skills')}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
              activeTab === 'skills' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            Skill Intelligence
          </button>
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
              activeTab === 'portfolio' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            GitHub & Portfolio
          </button>
          <button
            onClick={() => setActiveTab('interview')}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
              activeTab === 'interview' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            Interview Prep
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-grow p-6 overflow-y-auto text-left print:overflow-visible print:p-8">
          
          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Suitability Cards / Circular Gauges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-card-inner p-4 border border-white/5 flex flex-col justify-between">
                  <span className="text-[10px] uppercase font-bold text-gray-500">Hiring Fit Score</span>
                  <div className="flex items-baseline gap-1.5 mt-2">
                    <span className="text-3xl font-extrabold text-indigo-300">{candidate.match_score}</span>
                    <span className="text-xs text-gray-500">/ 100</span>
                  </div>
                  <div className={`mt-3 border text-center py-1 rounded-lg text-xs font-bold ${getRecommendationColor(candidate.hiring_recommendation)}`}>
                    {candidate.hiring_recommendation}
                  </div>
                </div>

                <div className="glass-card-inner p-4 border border-white/5 flex flex-col justify-between">
                  <span className="text-[10px] uppercase font-bold text-gray-500">Potential Growth Score</span>
                  <div className="flex items-baseline gap-1.5 mt-2">
                    <span className="text-3xl font-extrabold text-purple-300">{candidate.potential_score}</span>
                    <span className="text-xs text-gray-500">/ 100</span>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-3 font-medium">Continuous self-development indicator</p>
                </div>

                <div className="glass-card-inner p-4 border border-white/5 flex flex-col justify-between">
                  <span className="text-[10px] uppercase font-bold text-gray-500">Professional Experience</span>
                  <div className="flex items-baseline gap-1.5 mt-2">
                    <span className="text-3xl font-extrabold text-cyan-300">{candidate.years_experience}</span>
                    <span className="text-xs text-gray-500">Years</span>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-3 font-medium truncate">
                    Highest: {candidate.education_info.highest_degree} degree
                  </p>
                </div>
              </div>

              {/* AI Summary */}
              <div>
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  AI Candidate Summary
                </h4>
                <p className="text-sm text-gray-300 leading-relaxed font-medium bg-white/3 border border-white/5 p-4 rounded-xl">
                  {candidate.summary}
                </p>
              </div>

              {/* Recruiter friendly justification */}
              <div>
                <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" />
                  Why this candidate?
                </h4>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {candidate.why_this_candidate}
                </p>
              </div>

              {/* Hidden Gem Details */}
              {candidate.is_hidden_gem && (
                <div className="border border-amber-500/20 bg-amber-500/5 p-4 rounded-xl flex gap-3">
                  <Award className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-amber-300 uppercase tracking-wider">Hidden Gem Intelligence</h5>
                    <p className="text-xs text-amber-200/90 mt-1 leading-relaxed">{candidate.hidden_gem_explanation}</p>
                  </div>
                </div>
              )}

              {/* Strengths & Risks split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Key Strengths
                  </h4>
                  <ul className="space-y-2">
                    {candidate.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    Potential Risks
                  </h4>
                  <ul className="space-y-2">
                    {candidate.risks.map((risk, idx) => (
                      <li key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Team fit prediction */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-gray-400" />
                  Team Fit & Work Style Prediction
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed bg-white/2 border border-white/5 p-3 rounded-lg">
                  {candidate.team_fit}
                </p>
              </div>

              {/* Contact Card (No Print) */}
              <div className="pt-4 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print text-xs">
                <div className="flex items-center gap-2 text-gray-400">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span className="truncate">{candidate.contact.email}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span>{candidate.contact.phone}</span>
                </div>
                {candidate.contact.github && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Github className="w-4 h-4 text-gray-500" />
                    <span className="truncate">github.com/{candidate.contact.github}</span>
                  </div>
                )}
                {candidate.contact.linkedin && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Linkedin className="w-4 h-4 text-gray-500" />
                    <span className="truncate">linkedin.com/in/{candidate.contact.linkedin}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Skills */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              {/* Skill Scores */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card-inner p-4 border border-white/5 text-center">
                  <span className="text-[10px] uppercase font-bold text-gray-500">Exp Match Score</span>
                  <div className="text-xl font-bold text-indigo-400 mt-1">{candidate.experience_similarity}%</div>
                </div>
                <div className="glass-card-inner p-4 border border-white/5 text-center">
                  <span className="text-[10px] uppercase font-bold text-gray-500">Projects Match Score</span>
                  <div className="text-xl font-bold text-purple-400 mt-1">{candidate.projects_similarity}%</div>
                </div>
                <div className="glass-card-inner p-4 border border-white/5 text-center">
                  <span className="text-[10px] uppercase font-bold text-gray-500">Education Match Score</span>
                  <div className="text-xl font-bold text-cyan-400 mt-1">{candidate.education_similarity}%</div>
                </div>
              </div>

              {/* Skills breakdown lists */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Required Skills Found ({candidate.required_skills_found.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {candidate.required_skills_found.map((s, idx) => (
                      <span key={idx} className="text-xs font-semibold px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg hover:scale-105 transition cursor-pointer">
                        {s}
                      </span>
                    ))}
                    {candidate.required_skills_found.length === 0 && (
                      <span className="text-xs text-gray-500">None detected.</span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    Missing Required Skills ({candidate.missing_skills.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {candidate.missing_skills.map((s, idx) => (
                      <span key={idx} className="text-xs font-semibold px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg hover:scale-105 transition cursor-pointer">
                        {s}
                      </span>
                    ))}
                    {candidate.missing_skills.length === 0 && (
                      <span className="text-xs text-gray-500">Perfect match! No missing skills.</span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-purple-400" />
                    Additional / Bonus Skills ({candidate.bonus_skills_found.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {candidate.bonus_skills_found.map((s, idx) => (
                      <span key={idx} className="text-xs font-semibold px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg hover:scale-105 transition cursor-pointer">
                        {s}
                      </span>
                    ))}
                    {candidate.bonus_skills_found.length === 0 && (
                      <span className="text-xs text-gray-500">No additional skills found.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: GitHub & Portfolio */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6">
              {candidate.github_analysis.has_github ? (
                <>
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="glass-card-inner p-4 border border-white/5 text-center">
                      <span className="text-[10px] uppercase font-bold text-gray-500">GitHub Profile</span>
                      <div className="text-md font-bold text-gray-200 mt-1 flex items-center justify-center gap-1.5">
                        <Github className="w-4 h-4 text-gray-400" />
                        @{candidate.github_analysis.username}
                      </div>
                    </div>
                    <div className="glass-card-inner p-4 border border-white/5 text-center">
                      <span className="text-[10px] uppercase font-bold text-gray-500">Public Repos</span>
                      <div className="text-xl font-bold text-indigo-400 mt-1">{candidate.github_analysis.repo_count}</div>
                    </div>
                    <div className="glass-card-inner p-4 border border-white/5 text-center">
                      <span className="text-[10px] uppercase font-bold text-gray-500">GitHub Strength</span>
                      <div className="text-xl font-bold text-purple-400 mt-1">{candidate.github_analysis.strength_score}%</div>
                    </div>
                    <div className="glass-card-inner p-4 border border-white/5 text-center">
                      <span className="text-[10px] uppercase font-bold text-gray-500">Project Complexity</span>
                      <div className="text-xl font-bold text-cyan-400 mt-1">{candidate.github_analysis.project_complexity}</div>
                    </div>
                  </div>

                  {/* Insights */}
                  <div className="bg-white/2 border border-white/5 p-4 rounded-xl">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Codebase Analytics</h4>
                    <p className="text-xs text-gray-300 leading-relaxed">{candidate.github_analysis.insights}</p>
                  </div>

                  {/* Languages Found */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Technologies detected on repository tags</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {candidate.github_analysis.languages.map((l, idx) => (
                        <span key={idx} className="text-xs bg-[#111420] border border-white/5 text-indigo-300 px-3 py-1 rounded-md">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="glass-card-inner p-10 text-center text-gray-500 max-w-md mx-auto">
                  <Github className="w-10 h-10 text-gray-600 mx-auto mb-2" />
                  <h5 className="font-bold text-gray-400 text-sm">No GitHub Link Found</h5>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    This candidate did not list a GitHub link in their profile contact list. We could not run remote codebase metrics.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Interview Prep */}
          {activeTab === 'interview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MessagesSquare className="w-4 h-4 text-indigo-400" />
                    AI Interview Question Sheet
                  </h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Custom questions curated for strengths, projects, and missing required skills.</p>
                </div>
              </div>

              <div className="space-y-4">
                {candidate.interview_questions.map((q, idx) => (
                  <div key={idx} className="glass-card-inner p-4 border border-white/5 space-y-2 text-left">
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                        q.type === 'Technical' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        q.type === 'Behavioral' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                        q.type === 'Skill Gap' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                        'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                      }`}>
                        {q.type} Question
                      </span>
                      <span className="text-[10px] text-gray-500 font-semibold uppercase">Focus: {q.focus}</span>
                    </div>
                    <p className="text-xs font-bold text-gray-200 leading-relaxed">
                      "{q.question}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default CandidateModal;
