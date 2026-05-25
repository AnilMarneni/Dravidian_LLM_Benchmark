import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { BookOpen, Layers, BarChart3, Database, Activity, Play, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    datasetsCount: 0,
    runsCount: 0,
    avgAccuracy: 'N/A',
    languagesCount: 4
  });
  const [recentRuns, setRecentRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const [datasetsRes, runsRes, analyticsRes] = await Promise.all([
          API.get('/datasets'),
          API.get('/runs'),
          API.get('/analytics').catch(() => ({ data: { success: false } }))
        ]);

        let avgAcc = 'N/A';
        if (analyticsRes.data.success && analyticsRes.data.leaderboard && analyticsRes.data.leaderboard.length > 0) {
          const totalAcc = analyticsRes.data.leaderboard.reduce((sum, item) => sum + item.accuracy, 0);
          avgAcc = `${Math.round(totalAcc / analyticsRes.data.leaderboard.length)}%`;
        }

        setStats({
          datasetsCount: datasetsRes.data.success ? datasetsRes.data.datasets.length : 0,
          runsCount: runsRes.data.success ? runsRes.data.runs.length : 0,
          avgAccuracy: avgAcc,
          languagesCount: 4
        });

        if (runsRes.data.success) {
          setRecentRuns(runsRes.data.runs.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto bg-zinc-950 text-zinc-100">
      {/* Dashboard Top bar */}
      <header className="mb-8 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            IndicParam Observability Console
          </h1>
          <p className="text-xs text-zinc-500 mt-1.5 font-medium">
            Welcome back, <span className="text-zinc-300 font-semibold">{user?.name || 'Researcher'}</span> (Role: {user?.role})
          </p>
        </div>
      </header>

      {/* Grid Layout for Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-md relative flex flex-col justify-between h-28">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">Supported Languages</span>
            <BookOpen className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-white font-mono tabular-nums leading-none">{stats.languagesCount}</h3>
            <p className="text-[10px] text-zinc-500 mt-1.5">Telugu, Tamil, Kannada, Malayalam</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-md relative flex flex-col justify-between h-28">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">Active Repositories</span>
            <Layers className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-white font-mono tabular-nums leading-none">{loading ? '...' : stats.datasetsCount}</h3>
            <p className="text-[10px] text-zinc-500 mt-1.5">Linguistic benchmark collections</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-md relative flex flex-col justify-between h-28">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">Total Benchmarks Run</span>
            <Database className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-white font-mono tabular-nums leading-none">{loading ? '...' : stats.runsCount}</h3>
            <p className="text-[10px] text-zinc-500 mt-1.5">Evaluations enqueued via Redis</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-md relative flex flex-col justify-between h-28">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">Global Avg Accuracy</span>
            <BarChart3 className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-white font-mono tabular-nums leading-none">{loading ? '...' : stats.avgAccuracy}</h3>
            <p className="text-[10px] text-zinc-500 mt-1.5">Compiled ranking average score</p>
          </div>
        </div>
      </section>

      {/* Main Core Project Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-zinc-900 border border-zinc-800 p-6 rounded-md h-fit">
          <h3 className="text-xs uppercase text-zinc-400 tracking-wider font-semibold mb-4">Pipeline Integration Status</h3>
          <div className="space-y-3">
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded flex justify-between items-center">
              <div>
                <h4 className="font-medium text-sm text-zinc-100">Phase 1: Ingestion & Verification Pipelines</h4>
                <p className="text-xs text-zinc-500 mt-1">Upload exam PDFs, extract native scripts using OCR, and structure MCQ sets.</p>
              </div>
              <Link to="/ocr-parser" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium bg-zinc-900 px-2.5 py-1.5 rounded border border-zinc-800">
                Run OCR <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded flex justify-between items-center">
              <div>
                <h4 className="font-medium text-sm text-zinc-100">Phase 2: Redis Queue Evaluation Runner</h4>
                <p className="text-xs text-zinc-500 mt-1">Select datasets and target models to trigger enqueued async evaluations.</p>
              </div>
              <Link to="/run-benchmark" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium bg-zinc-900 px-2.5 py-1.5 rounded border border-zinc-800">
                Open Runner <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded flex justify-between items-center">
              <div>
                <h4 className="font-medium text-sm text-zinc-100">Phase 3: Visual Analytics Leaderboards</h4>
                <p className="text-xs text-zinc-500 mt-1">Compare model performance by language script and inspect latency trade-offs.</p>
              </div>
              <Link to="/leaderboard" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium bg-zinc-900 px-2.5 py-1.5 rounded border border-zinc-800">
                View Charts <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Recent Run History logs */}
        <section className="lg:col-span-1 bg-zinc-900 border border-zinc-800 p-6 rounded-md h-fit">
          <h3 className="text-xs uppercase text-zinc-400 tracking-wider font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-zinc-400" /> Recent Run Logs
          </h3>

          {loading ? (
            <div className="text-center py-6 text-xs text-zinc-500 font-medium">Loading logs...</div>
          ) : recentRuns.length === 0 ? (
            <div className="text-center py-6 text-xs text-zinc-500 border border-dashed border-zinc-800 rounded">
              No evaluation runs recorded.
            </div>
          ) : (
            <div className="space-y-2">
              {recentRuns.map((run) => (
                <div key={run._id} className="p-3 bg-zinc-950 border border-zinc-800 rounded text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-zinc-200 truncate max-w-[150px]">{run.name}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      run.status === 'completed' 
                        ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-900/30' 
                        : 'bg-yellow-950/20 text-yellow-400 border border-yellow-900/30'
                    }`}>
                      {run.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500">Language: {run.datasetId?.language || 'Unknown'}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
