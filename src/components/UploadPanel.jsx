import { useState } from 'react';
import { FileText, UploadCloud, X, Check, Save } from 'lucide-react';

function UploadPanel({ activeJD, onJDUpdate, onUploadResumes, onClose }) {
  const [jdTitle, setJdTitle] = useState(activeJD.title || '');
  const [jdText, setJdText] = useState(activeJD.text || '');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [savedJd, setSavedJd] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files) {
      setSelectedFiles([...selectedFiles, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleJdSubmit = async (e) => {
    e.preventDefault();
    setSavedJd(true);
    await onJDUpdate(jdTitle, jdText);
    setTimeout(() => setSavedJd(false), 2000);
  };

  const handleResumesSubmit = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    await onUploadResumes(selectedFiles);
    setUploading(false);
    setSelectedFiles([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
      {/* Job Description Panel */}
      <div className="glass-panel p-6 bg-[#0c0f17]/80">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            Define Search Criteria
          </h3>
          {savedJd && (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>
        <form onSubmit={handleJdSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Job Title</label>
            <input
              type="text"
              value={jdTitle}
              onChange={(e) => setJdTitle(e.target.value)}
              placeholder="e.g. Senior Backend Engineer"
              className="w-full bg-[#111420]/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-indigo-500 transition"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Requirements & Competencies</label>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Describe required languages, frameworks, cloud systems, and experience levels..."
              rows={5}
              className="w-full bg-[#111420]/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-indigo-500 transition"
              required
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Update JD Engine
          </button>
        </form>
      </div>

      {/* Resume Upload Panel */}
      <div className="glass-panel p-6 bg-[#0c0f17]/80 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-purple-400" />
              Ingest PDF Resumes
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-gray-500 hover:text-white rounded-lg hover:bg-white/5 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Dropzone */}
          <div className="border-2 border-dashed border-white/10 rounded-2xl p-6 text-center hover:border-indigo-500/50 transition cursor-pointer relative">
            <input
              type="file"
              multiple
              accept=".pdf"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <UploadCloud className="w-8 h-8 text-gray-500 mx-auto mb-3" />
            <p className="text-sm text-gray-300 font-semibold">Drag and drop resumes here</p>
            <p className="text-xs text-gray-500 mt-1">Supports PDF format (multi-file select)</p>
          </div>

          {/* Selected Files Listing */}
          {selectedFiles.length > 0 && (
            <div className="mt-4 max-h-36 overflow-y-auto space-y-2 pr-1">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                Pending Files ({selectedFiles.length})
              </p>
              {selectedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl px-3 py-2 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-6 h-6 rounded-lg bg-red-950/30 border border-red-500/20 flex items-center justify-center font-bold text-red-400 text-[10px]">
                      PDF
                    </div>
                    <span className="truncate text-gray-300 font-medium">{file.name}</span>
                  </div>
                  <button
                    onClick={() => removeFile(idx)}
                    className="text-gray-500 hover:text-white transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            {selectedFiles.length} file(s) selected
          </span>
          <button
            onClick={handleResumesSubmit}
            disabled={selectedFiles.length === 0 || uploading}
            className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer ${
              selectedFiles.length === 0 || uploading
                ? 'bg-white/5 text-gray-600 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/10'
            }`}
          >
            {uploading ? 'Parsing AI Models...' : 'Analyze Candidates'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default UploadPanel;
