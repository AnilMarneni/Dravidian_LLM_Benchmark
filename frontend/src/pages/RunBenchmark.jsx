import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { Play, RotateCcw, AlertCircle, ListTodo, ShieldAlert } from 'lucide-react';

const RunBenchmark = () => {
  const [runs, setRuns] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [selectedRun, setSelectedRun] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [runName, setRunName] = useState('');
  const [targetDatasetId, setTargetDatasetId] = useState('');
  const [selectedModels, setSelectedModels] = useState([]);

  const pollingInterval = useRef(null);

  const availableModels = [
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Google)' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini (OpenAI)' },
    { id: 'llama-3-mock', name: 'Llama-3-Indic (Mock Inference)' },
    { id: 'qwen-2.5-mock', name: 'Qwen-2.5-Indic (Mock Inference)' }
  ];

  useEffect(() => {
    fetchRuns();
    fetchDatasets();

    pollingInterval.current = setInterval(() => {
      checkActiveRunsProgress();
    }, 3000);

    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current);
    };
  }, []);

  const fetchRuns = async () => {
    try {
      const response = await API.get('/runs');
      if (response.data.success) {
        setRuns(response.data.runs);
      }
    } catch (err) {
      console.error('Failed to load runs:', err);
    }
  };

  const fetchDatasets = async () => {
    try {
      const response = await API.get('/datasets');
      if (response.data.success) {
        const populated = response.data.datasets.filter(d => d.questionCount > 0);
        setDatasets(populated);
        if (populated.length > 0) {
          setTargetDatasetId(populated[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load datasets:', err);
    }
  };

  const checkActiveRunsProgress = async () => {
    try {
      const response = await API.get('/runs');
      if (response.data.success) {
        setRuns(response.data.runs);
        
        if (selectedRun) {
          const updatedSelected = response.data.runs.find(r => r._id === selectedRun._id);
          if (updatedSelected) {
            setSelectedRun(updatedSelected);
          }
        }
      }
    } catch (err) {
      console.error('Progress check failed:', err);
    }
  };

  const handleModelCheckbox = (modelId) => {
    if (selectedModels.includes(modelId)) {
      setSelectedModels(selectedModels.filter(m => m !== modelId));
    } else {
      setSelectedModels([...selectedModels, modelId]);
    }
  };

  const handleTriggerRun = async (e) => {
    e.preventDefault();
    if (!runName.trim() || !targetDatasetId || selectedModels.length === 0) {
      setError('Please provide a name, target dataset, and select at least one evaluation model.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await API.post('/runs', {
        name: runName,
        datasetId: targetDatasetId,
        models: selectedModels
      });

      if (response.data.success) {
        setSuccess('Benchmark enqueued! Processing job in background worker queue.');
        setRunName('');
        setSelectedModels([]);
        fetchRuns();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize benchmark.');
    } finally {
      setLoading(false);
    }
  };

  const handleReplay = async (runId, e) => {
    e.stopPropagation();
    if (!window.confirm('Trigger identical evaluation replay run?')) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await API.post(`/runs/${runId}/replay`);
      if (response.data.success) {
        setSuccess('Replay enqueued successfully.');
        fetchRuns();
      }
    } catch (err) {
      setError('Failed to replay run.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!selectedRun || !selectedRun.details) return;
    
    const headers = ["Index", "Model Name", "Raw Response", "Parsed Answer", "Is Correct", "Latency (ms)", "Tokens Used"];
    const rows = selectedRun.details.map((detail, idx) => [
      idx + 1,
      detail.modelName.replace('-mock', ''),
      `"${detail.rawResponse.replace(/"/g, '""')}"`,
      detail.parsedAnswer || 'N/A',
      detail.isCorrect ? "TRUE" : "FALSE",
      detail.latencyMs,
      detail.tokensUsed
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${selectedRun.name.replace(/\s+/g, "_")}_evaluation_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="bg-zinc-950 border border-zinc-800 text-zinc-400 text-[9px] font-bold px-2 py-0.5 rounded font-mono">PENDING</span>;
      case 'running':
        return <span className="bg-zinc-950 border border-zinc-800 text-indigo-400 text-[9px] font-bold px-2 py-0.5 rounded font-mono animate-pulse">RUNNING</span>;
      case 'completed':
        return <span className="bg-zinc-950 border border-zinc-800 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded font-mono">COMPLETED</span>;
      case 'failed':
        return <span className="bg-zinc-950 border border-zinc-800 text-red-400 text-[9px] font-bold px-2 py-0.5 rounded font-mono">FAILED</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Evaluation Launcher
          </h1>
          <p className="text-xs text-zinc-500 mt-1.5 font-medium">Queue and monitor LLM accuracy runs on Redis-BullMQ clusters</p>
        </div>
      </header>

      {/* Alerts */}
      {error && (
        <div className="mb-6 p-4 bg-red-950/20 border border-red-900/30 text-red-400 rounded text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="mb-6 p-4 bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Grid Layout: Config form and Active runs list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Run Configurations Form */}
        <div className="lg:col-span-1 space-y-6">
          <form onSubmit={handleTriggerRun} className="bg-zinc-900 border border-zinc-800 p-6 rounded-md space-y-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800 pb-2 flex items-center gap-2">
              <Play className="w-3.5 h-3.5 text-zinc-400" /> Setup Evaluation
            </h3>

            <div>
              <label className="block text-[10px] font-medium text-zinc-400 mb-1.5">Run Label/Name</label>
              <input
                type="text"
                placeholder="e.g. Llama Dravidian Grammar Run"
                required
                value={runName}
                onChange={(e) => setRunName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-white focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-medium text-zinc-400 mb-1.5">Target Dataset</label>
              {datasets.length === 0 ? (
                <p className="text-xs text-red-400 bg-red-950/20 border border-red-900/30 p-2.5 rounded">
                  No datasets containing questions are available. Populate a dataset first.
                </p>
              ) : (
                <select
                  value={targetDatasetId}
                  onChange={(e) => setTargetDatasetId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                >
                  {datasets.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.language} - {d.questionCount} Qs)
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-medium text-zinc-400 mb-2">Select Models</label>
              <div className="space-y-2 bg-zinc-950 border border-zinc-800 rounded p-3">
                {availableModels.map((m) => (
                  <label key={m.id} className="flex items-center gap-2 text-xs text-zinc-300 hover:text-white cursor-pointer py-0.5">
                    <input
                      type="checkbox"
                      checked={selectedModels.includes(m.id)}
                      onChange={() => handleModelCheckbox(m.id)}
                      className="rounded border-zinc-850 bg-zinc-950 text-indigo-600 focus:ring-offset-0 focus:ring-0"
                    />
                    <span>{m.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || datasets.length === 0}
              className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded py-2 px-4 font-semibold text-xs transition-all cursor-pointer"
            >
              Start Benchmark Run
            </button>
          </form>
        </div>

        {/* History & Progress monitoring logs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-md space-y-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800 pb-2 flex items-center gap-2">
              <ListTodo className="w-3.5 h-3.5 text-zinc-400" /> Queue Standings
            </h3>

            {runs.length === 0 ? (
              <div className="p-8 text-center text-zinc-500 text-xs bg-zinc-950 border border-zinc-800 rounded font-medium">
                No evaluation runs logged. Initialize a run using the configuration panel.
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {runs.map((run) => {
                  const percent = run.progress?.totalQuestions > 0
                    ? Math.round((run.progress.completedQuestions / run.progress.totalQuestions) * 100)
                    : 0;

                  return (
                    <div
                      key={run._id}
                      onClick={() => setSelectedRun(run)}
                      className={`p-4 rounded border cursor-pointer transition-all flex flex-col justify-between ${
                        selectedRun?._id === run._id
                          ? 'bg-zinc-950 border-zinc-700'
                          : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-750'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                        <div>
                          <h4 className="font-semibold text-xs text-zinc-100">{run.name}</h4>
                          <p className="text-[9px] text-zinc-500 mt-1">
                            Dataset: {run.datasetId?.name || 'Deleted Dataset'} | Language: {run.datasetId?.language || 'Unknown'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(run.status)}
                          <button
                            onClick={(e) => handleReplay(run._id, e)}
                            className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 p-1 rounded transition-all cursor-pointer text-zinc-400 hover:text-white"
                            title="Replay Run"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Display Progress Bar for Active Runs */}
                      {(run.status === 'running' || run.status === 'pending') && (
                        <div className="mt-3 space-y-1.5">
                          <div className="flex justify-between text-[9px] text-zinc-500 font-medium">
                            <span>Processing Queue Jobs...</span>
                            <span className="font-mono text-zinc-300 font-bold">{percent}% ({run.progress?.completedQuestions || 0}/{run.progress?.totalQuestions || 0})</span>
                          </div>
                          <div className="w-full bg-zinc-950 h-1 rounded-full overflow-hidden border border-zinc-850">
                            <div
                              className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {/* Summary Metrics for Completed Runs */}
                      {run.status === 'completed' && run.results && (
                        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-zinc-800/80 flex-wrap text-[9px] font-medium font-mono text-zinc-400">
                          {run.results.map((res, rIdx) => (
                            <div key={rIdx} className="bg-zinc-950 border border-zinc-850 rounded px-2 py-0.5 flex items-center gap-1.5">
                              <span className="text-zinc-500 uppercase">{res.modelName.replace('-mock', '')}:</span>
                              <span className="text-emerald-400 font-bold tabular-nums">{res.accuracy}% Acc</span>
                              <span className="text-zinc-700">|</span>
                              <span className="text-zinc-400 tabular-nums">{res.averageLatencyMs}ms</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Audit Trail Inspector - styled like a terminal console */}
          {selectedRun && (
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-md space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-zinc-800">
                <div>
                  <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Audit Trail Inspector</h3>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Job: {selectedRun.name}</p>
                </div>
                {selectedRun.status === 'completed' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExportCSV}
                      className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px] font-medium px-2.5 py-1 rounded transition-all cursor-pointer"
                    >
                      Export CSV
                    </button>
                    <span className="text-[9px] bg-zinc-950 border border-zinc-800 text-emerald-400 font-semibold px-2 py-1 rounded font-mono">
                      COMPLETED LOG
                    </span>
                  </div>
                )}
              </div>

              {selectedRun.status === 'failed' && (
                <div className="p-3 bg-red-950/20 border border-red-900/30 text-red-400 text-xs rounded flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Error Details: {selectedRun.errorDetails || 'Unknown stack failure'}</span>
                </div>
              )}

              {(!selectedRun.details || selectedRun.details.length === 0) ? (
                <div className="p-8 text-center text-zinc-500 text-xs bg-zinc-950 border border-zinc-800 rounded font-medium">
                  {selectedRun.status === 'running' 
                    ? 'Worker is booting. Audit trail will populate as questions evaluate...' 
                    : 'No evaluations completed yet.'}
                </div>
              ) : (
                <div className="bg-zinc-950 border border-zinc-850 p-4 rounded font-mono text-[11px] leading-relaxed text-zinc-400 max-h-[300px] overflow-y-auto space-y-3">
                  <div className="text-[9px] text-zinc-600 border-b border-zinc-850 pb-1 mb-2 uppercase font-semibold">Terminal Output Console</div>
                  {selectedRun.details.map((detail, dIdx) => (
                    <div key={dIdx} className="space-y-1 py-1 border-b border-zinc-900/80 last:border-b-0">
                      <div className="flex justify-between items-center text-[10px]">
                        <div>
                          <span className="text-zinc-600 mr-2">[{dIdx + 1}]</span>
                          <span className="text-indigo-400 font-semibold uppercase">{detail.modelName.replace('-mock', '')}</span>
                        </div>
                        <span className={detail.isCorrect ? 'text-emerald-400' : 'text-red-400'}>
                          {detail.isCorrect ? 'SUCCESS' : 'FAILURE'}
                        </span>
                      </div>
                      <p className="text-zinc-300 pl-4 font-sans text-xs">Response: "{detail.rawResponse}"</p>
                      <div className="flex gap-4 text-[9px] text-zinc-600 pl-4 font-semibold">
                        <span>LATENCY: <span className="text-zinc-500 tabular-nums">{detail.latencyMs}ms</span></span>
                        <span>TOKENS: <span className="text-zinc-500 tabular-nums">{detail.tokensUsed}</span></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RunBenchmark;
