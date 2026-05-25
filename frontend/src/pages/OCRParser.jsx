import React, { useState, useEffect } from 'react';
import API from '../services/api';
import axios from 'axios';
import { UploadCloud, FileText, Database, ArrowRight, CheckCircle2, Edit3, Trash, Check, X, AlertTriangle } from 'lucide-react';

const OCRParser = () => {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState('telugu');
  const [loading, setLoading] = useState(false);
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [targetDatasetId, setTargetDatasetId] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Edit Question index states
  const [editIdx, setEditIdx] = useState(null);
  const [editQText, setEditQText] = useState('');
  const [editQOptions, setEditQOptions] = useState(['', '', '', '']);
  const [editQCorrect, setEditQCorrect] = useState('A');
  const [editQExplain, setEditQExplain] = useState('');

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      const response = await API.get('/datasets');
      if (response.data.success) {
        setDatasets(response.data.datasets);
        if (response.data.datasets.length > 0) {
          setTargetDatasetId(response.data.datasets[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load datasets:', err);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleUploadAndParse = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file first.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setParsedQuestions([]);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language);

    try {
      const fastapiUrl = 'http://localhost:8000/api/ocr/parse-pdf';
      const response = await axios.post(fastapiUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setParsedQuestions(response.data.questions);
        setSuccess(`Successfully parsed ${response.data.questions_count} questions from PDF!`);
      }
    } catch (err) {
      console.error('FastAPI parser failure:', err);
      setError(
        err.response?.data?.detail || 
        'FastAPI microservice is offline or returned an error. Ensure uvicorn is running on port 8000.'
      );
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (idx) => {
    setEditIdx(idx);
    const q = parsedQuestions[idx];
    setEditQText(q.questionText);
    setEditQOptions([...q.options]);
    setEditQCorrect(q.correctAnswer);
    setEditQExplain(q.explanation || '');
  };

  const saveEdit = (idx) => {
    const updated = [...parsedQuestions];
    updated[idx] = {
      ...updated[idx],
      questionText: editQText,
      options: [...editQOptions],
      correctAnswer: editQCorrect,
      explanation: editQExplain
    };
    setParsedQuestions(updated);
    setEditIdx(null);
  };

  const deleteQuestion = (idx) => {
    const updated = parsedQuestions.filter((_, i) => i !== idx);
    setParsedQuestions(updated);
  };

  const handleBulkImport = async () => {
    if (!targetDatasetId) {
      setError('Please select a target dataset to import questions into.');
      return;
    }
    if (parsedQuestions.length === 0) {
      setError('No parsed questions available to import.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await API.post(`/datasets/${targetDatasetId}/questions/bulk`, {
        questions: parsedQuestions
      });

      if (response.data.success) {
        setSuccess(`Import Complete! Successfully imported ${response.data.count} questions into the database.`);
        setParsedQuestions([]);
        setFile(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Bulk import failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            AI Ingestion Engine
          </h1>
          <p className="text-xs text-zinc-500 mt-1.5 font-medium">Upload scanned textbook exam PDFs to extract native script questions automatically</p>
        </div>
      </header>

      {/* Alert panels */}
      {error && (
        <div className="mb-6 p-4 bg-red-950/20 border border-red-900/30 text-red-400 rounded text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="mb-6 p-4 bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Layout Grid: Ingestion Upload Card & Verification Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Upload controller card */}
        <div className="lg:col-span-1 space-y-6">
          <form onSubmit={handleUploadAndParse} className="bg-zinc-900 border border-zinc-800 p-6 rounded-md space-y-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800 pb-2">
              Parser Configurations
            </h3>

            <div>
              <label className="block text-[10px] font-medium text-zinc-400 mb-1.5">Target Language Script</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
              >
                <option value="telugu">Telugu</option>
                <option value="tamil">Tamil</option>
                <option value="kannada">Kannada</option>
                <option value="malayalam">Malayalam</option>
                <option value="code-mixed">Code-Mixed</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-medium text-zinc-400 mb-2">Upload Exam paper (PDF)</label>
              <div className="border border-dashed border-zinc-800 hover:border-zinc-700 bg-zinc-950/40 rounded p-6 text-center cursor-pointer transition-all relative">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <UploadCloud className="w-6 h-6 text-zinc-500 mx-auto mb-2" />
                <span className="text-xs text-zinc-300 block font-medium">
                  {file ? file.name : 'Select or drag PDF file'}
                </span>
                <span className="text-[10px] text-zinc-500 mt-1 block">Maximum size 10MB</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !file}
              className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded py-2 px-4 font-semibold text-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Processing OCR & Gemini Parsing...' : 'Run Extraction Pipeline'}
            </button>
          </form>

          {/* Bulk Import action Card */}
          {parsedQuestions.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-md space-y-4">
              <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800 pb-2">
                DB Import Settings
              </h3>

              <div>
                <label className="block text-[10px] font-medium text-zinc-400 mb-2">Target MERN Dataset Repository</label>
                <select
                  value={targetDatasetId}
                  onChange={(e) => setTargetDatasetId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                >
                  <option value="">Select target dataset...</option>
                  {datasets.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.language})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleBulkImport}
                disabled={loading}
                className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded py-2 px-4 font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Import Approved MCQs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Verification Inspector list */}
        <div className="lg:col-span-2 space-y-4">
          {parsedQuestions.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-md p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
              <FileText className="w-10 h-10 text-zinc-600 mb-4" />
              <h3 className="font-semibold text-sm text-zinc-300 mb-2">No Parsed Data</h3>
              <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                Upload an Indic language question paper. The extraction worker will populate this panel with editable question cards for your manual verification.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-md flex justify-between items-center">
                <span className="text-xs font-semibold text-zinc-300">
                  MCQ Extraction Review Area ({parsedQuestions.length} Questions Extracted)
                </span>
                <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">
                  Manual Verification Active
                </span>
              </div>

              {parsedQuestions.map((q, idx) => (
                <div key={idx} className="bg-zinc-900 border border-zinc-800 p-5 rounded-md space-y-4 transition-all">
                  {editIdx === idx ? (
                    // Edit Question Form Card
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase text-zinc-500 mb-1.5">Question Script Text</label>
                        <textarea
                          value={editQText}
                          onChange={(e) => setEditQText(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {editQOptions.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5">
                            <span className="text-xs font-bold text-zinc-400 font-mono">{String.fromCharCode(65 + oIdx)})</span>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const temp = [...editQOptions];
                                temp[oIdx] = e.target.value;
                                setEditQOptions(temp);
                              }}
                              className="bg-transparent text-xs w-full focus:outline-none text-zinc-200"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-4 items-center">
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-1">Correct Answer</label>
                          <select
                            value={editQCorrect}
                            onChange={(e) => setEditQCorrect(e.target.value)}
                            className="bg-zinc-950 border border-zinc-800 rounded py-1 px-3 text-xs text-zinc-200 focus:outline-none"
                          >
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                          </select>
                        </div>
                        <div className="flex-1">
                          <label className="block text-[10px] text-zinc-500 mb-1">Explanation</label>
                          <input
                            type="text"
                            value={editQExplain}
                            onChange={(e) => setEditQExplain(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded py-1 px-3 text-xs text-zinc-200 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          onClick={() => setEditIdx(null)}
                          className="bg-transparent border border-zinc-800 text-zinc-300 text-xs px-3 py-1.5 rounded flex items-center gap-1 cursor-pointer hover:bg-zinc-850"
                        >
                          <X className="w-3.5 h-3.5" /> Cancel
                        </button>
                        <button
                          onClick={() => saveEdit(idx)}
                          className="bg-zinc-100 text-zinc-950 text-xs px-3.5 py-1.5 rounded font-semibold flex items-center gap-1 cursor-pointer hover:bg-zinc-200"
                        >
                          <Check className="w-3.5 h-3.5" /> Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Display Card
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] bg-zinc-950 border border-zinc-800 text-zinc-400 font-bold px-2 py-0.5 rounded font-mono">
                            Q{idx + 1}
                          </span>
                          <span className="text-[9px] uppercase font-bold text-zinc-500">
                            Parsed Output
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold leading-relaxed text-zinc-100">{q.questionText}</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                          {q.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`text-xs p-2 rounded border ${
                                q.correctAnswer === String.fromCharCode(65 + oIdx)
                                  ? 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400 font-medium'
                                  : 'bg-zinc-950 border-zinc-800/60 text-zinc-400'
                              }`}
                            >
                              <span className="font-bold mr-1 font-mono">{String.fromCharCode(65 + oIdx)})</span>
                              {opt}
                            </div>
                          ))}
                        </div>

                        {q.explanation && (
                          <div className="bg-zinc-950 border border-zinc-800/80 rounded p-2 text-[11px] text-zinc-500 leading-normal">
                            <span className="font-semibold block text-zinc-400 mb-0.5">Curation Note:</span>
                            {q.explanation}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          onClick={() => startEdit(idx)}
                          className="text-zinc-500 hover:text-white p-1 rounded bg-zinc-950 border border-zinc-800 transition-all cursor-pointer"
                          title="Edit question text and options"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteQuestion(idx)}
                          className="text-zinc-500 hover:text-red-400 p-1 rounded bg-zinc-950 border border-zinc-800 transition-all cursor-pointer"
                          title="Discard question"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OCRParser;
