import React, { useState, useRef, useEffect } from 'react';
import { Loader2, AlertCircle, Download, BookOpen, Target, CheckCircle, BarChart3, Bot, ChevronDown, ChevronUp, FileText, Info } from 'lucide-react';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import UploadArea from './components/UploadArea';

function App() {
  const [file, setFile] = useState(null);
  const [jobRole, setJobRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentLoadingStep, setCurrentLoadingStep] = useState(0);
  const [uploadMessage, setUploadMessage] = useState(null);
  const [extractedText, setExtractedText] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  // New States
  const [showSuggestions, setShowSuggestions] = useState(false);
  const reportRef = useRef(null);

  const loadingSteps = [
    "Extracting resume text...",
    "Identifying skills...",
    "Running ATS analysis...",
    "Generating recruiter feedback..."
  ];

  useEffect(() => {
    let interval;
    if (loading) {
      setCurrentLoadingStep(0);
      interval = setInterval(() => {
        setCurrentLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
      }, 1500);
    } else {
      setCurrentLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleReset = () => {
    if (window.confirm("Reset analysis?")) {
      setFile(null);
      setJobRole('');
      setJobDescription('');
      setError(null);
      setUploadMessage(null);
      setExtractedText(null);
      setAnalysis(null);
      setShowSuggestions(false);
    }
  };

  const handleAnalyzeResume = async () => {
    setError(null);
    if (!jobRole.trim()) {
      setError("Please enter target job role");
      return;
    }
    if (!file) {
      setError("Please upload resume");
      return;
    }
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF or DOCX allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit");
      return;
    }

    setLoading(true);
    setError(null);
    setUploadMessage(null);
    setExtractedText(null);
    setAnalysis(null);
    setShowSuggestions(false);

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobRole', jobRole);
    formData.append('jobDescription', jobDescription);

    try {
      const response = await axios.post('http://localhost:5000/api/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadMessage(response.data.message);
      if (response.data.text) {
        setExtractedText(response.data.text);
      }
      if (response.data.analysis) {
        setAnalysis(response.data.analysis);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Analysis failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!reportRef.current) return;

    const opt = {
      margin: 0.5,
      filename: 'resume-report.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(reportRef.current).save();
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 border-green-500 bg-green-50';
    if (score >= 60) return 'text-yellow-600 border-yellow-500 bg-yellow-50';
    return 'text-red-600 border-red-500 bg-red-50';
  };

  const currentStep = analysis ? 4 : loading ? 3 : file ? 2 : 1;

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-900 hidden sm:block">
              Resume <span className="text-blue-600">Reality</span> Checker
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleReset}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Reset
            </button>
            {analysis && (
              <button
                onClick={handleDownloadReport}
                className="px-4 py-2 flex items-center text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </button>
            )}
          </div>
        </div>
      </nav>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Progress Hero Section */}
        <div className="text-center space-y-8 max-w-3xl mx-auto py-4">
          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
              See how recruiters <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">actually</span> evaluate your resume
            </h1>
            <p className="text-lg text-slate-500 font-medium">
              Powered by advanced ATS screening algorithms and deep AI analysis.
            </p>
          </div>

          <div className="flex justify-center items-center space-x-2 md:space-x-4 text-xs md:text-sm font-bold text-slate-400">
            <div className={`flex items-center ${currentStep >= 1 ? 'text-blue-600' : ''}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 border-2 ${currentStep >= 1 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>1</span>
              Role
            </div>
            <div className={`w-8 md:w-16 h-1 rounded-full ${currentStep >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`} />

            <div className={`flex items-center ${currentStep >= 2 ? 'text-blue-600' : ''}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 border-2 ${currentStep >= 2 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>2</span>
              Upload
            </div>
            <div className={`w-8 md:w-16 h-1 rounded-full ${currentStep >= 3 ? 'bg-blue-600' : 'bg-slate-200'}`} />

            <div className={`flex items-center ${currentStep >= 3 ? 'text-blue-600' : ''}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 border-2 ${currentStep >= 3 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>3</span>
              Analyze
            </div>
            <div className={`w-8 md:w-16 h-1 rounded-full ${currentStep >= 4 ? 'bg-blue-600' : 'bg-slate-200'}`} />

            <div className={`flex items-center ${currentStep >= 4 ? 'text-blue-600' : ''}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 border-2 ${currentStep >= 4 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>4</span>
              Report
            </div>
          </div>
        </div>

        {/* Dynamic Dashboard Grid (Stacked on Mobile, Columns on Desktop) */}
        <div className={`grid grid-cols-1 ${analysis ? 'xl:grid-cols-12' : 'lg:grid-cols-2 max-w-5xl mx-auto'} gap-8 transition-all duration-500 ease-in-out`}>

          {/* Left Column: Input Forms & Upload */}
          <div className={`${analysis ? 'xl:col-span-4' : 'w-full'} space-y-6 transition-all`}>
            {/* Input Card */}
            <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 flex flex-col h-fit">
              <div className="space-y-6 flex flex-col w-full">

                <div className="w-full text-left space-y-5 mb-2">
                  <div>
                    <label className="flex items-center text-sm font-extrabold text-slate-800 mb-2 uppercase tracking-wide">
                      <Target className="w-4 h-4 mr-2 text-blue-500" /> Target Job Role <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={jobRole}
                      onChange={(e) => setJobRole(e.target.value)}
                      placeholder="e.g. Frontend React Developer"
                      className="w-full p-4 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none transition-all placeholder-slate-400 font-medium text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-extrabold text-slate-800 mb-2 uppercase tracking-wide">
                      <BookOpen className="w-4 h-4 mr-2 text-blue-500" /> Job Description <span className="text-slate-400 font-normal ml-2 capitalize">(Optional)</span>
                    </label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the target job description here to extract highly precise ATS keywords..."
                      rows={4}
                      className="w-full p-4 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none transition-all resize-none placeholder-slate-400 font-medium text-slate-800 leading-relaxed"
                    />
                  </div>
                </div>

                <div className="w-full">
                  <label className="flex items-center text-sm font-extrabold text-slate-800 mb-2 uppercase tracking-wide">
                    Upload Document
                  </label>
                  <UploadArea onSetFile={setFile} file={file} />
                </div>

                <div className="w-full pt-2">
                  {error && (
                    <div className="w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start space-x-3 shadow-inner animate-in fade-in slide-in-from-bottom-2">
                      <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                      <div className="text-left w-full text-sm">
                        <p className="text-red-800 font-bold mb-1">Analysis Halted</p>
                        <p className="text-red-600">{error}</p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleAnalyzeResume}
                    disabled={loading || !file || !jobRole}
                    className={`w-full py-4 px-6 text-white font-bold rounded-2xl shadow-lg transition-all transform active:scale-[0.98] text-lg flex justify-center items-center ${loading || !file || !jobRole ? 'bg-slate-300 cursor-not-allowed shadow-none text-slate-500' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/25'}`}
                  >
                    {loading ? (
                      <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Analyzing your resume...</>
                    ) : (
                      "Analyze Resume"
                    )}
                  </button>
                </div>

              </div>
            </div>

            {/* Context Widget (Extracted Text Preview) */}
            {extractedText && !analysis && (
              <div className="w-full p-6 bg-slate-100/50 border border-slate-200 rounded-3xl text-left animate-in fade-in">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-3">Document Context</h3>
                <p className="text-xs text-slate-500 whitespace-pre-wrap font-mono overflow-hidden h-32 relative">
                  {extractedText.substring(0, 800)}
                  <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-100/50 to-transparent" />
                </p>
              </div>
            )}
          </div>

          {/* Right Column: AI Analytics Dashboard */}
          <div className={`${analysis ? 'xl:col-span-8' : 'w-full'} transition-all`}>
            {analysis ? (
              <div className="space-y-6 w-full animate-in fade-in duration-700 slide-in-from-bottom-4" ref={reportRef}>

                {/* Dashboard KPI Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
                  {/* Card 1: Resume Score */}
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col relative overflow-hidden group">
                    <div className="flex items-center space-x-2 text-slate-500 mb-4 z-10 w-full">
                      <BarChart3 className="w-5 h-5 text-slate-400" />
                      <h4 className="text-sm font-bold uppercase tracking-widest text-left">Resume Score</h4>
                    </div>
                    <div className="flex items-end space-x-2 z-10">
                      <span className={`text-6xl font-black tracking-tighter leading-none ${getScoreColor(analysis.score).split(' ')[0]}`}>{analysis.score}</span>
                      <span className="text-xl font-bold text-slate-300 mb-1">/100</span>
                    </div>
                    {/* Decorative Background Block */}
                    <div className={`absolute -right-6 -bottom-6 w-32 h-32 rounded-full opacity-20 blur-2xl transition-all group-hover:scale-110 ${getScoreColor(analysis.score).split(' ')[2]}`} />
                  </div>

                  {/* Card 2: ATS Match */}
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col relative overflow-hidden group">
                    <div className="flex items-center space-x-2 text-slate-500 mb-4 z-10">
                      <Bot className="w-5 h-5 text-slate-400" />
                      <h4 className="text-sm font-bold uppercase tracking-widest">ATS Score</h4>
                    </div>
                    <div className="flex items-end space-x-2 z-10">
                      <span className={`text-6xl font-black tracking-tighter leading-none ${getScoreColor(analysis.matchScore).split(' ')[0]}`}>{analysis.matchScore}</span>
                      <span className="text-xl font-bold text-slate-300 mb-1">/100</span>
                    </div>
                    <div className={`absolute -right-6 -bottom-6 w-32 h-32 rounded-full opacity-20 blur-2xl transition-all group-hover:scale-110 ${getScoreColor(analysis.matchScore).split(' ')[2]}`} />
                  </div>

                  {/* Card 3: Keyword Coverage */}
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col relative overflow-hidden group">
                    <div className="flex items-center space-x-2 text-slate-500 mb-4 z-10">
                      <CheckCircle className="w-5 h-5 text-slate-400" />
                      <h4 className="text-sm font-bold uppercase tracking-widest">Keywords Match</h4>
                    </div>
                    <div className="flex items-end space-x-2 z-10">
                      <span className="text-6xl font-black tracking-tighter leading-none text-slate-800">
                        {analysis.atsKeywords?.length > 0 ? Math.round(((analysis.matchedKeywords?.length || 0) / analysis.atsKeywords.length) * 100) : 0}<span className="text-4xl">%</span>
                      </span>
                    </div>
                    <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-slate-100 opacity-50 blur-2xl transition-all group-hover:scale-110" />
                  </div>
                </div>

                {/* Explanatory ATS Block */}
                <div className="flex items-start bg-blue-50/50 border border-blue-100 rounded-2xl p-5 text-sm">
                  <Info className="w-5 h-5 text-blue-500 mr-3 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 block mb-1">How ATS Score Works</strong>
                    <span className="text-slate-600 font-medium">
                      ATS Score is calculated by comparing your resume with the job role and description. Higher scores mean better keyword alignment. Low scores indicate missing required skills.
                    </span>
                  </div>
                </div>

                {/* Main Content Dashboard Container */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col mb-4">

                  {/* Recruiter Quote Block */}
                  <div className="p-8 md:p-10 bg-slate-50 border-b border-slate-100 relative">
                    <span className="absolute top-6 left-6 text-6xl text-slate-200 font-serif leading-none italic select-none">"</span>
                    <p className="text-lg md:text-xl text-slate-700 leading-relaxed italic z-10 relative font-medium pl-6 pr-4">
                      {analysis.recruiterOpinion}
                    </p>
                  </div>

                  <div className="p-8 md:p-10 space-y-10 w-full text-left">
                    {/* ATS Keywords Section */}
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900 flex items-center mb-6">
                        <Target className="w-5 h-5 mr-3 text-blue-500" />
                        ATS Compatibility Matrix
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                        <div className="bg-green-50/50 p-6 rounded-2xl border border-green-100 text-left w-full">
                          <h5 className="text-xs font-black text-green-800 uppercase tracking-widest mb-4 flex justify-between items-center w-full">
                            <span>Matched Skills</span>
                            <span className="bg-green-200 text-green-800 px-2 py-1 rounded-md">{analysis.matchedKeywords?.length || 0}</span>
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {analysis.matchedKeywords?.length > 0 ? analysis.matchedKeywords.map((kw, i) => (
                              <span key={i} className="px-3 py-1.5 bg-white shadow-sm text-green-700 rounded-full text-sm font-bold border border-green-200 transition-all hover:-translate-y-0.5">{kw}</span>
                            )) : <span className="text-sm text-slate-500 font-medium">No target keywords found.</span>}
                          </div>
                        </div>

                        <div className="bg-red-50/50 p-6 rounded-2xl border border-red-100 text-left w-full">
                          <h5 className="text-xs font-black text-red-800 uppercase tracking-widest mb-4 flex justify-between items-center w-full">
                            <span>Missing Skills</span>
                            <span className="bg-red-200 text-red-800 px-2 py-1 rounded-md">{analysis.missingKeywords?.length || 0}</span>
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {analysis.missingKeywords?.length > 0 ? analysis.missingKeywords.map((kw, i) => (
                              <span key={i} className="px-3 py-1.5 bg-white shadow-sm text-red-700 rounded-full text-sm font-bold border border-red-200 transition-all hover:-translate-y-0.5">{kw}</span>
                            )) : <span className="text-sm text-slate-500 font-medium">All target keywords present!</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Strengths & Weaknesses Split */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center">
                          <span className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mr-3">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          </span>
                          Strengths
                        </h4>
                        <div className="bg-slate-50 border-l-4 border-green-500 rounded-r-2xl p-6">
                          <ul className="space-y-3">
                            {analysis.strengths.map((item, idx) => (
                              <li key={idx} className="text-sm text-slate-700 font-medium leading-relaxed flex items-start">
                                <span className="text-green-500 mr-2 font-bold">•</span> {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center">
                          <span className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center mr-3">
                            <AlertCircle className="w-4 h-4 text-red-600" />
                          </span>
                          Weaknesses
                        </h4>
                        <div className="bg-slate-50 border-l-4 border-red-500 rounded-r-2xl p-6">
                          <ul className="space-y-3">
                            {analysis.weaknesses.map((item, idx) => (
                              <li key={idx} className="text-sm text-slate-700 font-medium leading-relaxed flex items-start">
                                <span className="text-red-500 mr-2 font-bold">•</span> {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Collapsible Improvement Plan */}
                    <div className="border border-blue-100 rounded-2xl overflow-hidden shadow-sm transition-all duration-300">
                      <button
                        onClick={() => setShowSuggestions(!showSuggestions)}
                        className="w-full bg-blue-50/50 hover:bg-blue-50 p-6 flex items-center justify-between transition-colors focus:outline-none"
                        data-html2canvas-ignore="true"
                      >
                        <div className="flex items-center text-blue-800 font-bold">
                          <BookOpen className="w-5 h-5 mr-3" />
                          Show Improvement Plan
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                          {showSuggestions ? <ChevronUp className="w-4 h-4 text-blue-600" /> : <ChevronDown className="w-4 h-4 text-blue-600" />}
                        </div>
                      </button>

                      {/* Expanded Suggestions List */}
                      <div className={`transition-all duration-500 ease-in-out ${showSuggestions ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                        <div className="p-8 bg-white border-t border-blue-100">
                          <ul className="space-y-4">
                            {analysis.suggestions.map((item, idx) => (
                              <li key={idx} className="flex p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center mr-4 shrink-0 text-sm">
                                  {idx + 1}
                                </div>
                                <p className="text-sm text-slate-700 font-medium leading-relaxed pt-1 flex-1">
                                  {item}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Non-collapsible view explicitly rendered for PDF engines */}
                      <div className="hidden" data-html2canvas-display="block">
                        <div className="p-8 bg-white border-t border-blue-100">
                          <h4 className="text-lg font-bold text-blue-800 mb-4">Improvement Plan</h4>
                          <ul className="space-y-4">
                            {analysis.suggestions.map((item, idx) => (
                              <li key={idx} className="flex p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center mr-4 shrink-0 text-sm">
                                  {idx + 1}
                                </div>
                                <p className="text-sm text-slate-700 font-medium leading-relaxed pt-1 flex-1">
                                  {item}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Quick Resume Tips */}
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900 flex items-center mb-6">
                        <CheckCircle className="w-5 h-5 mr-3 text-blue-500" />
                        Quick Resume Tips
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                          "Keep resume 1 page",
                          "Use bullet points",
                          "Add measurable achievements",
                          "Use action verbs",
                          "Include technical skills"
                        ].map((tip, idx) => (
                          <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start">
                            <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5 mr-3" />
                            <span className="text-sm font-bold text-slate-700">{tip}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            ) : (
              // Empty/Loading State Template Container
              <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 flex flex-col items-center justify-center text-center min-h-[500px]">
                {loading ? (
                  <div className="flex flex-col items-center animate-in fade-in duration-500 max-w-sm w-full mx-auto">
                    <div className="relative mb-8">
                      <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20 animate-pulse" />
                      <div className="bg-white p-4 rounded-full relative shadow-md border border-slate-50">
                        <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-8">Analyzing Resume...</h3>

                    {/* Step By Step Loading Animation Container */}
                    <div className="w-full space-y-3">
                      {loadingSteps.map((stepText, idx) => (
                        <div key={idx} className={`flex flex-col items-start transition-all duration-500 ${currentLoadingStep >= idx ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
                          <span className={`text-[10px] font-black mb-1 uppercase tracking-wider ${currentLoadingStep >= idx ? 'text-blue-500' : 'text-slate-300'}`}>Step {idx + 1}</span>
                          <div className={`flex items-center space-x-3 w-full border rounded-xl p-3 bg-white shadow-sm transition-colors ${currentLoadingStep >= idx ? 'border-blue-100' : 'border-slate-100'}`}>
                            {currentLoadingStep > idx ? (
                              <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                            ) : currentLoadingStep === idx ? (
                              <Loader2 className="h-5 w-5 text-blue-500 animate-spin shrink-0" />
                            ) : (
                              <div className="h-5 w-5 border-2 border-slate-200 rounded-full shrink-0" />
                            )}
                            <span className={`text-sm font-bold text-left ${currentLoadingStep >= idx ? 'text-slate-800' : 'text-slate-400'}`}>
                              {currentLoadingStep > idx ? `✔ ${stepText.replace('...', '')}` : stepText}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center animate-in fade-in max-w-sm mx-auto">
                    <div className="w-24 h-24 mb-6 rounded-full bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center shadow-inner">
                      <BarChart3 className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-3">Awaiting Submission</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">
                      Enter your target job role and upload your resume on the left to see advanced analytics and ATS compatibility.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 bg-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h4 className="font-black text-slate-800 text-lg mb-1 tracking-tight">Resume Reality Checker</h4>
          <p className="text-sm font-medium text-slate-500 mb-3 block">AI-powered ATS resume evaluation tool</p>
          <div className="inline-flex w-16 h-1 rounded-full bg-blue-100 mb-3" />
          <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">Built with React + Node.js + AI</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
