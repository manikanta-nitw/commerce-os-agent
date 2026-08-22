import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, AlertTriangle, ArrowRight, CheckCircle2, ChevronRight, 
  Database, GitMerge, LayoutDashboard, Search, 
  Settings, ShieldCheck, TerminalSquare, Users 
} from 'lucide-react';
import { 
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis 
} from 'recharts';

// --- TYPES ---
interface Metrics {
  total_visitors: number;
  total_revenue: number;
  revenue_at_risk: number;
  overall_conversion_rate: number;
  payment_success_rate: number;
  total_transactions: number;
}

interface CommerceData {
  overview_metrics: Metrics;
  current_signal: any;
  root_cause_diagnosis: any;
  growth_interventions: any[];
}

// --- MOCK CHART DATA ---
const chartData = [
  { time: '00:00', revenue: 4000, conversion: 68 },
  { time: '04:00', revenue: 3000, conversion: 65 },
  { time: '08:00', revenue: 8000, conversion: 71 },
  { time: '12:00', revenue: 12000, conversion: 69 },
  { time: '16:00', revenue: 15000, conversion: 62 }, 
  { time: '20:00', revenue: 9000, conversion: 58 },
  { time: '24:00', revenue: 5000, conversion: 55 },
];

export default function App() {
  const [data, setData] = useState<CommerceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeploying, setIsDeploying] = useState(false);
  const [experimentSuccess, setExperimentSuccess] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/intelligence/run')
      .then(res => {
        if (!res.ok) throw new Error("Backend returned a 404 or 500 error");
        return res.json();
      })
      .then((json: CommerceData) => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setData(null); // Gracefully shows the ERR_CONNECTION_REFUSED screen instead of crashing
        setLoading(false);
      });
  }, []);

  // API EXECUTION LOGIC
  const handleDeployIntervention = async () => {
    setIsDeploying(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/intelligence/experiment/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          intervention_id: data?.growth_interventions[0].id,
          action_name: data?.growth_interventions[0].name
        })
      });
      if (response.ok) setExperimentSuccess(true);
    } catch (error) {
      console.error("Deployment failed:", error);
    }
    setIsDeploying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] flex flex-col items-center justify-center text-white font-sans">
        <div className="w-72">
          <div className="flex justify-between text-[10px] text-zinc-500 font-mono mb-2 uppercase tracking-widest">
            <span>System Boot</span>
            <span>CommerceOS v2.4</span>
          </div>
          <div className="h-1 w-full bg-zinc-900 overflow-hidden">
            <motion.div 
              className="h-full bg-blue-600"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.2, ease: "linear" }}
            />
          </div>
          <p className="text-[11px] text-zinc-400 mt-3 font-mono text-center">Establishing secure connection to intelligence engine...</p>
        </div>
      </div>
    );
  }

  if (!data) return <div className="min-h-screen bg-[#09090B] text-zinc-500 flex items-center justify-center font-mono text-sm">ERR_CONNECTION_REFUSED: BACKEND OFFLINE</div>;

  return (
    <div className="flex h-screen bg-[#09090B] text-zinc-100 font-sans overflow-hidden selection:bg-blue-500/30">
      
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-zinc-800 bg-[#09090B] flex flex-col justify-between hidden md:flex z-20">
        <div>
          <div className="h-14 flex items-center px-6 border-b border-zinc-800 bg-[#09090B]">
            <div className="flex items-center gap-2 text-white">
              <Database size={16} className="text-blue-500" />
              <span className="font-semibold tracking-wide text-sm">CommerceOS</span>
            </div>
          </div>
          
          <nav className="p-4 space-y-0.5">
            <p className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 mt-2">Platform</p>
            <NavItem icon={<LayoutDashboard size={15} />} label="Overview" active />
            <NavItem icon={<Activity size={15} />} label="Performance" />
            <NavItem icon={<Users size={15} />} label="Cohorts" />
            
            <p className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 mt-6">Intelligence</p>
            <NavItem icon={<GitMerge size={15} />} label="Routing Rules" />
            <NavItem icon={<TerminalSquare size={15} />} label="Audit Logs" />
          </nav>
        </div>
        
        <div className="p-4 border-t border-zinc-800">
          <NavItem icon={<Settings size={15} />} label="Configuration" />
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#09090B]">
        
        {/* HEADER */}
        <header className="h-14 border-b border-zinc-800 bg-[#09090B] flex items-center justify-between px-8 sticky top-0 z-30">
          <div className="flex items-center text-xs text-zinc-500 font-medium">
            <span>Dashboards</span>
            <ChevronRight size={12} className="mx-2" />
            <span className="text-zinc-200">System Intelligence</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs text-zinc-400 bg-[#18181B] px-3 py-1.5 rounded-md border border-zinc-800 hover:border-zinc-700 transition-colors cursor-text">
              <Search size={14} />
              <span className="w-48">Search records...</span>
              <kbd className="ml-auto font-mono text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400 border border-zinc-700">⌘K</kbd>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
              <span className="text-[11px] text-zinc-300 font-medium tracking-wide">System Optimal</span>
            </div>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <div className="flex-1 overflow-auto p-8 custom-scrollbar">
          <div className="max-w-[1400px] mx-auto space-y-6">
            
            {/* Header Title */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <h2 className="text-xl font-semibold tracking-tight text-white">System Intelligence</h2>
              <p className="text-zinc-400 mt-1 text-sm">Automated analysis has identified <span className="text-white font-medium">1 optimization priority</span> for this cycle.</p>
            </motion.div>

            {/* KPI METRICS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <KPICard title="Gross Volume" value={`₹${(data.overview_metrics.total_revenue / 100000).toFixed(2)}L`} change="+12.4%" />
              <KPICard title="Auth Rate" value={`${data.overview_metrics.overall_conversion_rate}%`} change="+4.8%" />
              <KPICard title="Revenue Exposure" value={`₹${(data.overview_metrics.revenue_at_risk / 100000).toFixed(2)}L`} change="Action Req" warning={true} />
              <KPICard title="Txn Count" value={data.overview_metrics.total_transactions.toLocaleString()} change="Stable" />
            </div>

            {/* MAIN LAYOUT GRID */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* LEFT COL: Primary Diagnosis */}
              <div className="xl:col-span-2 space-y-6">
                
                {/* ACTIONABLE DIAGNOSIS CARD */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                  className="bg-[#18181B] rounded-xl border border-zinc-800 overflow-hidden shadow-sm"
                >
                  <div className="h-0.5 w-full bg-blue-600"></div>
                  
                  <div className="p-7">
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center gap-2 text-blue-500">
                        <Activity size={16} />
                        <h3 className="font-bold tracking-wide text-xs uppercase">Automated Diagnosis</h3>
                      </div>
                      
                      {/* DRAWER BUTTON */}
                      <div className="flex gap-3">
                        <button 
                          onClick={() => setIsDrawerOpen(true)}
                          className="text-[11px] font-mono text-blue-400 hover:text-blue-300 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-colors px-2.5 py-1 rounded flex items-center gap-2"
                        >
                          <TerminalSquare size={12} />
                          VIEW_AGENT_TRACE
                        </button>
                        <span className="text-[11px] font-mono text-zinc-400 bg-[#09090B] border border-zinc-800 px-2.5 py-1 rounded">
                          CONFIDENCE: {(data.current_signal.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>

                    <h1 className="text-2xl font-semibold mb-3 tracking-tight text-zinc-100">{data.current_signal.title}</h1>
                    <p className="text-zinc-400 text-sm mb-8 leading-relaxed max-w-3xl">
                      {data.root_cause_diagnosis.hypothesis}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      {/* Evidence List */}
                      <div>
                        <h4 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-4">Telemetry Evidence</h4>
                        <ul className="space-y-3">
                          {data.root_cause_diagnosis.evidence.map((ev: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-3 text-sm text-zinc-300">
                              <ShieldCheck size={16} className="text-zinc-500 shrink-0 mt-0.5" />
                              <span className="leading-snug">{ev}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Proposed Intervention */}
                      <div className="bg-[#09090B] rounded-lg border border-zinc-800 p-5">
                        <h4 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-4">Proposed Configuration</h4>
                        <p className="font-medium text-sm text-zinc-200 mb-5">{data.growth_interventions[0].name}</p>
                        
                        <div className="flex justify-between items-center text-sm border-b border-zinc-800 pb-3 mb-3">
                          <span className="text-zinc-500">Projected Uplift</span>
                          <span className="text-emerald-500 font-mono font-medium">{data.growth_interventions[0].expected_uplift}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-zinc-500">Recoverable Yield</span>
                          <span className="text-zinc-100 font-mono font-medium tracking-tight">₹{data.growth_interventions[0].expected_recovered_revenue.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* DEPLOYMENT FOOTER */}
                    <div className="pt-6 border-t border-zinc-800 flex items-center justify-between">
                      <AnimatePresence mode="wait">
                        {experimentSuccess ? (
                          <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="text-emerald-500 px-4 py-2 rounded font-medium text-sm flex items-center gap-2 border border-emerald-500/20 bg-emerald-500/10"
                          >
                            <CheckCircle2 size={16} /> Configuration Deployed Successfully
                          </motion.div>
                        ) : (
                          <button 
                            onClick={handleDeployIntervention} disabled={isDeploying}
                            className={`
                              ${isDeploying ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed border-zinc-700' : 'bg-white text-black hover:bg-zinc-200 border-transparent'} 
                              border px-6 py-2 rounded text-sm font-semibold transition-colors flex items-center gap-2
                            `}
                          >
                            {isDeploying ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-zinc-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Executing Update...
                              </>
                            ) : (
                              <>Deploy Smart-Routing Configuration <ArrowRight size={16} /></>
                            )}
                          </button>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>

                {/* CHART */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="bg-[#18181B] rounded-xl border border-zinc-800 p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-sm text-zinc-300">Transaction Volume (24H)</h3>
                  </div>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="time" stroke="#52525B" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                        <YAxis stroke="#52525B" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} dx={-10}/>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#09090B', borderColor: '#27272A', color: '#F4F4F5', fontSize: '12px', borderRadius: '6px' }}
                          itemStyle={{ color: '#60A5FA', fontFamily: 'monospace' }}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              </div>

              {/* RIGHT COL */}
              <div className="xl:col-span-1 space-y-6">
                
                {/* ACTIVE INCIDENTS */}
                <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="bg-[#18181B] rounded-xl border border-zinc-800 p-5">
                  <h3 className="font-semibold text-sm text-zinc-300 mb-4">Active Incidents</h3>
                  <div className="space-y-3">
                    <div className="p-4 rounded-lg bg-[#09090B] border border-red-900/50 relative overflow-hidden">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-600"></div>
                      <div className="flex justify-between items-center mb-1 pl-2">
                        <span className="text-[10px] font-mono text-red-500">SEV-1</span>
                        <span className="font-mono text-xs text-red-400 font-medium">₹{(data.current_signal.revenue_at_risk / 100000).toFixed(2)}L</span>
                      </div>
                      <h4 className="text-sm font-medium text-zinc-200 pl-2">{data.current_signal.title}</h4>
                    </div>
                    <div className="p-4 rounded-lg bg-[#09090B] border border-zinc-800 relative overflow-hidden">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-zinc-600"></div>
                      <div className="flex justify-between items-center mb-1 pl-2">
                        <span className="text-[10px] font-mono text-zinc-500">SEV-3</span>
                        <span className="font-mono text-xs text-zinc-400 font-medium">₹0.84L</span>
                      </div>
                      <h4 className="text-sm font-medium text-zinc-400 pl-2">Return User Abandonment</h4>
                    </div>
                  </div>
                </motion.div>

                {/* AUDIT LOG */}
                <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="bg-[#18181B] rounded-xl border border-zinc-800 overflow-hidden">
                  <div className="bg-[#09090B] border-b border-zinc-800 px-4 py-3">
                    <h3 className="font-semibold text-sm text-zinc-300">System Audit Trail</h3>
                  </div>
                  <div className="p-4 font-mono text-[11px] text-zinc-500 space-y-2 h-[220px] overflow-hidden bg-[#09090B]">
                    <div className="flex gap-3"><span className="text-zinc-600">14:02:11</span> <span className="text-zinc-400">[Sys] Ingested 12,284 events</span></div>
                    <div className="flex gap-3"><span className="text-zinc-600">14:02:15</span> <span className="text-amber-500">[Warn] Threshold breach detected</span></div>
                    <div className="flex gap-3"><span className="text-zinc-600">14:02:16</span> <span className="text-zinc-400">[Diag] Initiating cohort isolation...</span></div>
                    <div className="flex gap-3"><span className="text-zinc-600">14:02:18</span> <span className="text-red-400">[Err] Validated 'bank_timeout' on Mobile/UPI</span></div>
                    <div className="flex gap-3"><span className="text-zinc-600">14:02:22</span> <span className="text-blue-400">[Calc] Simulating intervention matrices...</span></div>
                    
                    <AnimatePresence>
                      {isDeploying && (
                        <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="flex gap-3 mt-2">
                          <span className="text-zinc-600">Now</span> 
                          <span className="text-zinc-100">[Exec] Pushing configuration to edge...</span>
                        </motion.div>
                      )}
                      {experimentSuccess && (
                        <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="flex gap-3 text-emerald-500">
                          <span className="text-emerald-700">Now</span> 
                          <span>[Ok] 200: Rule deployed successfully.</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>

              </div>
            </div>
          </div>
        </div>

        {/* SLIDE-OUT AGENT TRACE DRAWER */}
        <AnimatePresence>
          {isDrawerOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsDrawerOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              />
              
              <motion.div 
                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed right-0 top-0 bottom-0 w-[600px] bg-[#09090B] border-l border-zinc-800 z-50 flex flex-col shadow-2xl"
              >
                <div className="h-14 border-b border-zinc-800 flex items-center justify-between px-6 bg-[#18181B]">
                  <div className="flex items-center gap-2">
                    <TerminalSquare size={16} className="text-blue-500" />
                    <h2 className="font-semibold text-sm text-zinc-100">LangGraph Execution Trace</h2>
                  </div>
                  <button onClick={() => setIsDrawerOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                    ✕
                  </button>
                </div>
                
                <div className="flex-1 overflow-auto p-6 font-mono text-xs custom-scrollbar">
                  <div className="space-y-6">
                    <div>
                      <p className="text-zinc-500 mb-2"># NODE: anomaly_detector</p>
                      <div className="bg-[#18181B] border border-zinc-800 p-4 rounded text-zinc-300">
                        <span className="text-blue-400">SELECT</span> count(*), error_code <br/>
                        <span className="text-blue-400">FROM</span> transactions <br/>
                        <span className="text-blue-400">WHERE</span> created_at &gt;= NOW() - INTERVAL '24 HOURS' <br/>
                        <span className="text-blue-400">GROUP BY</span> error_code;<br/><br/>
                        <span className="text-emerald-500">{'>'} Result: Spike in 'bank_timeout' (Z-score: 4.2)</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-zinc-500 mb-2"># NODE: root_cause_analyzer</p>
                      <div className="bg-[#18181B] border border-zinc-800 p-4 rounded text-zinc-300">
                        Analyzing multidimensional cohorts...<br/>
                        - Platform: Mobile (High correlation)<br/>
                        - Method: UPI (High correlation)<br/>
                        - Gateway: Primary_Bank_A<br/><br/>
                        <span className="text-emerald-500">{'>'} Conclusion: Bank A API latency exceeding 5000ms timeout on mobile networks.</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-zinc-500 mb-2"># NODE: strategy_generator</p>
                      <div className="bg-[#18181B] border border-zinc-800 p-4 rounded text-zinc-300">
                        <span className="text-purple-400">Generating mitigation strategies...</span><br/>
                        1. Disable UPI (Revenue Impact: -45%)<br/>
                        2. Smart-Route to Bank B (Revenue Impact: +12% recovered)<br/>
                        3. Increase timeout (Success probability: Low)<br/><br/>
                        <span className="text-emerald-500">{'>'} Selected Option 2: Smart-Routing</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      </main>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3f3f46; }
      `}</style>
    </div>
  )
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-colors ${active ? 'bg-zinc-800/50 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'}`}>
      {icon}
      <span className="font-medium text-[13px]">{label}</span>
    </div>
  )
}

function KPICard({ title, value, change, warning = false }: any) {
  return (
    <div className="p-5 rounded-xl border border-zinc-800 bg-[#18181B] flex flex-col justify-between">
      <h3 className="text-[11px] font-bold tracking-widest uppercase text-zinc-500 mb-4">{title}</h3>
      <div className="flex items-baseline justify-between">
        <span className={`text-2xl font-bold font-mono tracking-tight tabular-nums ${warning ? 'text-red-500' : 'text-zinc-100'}`}>{value}</span>
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border font-mono ${warning ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-zinc-800 text-zinc-400 border-zinc-700'}`}>
          {change}
        </span>
      </div>
    </div>
  )
}