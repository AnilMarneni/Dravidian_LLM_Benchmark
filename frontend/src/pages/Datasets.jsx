import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Database, Plus, Trash2, CheckCircle2, ChevronRight, X, AlertTriangle } from 'lucide-react';

const Datasets = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filtering states
  const [langFilter, setLangFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');

  // Form states - Dataset Creation
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newLang, setNewLang] = useState('telugu');
  const [newCat, setNewCat] = useState('grammar');
  const [newDiff, setNewDiff] = useState('medium');

  // Form states - Question Creation
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [qType, setQType] = useState('mcq');
  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState('A'); 
  const [qCorrectText, setQCorrectText] = useState(''); 
  const [qExplain, setQExplain] = useState('');

  useEffect(() => {
    fetchDatasets();
  }, [langFilter, catFilter]);

  const fetchDatasets = async () => {
    setLoading(true);
    try {
      let query = '/datasets';
      const params = [];
      if (langFilter) params.push(`language=${langFilter}`);
      if (catFilter) params.push(`category=${catFilter}`);
      if (params.length > 0) query += `?${params.join('&')}`;

      const response = await API.get(query);
      if (response.data.success) {
        setDatasets(response.data.datasets);
      }
    } catch (err) {
      setError('Failed to fetch datasets.');
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async (datasetId, page = 1) => {
    setLoading(true);
    try {
      const response = await API.get(`/datasets/${datasetId}/questions?page=${page}&limit=10`);
      if (response.data.success) {
        setQuestions(response.data.questions);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      setError('Failed to retrieve questions.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDataset = (dataset) => {
    setSelectedDataset(dataset);
    fetchQuestions(dataset._id, 1);
    setShowAddQuestion(false);
  };

  const handleCreateDataset = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      const response = await API.post('/datasets', {
        name: newName,
        description: newDesc,
        language: newLang,
        category: newCat,
        difficulty: newDiff,
      });

      if (response.data.success) {
        setSuccess('Dataset successfully created!');
        fetchDatasets();
        setShowCreateModal(false);
        setNewName('');
        setNewDesc('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create dataset.');
    }
  };

  const handleDeleteDataset = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this dataset? This will permanently delete all associated questions.')) return;
    
    setError('');
    setSuccess('');
    try {
      const response = await API.delete(`/datasets/${id}`);
      if (response.data.success) {
        setSuccess('Dataset deleted successfully.');
        if (selectedDataset?._id === id) {
          setSelectedDataset(null);
          setQuestions([]);
        }
        fetchDatasets();
      }
    } catch (err) {
      setError('Failed to delete dataset.');
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      type: qType,
      questionText: qText,
      explanation: qExplain,
    };

    if (qType === 'mcq' || qType === 'assertion_reason') {
      payload.options = qOptions.filter(o => o.trim() !== '');
      payload.correctAnswer = qCorrect;
    } else {
      payload.correctAnswer = qCorrectText;
    }

    try {
      const response = await API.post(`/datasets/${selectedDataset._id}/questions`, payload);
      if (response.data.success) {
        setSuccess('Question added successfully!');
        fetchQuestions(selectedDataset._id, pagination.page);
        setQText('');
        setQOptions(['', '', '', '']);
        setQCorrect('A');
        setQCorrectText('');
        setQExplain('');
        setShowAddQuestion(false);
        fetchDatasets().then(() => {
          const updated = datasets.find(d => d._id === selectedDataset._id);
          if (updated) setSelectedDataset(updated);
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to insert question.');
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question?')) return;
    setError('');
    setSuccess('');

    try {
      const response = await API.delete(`/datasets/${selectedDataset._id}/questions/${qId}`);
      if (response.data.success) {
        setSuccess('Question removed.');
        fetchQuestions(selectedDataset._id, pagination.page);
        fetchDatasets();
      }
    } catch (err) {
      setError('Failed to delete question.');
    }
  };

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Dataset Repository
          </h1>
          <p className="text-xs text-zinc-500 mt-1.5 font-medium">Configure and manage benchmarks for Dravidian NLP models</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 text-xs font-semibold rounded px-4 py-2 cursor-pointer transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Dataset</span>
        </button>
      </header>

      {/* Notifications */}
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

      {/* Grid Layout: Left is Dataset List, Right is Question Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Filters & Dataset Cards */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-md">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-4">Repo Filters</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-medium text-zinc-400 mb-1.5">Language</label>
                <select
                  value={langFilter}
                  onChange={(e) => setLangFilter(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                >
                  <option value="">All Languages</option>
                  <option value="telugu">Telugu</option>
                  <option value="tamil">Tamil</option>
                  <option value="kannada">Kannada</option>
                  <option value="malayalam">Malayalam</option>
                  <option value="code-mixed">Code-Mixed</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-medium text-zinc-400 mb-1.5">Cognitive Category</label>
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                >
                  <option value="">All Categories</option>
                  <option value="grammar">Grammar</option>
                  <option value="culture">Culture Reasoning</option>
                  <option value="mcq_reasoning">MCQ Reasoning</option>
                  <option value="general_knowledge">General Knowledge</option>
                  <option value="understanding">Language Understanding</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Available Datasets ({datasets.length})</h3>
            
            {datasets.length === 0 ? (
              <div className="bg-zinc-900 border border-zinc-800 p-8 text-center rounded text-zinc-500 text-xs font-medium">
                No datasets matching the criteria. Click "New Dataset" to initialize one.
              </div>
            ) : (
              datasets.map((dataset) => (
                <div
                  key={dataset._id}
                  onClick={() => handleSelectDataset(dataset)}
                  className={`p-5 rounded-md cursor-pointer relative overflow-hidden transition-all flex flex-col justify-between border ${
                    selectedDataset?._id === dataset._id
                      ? 'border-indigo-500/50 bg-zinc-900 border-l-2 border-l-indigo-500'
                      : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="pr-4">
                      <h4 className="font-semibold text-sm text-zinc-100">{dataset.name}</h4>
                      <p className="text-xs text-zinc-500 mt-1 line-clamp-2 leading-relaxed">{dataset.description}</p>
                    </div>
                    <button
                      onClick={(e) => handleDeleteDataset(dataset._id, e)}
                      className="text-zinc-500 hover:text-red-400 p-1 rounded transition-all cursor-pointer"
                      title="Delete Dataset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-zinc-800/60 text-[9px] uppercase font-semibold text-zinc-400 flex-wrap">
                    <span className="bg-zinc-950 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
                      {dataset.language}
                    </span>
                    <span className="bg-zinc-950 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
                      {dataset.category.replace('_', ' ')}
                    </span>
                    <span className="bg-zinc-950 border border-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono">
                      {dataset.questionCount} Questions
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: Questions Inspector */}
        <div className="lg:col-span-2 space-y-6">
          {!selectedDataset ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-md p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
              <Database className="w-10 h-10 text-zinc-600 mb-4" />
              <h3 className="font-semibold text-sm text-zinc-300 mb-2">No Dataset Selected</h3>
              <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                Select an existing dataset from the left panel to inspect questions, upload files, or insert manual benchmarks.
              </p>
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-md p-6 space-y-6">
              
              {/* Dataset Header Card Details */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-zinc-800">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[9px] uppercase bg-zinc-950 text-zinc-400 px-2 py-0.5 rounded font-semibold border border-zinc-800">
                      {selectedDataset.language}
                    </span>
                    <span className="text-[9px] uppercase bg-zinc-950 text-zinc-400 px-2 py-0.5 rounded font-semibold border border-zinc-800">
                      {selectedDataset.category}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-white">{selectedDataset.name}</h2>
                  <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{selectedDataset.description}</p>
                </div>
                
                <button
                  onClick={() => setShowAddQuestion(!showAddQuestion)}
                  className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-semibold rounded px-3 py-1.5 transition-all cursor-pointer"
                >
                  {showAddQuestion ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{showAddQuestion ? 'Close Panel' : 'Add Question'}</span>
                </button>
              </div>

              {/* Add Question Expandable Panel */}
              {showAddQuestion && (
                <form onSubmit={handleAddQuestion} className="bg-zinc-950 border border-zinc-800 rounded p-5 space-y-4">
                  <h4 className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 border-b border-zinc-800 pb-2">
                    New Question Builder
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Format Type</label>
                      <select
                        value={qType}
                        onChange={(e) => setQType(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                      >
                        <option value="mcq">Multiple Choice Question (MCQ)</option>
                        <option value="assertion_reason">Assertion-Reason Pair</option>
                        <option value="fill_blanks">Fill in the Blanks</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Question Content</label>
                    <textarea
                      placeholder="e.g. తెలుగు వర్ణమాలలో అచ్చులు ఎన్ని?"
                      required
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded py-2 px-3 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 min-h-[80px] placeholder-zinc-700"
                    />
                  </div>

                  {(qType === 'mcq' || qType === 'assertion_reason') ? (
                    <div className="space-y-3">
                      <label className="block text-[10px] font-semibold text-zinc-500">Options (provide at least 2)</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {qOptions.map((opt, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded px-3 py-2">
                            <span className="text-xs font-bold text-zinc-400 font-mono">{String.fromCharCode(65 + idx)})</span>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const newOpts = [...qOptions];
                                newOpts[idx] = e.target.value;
                                setQOptions(newOpts);
                              }}
                              placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                              className="bg-transparent text-xs w-full focus:outline-none text-zinc-200"
                              required={idx < 2}
                            />
                          </div>
                        ))}
                      </div>

                      <div className="pt-2">
                        <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Correct Choice Key</label>
                        <select
                          value={qCorrect}
                          onChange={(e) => setQCorrect(e.target.value)}
                          className="bg-zinc-900 border border-zinc-800 rounded py-1.5 px-3 text-xs text-zinc-200 focus:outline-none"
                        >
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Correct Answer Text</label>
                      <input
                        type="text"
                        placeholder="Expected text match"
                        required
                        value={qCorrectText}
                        onChange={(e) => setQCorrectText(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded py-2 px-3 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Research Explanation / Cultural Context (Optional)</label>
                    <textarea
                      placeholder="Add grammar rules, phonetic exceptions, or cultural background details..."
                      value={qExplain}
                      onChange={(e) => setQExplain(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 min-h-[60px] placeholder-zinc-700"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded py-2 px-4 font-semibold text-xs transition-all cursor-pointer"
                  >
                    Save Question to Database
                  </button>
                </form>
              )}

              {/* Questions List View */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Question List ({pagination.total || 0})</h3>
                
                {questions.length === 0 ? (
                  <div className="p-8 text-center text-zinc-500 text-xs bg-zinc-950 border border-zinc-800 rounded font-medium">
                    No questions inside this dataset. Click "Add Question" to configure one or upload via OCR/JSON.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {questions.map((question, idx) => (
                      <div
                        key={question._id}
                        className="bg-zinc-950 border border-zinc-800 rounded p-4 flex justify-between items-start gap-4 transition-all hover:border-zinc-700"
                      >
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold bg-zinc-900 border border-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
                              Q{(pagination.page - 1) * 10 + idx + 1}
                            </span>
                            <span className="text-[9px] uppercase font-bold text-indigo-400">
                              {question.type.replace('_', ' ')}
                            </span>
                          </div>

                          <h5 className="text-xs font-semibold leading-relaxed text-zinc-100">{question.questionText}</h5>

                          {(question.type === 'mcq' || question.type === 'assertion_reason') && question.options && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                              {question.options.map((opt, oIdx) => (
                                <div
                                  key={oIdx}
                                  className={`text-xs p-2 rounded border ${
                                    question.correctAnswer === String.fromCharCode(65 + oIdx)
                                      ? 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400 font-medium'
                                      : 'bg-zinc-900 border-zinc-800/60 text-zinc-400'
                                  }`}
                                >
                                  <span className="font-bold mr-1 font-mono">{String.fromCharCode(65 + oIdx)})</span>
                                  {opt}
                                </div>
                              ))}
                            </div>
                          )}

                          {question.type === 'fill_blanks' && (
                            <p className="text-xs text-zinc-400 mt-1">
                              Correct answer: <span className="text-emerald-400 font-semibold">{question.correctAnswer}</span>
                            </p>
                          )}

                          {question.explanation && (
                            <div className="bg-zinc-900 border border-zinc-800/80 rounded p-2.5 mt-2 text-[11px] text-zinc-500 leading-normal">
                              <span className="font-semibold text-zinc-400 block mb-0.5">Explanation:</span>
                              {question.explanation}
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => handleDeleteQuestion(question._id)}
                          className="text-zinc-500 hover:text-red-400 p-1 rounded transition-all cursor-pointer shrink-0"
                          title="Remove Question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                      <div className="flex justify-between items-center pt-4 border-t border-zinc-800 text-xs text-zinc-500">
                        <span>
                          Showing page {pagination.page} of {pagination.pages} ({pagination.total} total)
                        </span>
                        <div className="flex gap-2">
                          <button
                            disabled={pagination.page <= 1}
                            onClick={() => fetchQuestions(selectedDataset._id, pagination.page - 1)}
                            className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                          >
                            Prev
                          </button>
                          <button
                            disabled={pagination.page >= pagination.pages}
                            onClick={() => fetchQuestions(selectedDataset._id, pagination.page + 1)}
                            className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Dataset Dialog Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-md p-6 relative">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1 rounded"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-semibold uppercase text-zinc-400 tracking-wider mb-4 border-b border-zinc-800 pb-2">Create Benchmark Dataset</h3>

            <form onSubmit={handleCreateDataset} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Dataset Title</label>
                <input
                  type="text"
                  placeholder="e.g. Telugu Grammar UGC-NET 2018"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-sm text-white focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Description / Curation Notes</label>
                <textarea
                  placeholder="Detail the source materials, exam years, and linguistic patterns tested..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-white focus:outline-none focus:border-zinc-500 min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Language</label>
                  <select
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none"
                  >
                    <option value="telugu">Telugu</option>
                    <option value="tamil">Tamil</option>
                    <option value="kannada">Kannada</option>
                    <option value="malayalam">Malayalam</option>
                    <option value="code-mixed">Code-Mixed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Aspect Category</label>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none"
                  >
                    <option value="grammar">Grammar</option>
                    <option value="culture">Culture Reasoning</option>
                    <option value="mcq_reasoning">MCQ Reasoning</option>
                    <option value="general_knowledge">General Knowledge</option>
                    <option value="understanding">Language Understanding</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5">Difficulty</label>
                  <select
                    value={newDiff}
                    onChange={(e) => setNewDiff(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded py-2.5 px-4 font-semibold text-xs flex items-center justify-center gap-2 mt-6 cursor-pointer"
              >
                <Database className="w-4 h-4" />
                <span>Initialize Dataset</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Datasets;
