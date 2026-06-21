import { useState, useEffect } from 'react';
import { LayoutDashboard, Users, MessageSquare, Star, FileText, CheckCircle, Sparkles, UploadCloud } from 'lucide-react';
import Dashboard from './components/Dashboard';
import CandidateList from './components/CandidateList';
import CopilotChat from './components/CopilotChat';
import ShortlistPanel from './components/ShortlistPanel';
import CandidateModal from './components/CandidateModal';
import UploadPanel from './components/UploadPanel';
import './App.css';

const API_URL = 'http://localhost:8000';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [candidates, setCandidates] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [activeJD, setActiveJD] = useState({ title: '', text: '' });
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch JD
      const jdRes = await fetch(`${API_URL}/api/job-description`);
      if (jdRes.ok) {
        const jdData = await jdRes.json();
        setActiveJD(jdData);
      }

      // Fetch candidates
      const candRes = await fetch(`${API_URL}/api/candidates`);
      if (candRes.ok) {
        const candData = await candRes.json();
        setCandidates(candData);
      }

      // Fetch dashboard metrics
      const dashRes = await fetch(`${API_URL}/api/dashboard`);
      if (dashRes.ok) {
        const dashData = await dashRes.json();
        setDashboardData(dashData);
      }
    } catch (error) {
      print('Error fetching RecruitAI X data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleJDUpdate = async (title, text) => {
    try {
      const res = await fetch(`${API_URL}/api/job-description`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, text }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleResumeUpload = async (files) => {
    const formData = new FormData();
    for (let file of files) {
      formData.append('files', file);
    }

    try {
      const res = await fetch(`${API_URL}/api/upload-resumes`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        await fetchData();
        setShowUpload(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#080b11] text-gray-100">
      {/* Sidebar Navigation */}
      <aside className="w-68 bg-[#0c0f17]/90 border-r border-white/5 flex flex-col justify-between p-6 no-print">
        <div>
          {/* Logo Brand */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                RecruitAI X
              </h1>
              <p className="text-xs text-purple-400/80 font-medium">Hiring Copilot</p>
            </div>
          </div>

          {/* Nav list */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600/25 text-indigo-200 border-l-2 border-indigo-500'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Executive Dashboard
            </button>
            <button
              onClick={() => setActiveTab('candidates')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'candidates'
                  ? 'bg-indigo-600/25 text-indigo-200 border-l-2 border-indigo-500'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              Leaderboard & Rank
            </button>
            <button
              onClick={() => setActiveTab('shortlist')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'shortlist'
                  ? 'bg-indigo-600/25 text-indigo-200 border-l-2 border-indigo-500'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Star className="w-4 h-4" />
              Executive Shortlist
            </button>
            <button
              onClick={() => setActiveTab('copilot')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'copilot'
                  ? 'bg-indigo-600/25 text-indigo-200 border-l-2 border-indigo-500'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              AI Recruiter Copilot
            </button>
          </nav>
        </div>

        {/* User Card */}
        <div className="pt-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-900/50 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-300">
              HR
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-200">Senior Recruiter</p>
              <p className="text-[10px] text-gray-500">Corporate Talent Acquisition</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header Bar */}
        <header className="h-20 bg-[#0c0f17]/40 border-b border-white/5 px-8 flex items-center justify-between no-print">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Active Search Pipeline</span>
            <h2 className="text-md font-semibold text-gray-200 truncate max-w-lg">
              {activeJD.title || 'Untitled Recruitment Search'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              Ingest Candidates & JD
            </button>
            <button
              onClick={fetchData}
              className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer"
              title="Refresh pipeline"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18" />
              </svg>
            </button>
          </div>
        </header>

        {/* Upload Panels Dropdown overlay */}
        {showUpload && (
          <div className="p-8 bg-[#0c0f17]/60 border-b border-white/5 no-print">
            <UploadPanel 
              activeJD={activeJD} 
              onJDUpdate={handleJDUpdate} 
              onUploadResumes={handleResumeUpload} 
              onClose={() => setShowUpload(false)}
            />
          </div>
        )}

        {/* Content body */}
        <div className="flex-grow p-8">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
              <p className="text-sm text-gray-400">Analyzing resume intelligence profiles...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard data={dashboardData} onViewCandidate={setSelectedCandidate} />
              )}
              {activeTab === 'candidates' && (
                <CandidateList candidates={candidates} onViewCandidate={setSelectedCandidate} />
              )}
              {activeTab === 'shortlist' && (
                <ShortlistPanel candidates={candidates} onViewCandidate={setSelectedCandidate} />
              )}
              {activeTab === 'copilot' && (
                <CopilotChat candidates={candidates} />
              )}
            </>
          )}
        </div>
      </main>

      {/* Talent Intelligence Report Modal */}
      {selectedCandidate && (
        <CandidateModal 
          candidate={selectedCandidate} 
          onClose={() => setSelectedCandidate(null)} 
        />
      )}
    </div>
  );
}

export default App;
