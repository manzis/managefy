'use client';

import { useState, useEffect } from 'react';
import useSWR, { mutate } from 'swr';
import { useSession } from 'next-auth/react';
import { Loader2, Plus, ArrowUpRight, ArrowDownRight, Trash2 } from 'lucide-react';
import Avatar from '../../../../../../components/ui/Avatar';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function BudgetPage({ projectDetails }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const budgetApiUrl = `/api/projects/${projectDetails?.id}/budget`;
  const { data: budgetData, isLoading } = useSWR(
    projectDetails?.id && isAdmin ? budgetApiUrl : null, 
    fetcher
  );

  const tasks = projectDetails?.tasks || [];

  // Project settings state
  const [usageType, setUsageType] = useState('precise');
  const [budgetNotes, setBudgetNotes] = useState('');
  const [usageThreshold, setUsageThreshold] = useState(70);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPhone, setNotifyPhone] = useState(false);
  const [allowChanges, setAllowChanges] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState({
    exceedsThreshold: true,
    budgetUpdated: false,
  });

  // Effect to sync settings from API
  useEffect(() => {
    if (budgetData) {
      setUsageThreshold(budgetData.budget_threshold ?? 70);
      setBudgetNotes(budgetData.budget_notes || '');
      setEmailAlerts({
        exceedsThreshold: budgetData.alert_on_exceed ?? true,
        budgetUpdated: budgetData.alert_on_update ?? false,
      });
    }
  }, [budgetData]);

  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Task allocation state
  const [selectedTaskForBudget, setSelectedTaskForBudget] = useState(null);
  const [selectedTaskForExpense, setSelectedTaskForExpense] = useState(null);
  const [modalAmount, setModalAmount] = useState('');
  const [modalReason, setModalReason] = useState('');
  const [isSavingTaskBudget, setIsSavingTaskBudget] = useState(false);
  const [isSavingTaskExpense, setIsSavingTaskExpense] = useState(false);
  const [activeLedgerTask, setActiveLedgerTask] = useState(null);

  // Fetch ledgers and expenses for a specific task if user wants to see history
  const ledgerApiUrl = activeLedgerTask ? `/api/tasks/${activeLedgerTask}/budget` : null;
  const expenseApiUrl = activeLedgerTask ? `/api/tasks/${activeLedgerTask}/expenses` : null;
  const { data: ledgerData, isLoading: isLoadingLedger } = useSWR(ledgerApiUrl, fetcher);
  const { data: expenseData, isLoading: isLoadingExpense } = useSWR(expenseApiUrl, fetcher);

  // For computing task specific spent amounts efficiently
  // We can fetch all project expenses at once, but for now we'll do it elegantly inside the map
  // Wait, the project budget API returns the total. To get task specific spent, we need it in projectDetails or we can just fetch it. 
  // Let's rely on a general SWR fetch for project expenses to calculate spent per task, or we can just pass it via projectDetails?
  // Let's fetch all project expenses to distribute them.
  const allExpensesApiUrl = `/api/projects/${projectDetails?.id}/expenses`; // Wait, we didn't create this. We will just use the sum from project budgets? No, let's create a quick way or just fetch all task expenses.
  // Actually, we can just use the project budget API if we modify it to return expenses per task, or we can modify projectDetails API.
  // Let's modify the way tasks are rendered. We will calculate the sum below.


  if (!isAdmin) {
    return (
      <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto pb-10">
        <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100 items-center justify-center min-h-[300px]">
          <span className="text-gray-400 font-medium">You do not have permission to view budget information.</span>
        </div>
      </div>
    );
  }

  const handleSaveTaskBudget = async () => {
    if (!selectedTaskForBudget) return;
    setIsSavingTaskBudget(true);
    try {
      const res = await fetch(`/api/tasks/${selectedTaskForBudget.id}/budget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(modalAmount) || 0,
          reason: modalReason || 'No reason provided'
        })
      });
      if (res.ok) {
        mutate(budgetApiUrl); // refresh total project budget
        if (activeLedgerTask === selectedTaskForBudget.id) {
          mutate(ledgerApiUrl);
        }
        setModalAmount('');
        setModalReason('');
        setSelectedTaskForBudget(null);
      } else {
        console.error('Failed to save task budget');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingTaskBudget(false);
    }
  };

  const handleSaveTaskExpense = async () => {
    if (!selectedTaskForExpense) return;
    setIsSavingTaskExpense(true);
    try {
      const res = await fetch(`/api/tasks/${selectedTaskForExpense.id}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(modalAmount) || 0,
          reason: modalReason || 'No reason provided'
        })
      });
      if (res.ok) {
        mutate(budgetApiUrl); // refresh total project budget
        if (activeLedgerTask === selectedTaskForExpense.id) {
          mutate(expenseApiUrl);
        }
        setModalAmount('');
        setModalReason('');
        setSelectedTaskForExpense(null);
      } else {
        console.error('Failed to log expense');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingTaskExpense(false);
    }
  };

  const handleDeleteLog = async (item) => {
    if (!confirm('Are you sure you want to delete this log? This action cannot be undone.')) return;
    
    try {
      const endpoint = item.isExpense 
        ? `/api/tasks/${activeLedgerTask}/expenses`
        : `/api/tasks/${activeLedgerTask}/budget`;

      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logId: item.id })
      });

      if (res.ok) {
        mutate(budgetApiUrl); // Refresh total project budget
        if (item.isExpense) {
          mutate(expenseApiUrl);
        } else {
          mutate(ledgerApiUrl);
        }
      } else {
        console.error('Failed to delete log');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const res = await fetch(`/api/projects/${projectDetails.id}/budget-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget_threshold: usageThreshold,
          alert_on_exceed: emailAlerts.exceedsThreshold,
          alert_on_update: emailAlerts.budgetUpdated,
        })
      });
      if (res.ok) {
        mutate(budgetApiUrl); // refresh
      } else {
        console.error('Failed to save settings');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Calculations for Progress Bar
  const totalAmount = budgetData?.amount || 0;
  const totalSpent = budgetData?.spent || 0;
  const totalRemaining = totalAmount - totalSpent;
  const usagePercentage = totalAmount > 0 ? (totalSpent / totalAmount) * 100 : 0;
  const isOverThreshold = usagePercentage > (budgetData?.budget_threshold || 70);

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto pb-10 relative animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Top Warning Banner if Over Threshold */}
      {isOverThreshold && (
        <div className="bg-red-50 border border-red-100 rounded-[24px] p-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <span className="text-red-600 font-bold text-lg">!</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-red-900">Budget Warning</h4>
            <p className="text-xs font-medium text-red-700">Project spending has exceeded the {budgetData?.budget_threshold || 70}% usage threshold.</p>
          </div>
        </div>
      )}

      {/* Top Budget Summary Card with Progress Bar */}
      <div className={`rounded-[24px] p-6 lg:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 ${isOverThreshold ? 'bg-red-50 border border-red-100' : 'bg-white border border-gray-100'}`}>
        <div className="flex flex-col gap-1 w-full md:w-auto">
          <span className={`text-[13px] font-bold tracking-wide uppercase ${isOverThreshold ? 'text-red-500' : 'text-gray-400'}`}>Grand Total Project Budget</span>
          <div className="flex items-baseline gap-3">
            <h2 className={`text-5xl font-black tracking-tight ${isOverThreshold ? 'text-red-900' : 'text-gray-900'}`}>
              ${totalAmount.toLocaleString()}
            </h2>
          </div>
        </div>

        {/* Progress Tracker inside Header */}
        <div className="w-full md:w-[400px] flex flex-col gap-3">
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <span className={`text-[12px] font-bold ${isOverThreshold ? 'text-red-500' : 'text-gray-400'}`}>Used</span>
              <span className={`text-lg font-black ${isOverThreshold ? 'text-red-900' : 'text-gray-900'}`}>${totalSpent.toLocaleString()}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className={`text-[12px] font-bold ${isOverThreshold ? 'text-red-500' : 'text-gray-400'}`}>Remaining</span>
              <span className={`text-lg font-black ${isOverThreshold ? 'text-red-900' : 'text-gray-900'}`}>${totalRemaining.toLocaleString()}</span>
            </div>
          </div>
          
          <div className={`w-full h-3 rounded-full overflow-hidden ${isOverThreshold ? 'bg-red-200' : 'bg-gray-100'}`}>
            <div 
              className={`h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden ${isOverThreshold ? 'bg-red-600' : 'bg-black'}`}
              style={{ width: `${Math.min(Math.max(usagePercentage, 0), 100)}%` }}
            >
              {/* Shimmer effect */}
              <div className="absolute top-0 inset-x-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
            </div>
          </div>
        </div>
      </div>

      {/* Task List (New Requirement) */}
      <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
        <h3 className="text-[14px] font-bold text-gray-900 mb-6">Task Allocations</h3>
        
        <div className="flex flex-col gap-4">
          {tasks.length === 0 && (
            <span className="text-[13px] text-gray-400 text-center py-8">No tasks found. Create a task first.</span>
          )}
          
          {tasks.map(task => {
            const assignee = task.task_assignees?.[0];
            const managerName = assignee?.users?.name || 'Unassigned';
            const avatar = assignee?.users?.avatar || '/avatar/default-avatar.png';
            
            // Calculate task budget from current context
            const taskBudgetSum = task.task_budgets?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
            // Note: task.task_expenses will be populated in projectDetails if we updated the backend, but since we didn't, we can fetch it separately or just show total project spent at top. Let's just show Allocated here for now, or if task_expenses exists, show it.
            const taskExpenseSum = task.task_expenses?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

            return (
              <div key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border border-gray-200 bg-white hover:border-gray-300 transition-colors gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white border border-gray-200 overflow-hidden flex-shrink-0">
                     <Avatar src={avatar} name={managerName} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-bold text-gray-900 line-clamp-1">{task.name}</span>
                    <span className="text-[12px] font-medium text-gray-500">Managed by {managerName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex flex-col items-end hidden sm:flex">
                    <span className="text-[12px] font-medium text-gray-400">Allocated</span>
                    <span className="text-[15px] font-bold text-gray-900">${taskBudgetSum.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveLedgerTask(activeLedgerTask === task.id ? null : task.id)}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[12px] font-semibold text-gray-600 transition-colors"
                    >
                      History
                    </button>
                    <button
                      onClick={() => setSelectedTaskForExpense(task)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-[12px] font-semibold transition-colors flex items-center gap-1 border border-red-100"
                    >
                      <Plus className="w-3.5 h-3.5" /> Expense
                    </button>
                    <button
                      onClick={() => setSelectedTaskForBudget(task)}
                      className="px-3 py-1.5 rounded-lg bg-black hover:bg-gray-900 text-white text-[12px] font-semibold transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Budget
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ledger History View */}
      {activeLedgerTask && (() => {
        const budgets = ledgerData?.ledgers?.map(l => ({...l, isExpense: false})) || [];
        const expenses = expenseData?.expenses?.map(e => ({...e, isExpense: true})) || [];
        const combinedHistory = [...budgets, ...expenses].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        return (
          <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold text-gray-900">Budget & Expense History</h3>
              <button onClick={() => setActiveLedgerTask(null)} className="text-[12px] font-semibold text-gray-400 hover:text-gray-600">Close</button>
            </div>
            
            {isLoadingLedger || isLoadingExpense ? (
              <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
            ) : combinedHistory.length > 0 ? (
              <div className="flex flex-col gap-4">
                {combinedHistory.map(item => (
                  <div key={`${item.isExpense ? 'exp' : 'bud'}-${item.id}`} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${item.isExpense ? 'bg-red-50 text-red-600' : (item.amount >= 0 ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600')}`}>
                      {item.isExpense ? <ArrowDownRight className="w-4 h-4" /> : (item.amount >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />)}
                    </div>
                    <div className="flex flex-col flex-1">
                      <div className="flex justify-between items-start">
                        <span className="text-[13px] font-bold text-gray-900">
                          {item.isExpense ? '[Expense] ' : '[Allocation] '}
                          {item.reason}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className={`text-[13px] font-bold ${item.isExpense ? 'text-red-600' : (item.amount >= 0 ? 'text-green-600' : 'text-orange-600')}`}>
                            {item.isExpense ? '-' : (item.amount > 0 ? '+' : '')}{item.amount}
                          </span>
                          <button 
                            onClick={() => handleDeleteLog(item)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Log"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <span className="text-[11px] text-gray-400 mt-1">
                        By {item.users?.name || 'Unknown'} on {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-[13px] text-gray-400 text-center py-4">No history for this task.</span>
            )}
          </div>
        );
      })()}

      {/* Settings Form Container (Previous UI Elements) */}
      <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
        
        <h3 className="text-[14px] font-bold text-gray-900 mb-4">Usage Character</h3>

        {/* Usage Character Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          
          <label className={`relative flex flex-col p-5 rounded-[16px] border cursor-pointer transition-all ${usageType === 'precise' ? 'border-gray-900 border-2 bg-gray-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
            <input type="radio" name="usageType" value="precise" checked={usageType === 'precise'} onChange={() => setUsageType('precise')} className="sr-only" />
            <div className="flex justify-between items-start mb-2">
              <span className="text-[14px] font-bold text-gray-900">Precise Usage</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${usageType === 'precise' ? 'border-gray-900' : 'border-gray-300'}`}>
                {usageType === 'precise' && <div className="w-2.5 h-2.5 bg-gray-900 rounded-full"></div>}
              </div>
            </div>
            <p className="text-[13px] text-gray-400 font-medium leading-relaxed max-w-[90%]">
              Less than $5,000 per transaction.
            </p>
          </label>

          <label className={`relative flex flex-col p-5 rounded-[16px] border cursor-pointer transition-all ${usageType === 'normal' ? 'border-gray-900 border-2 bg-gray-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
            <input type="radio" name="usageType" value="normal" checked={usageType === 'normal'} onChange={() => setUsageType('normal')} className="sr-only" />
            <div className="flex justify-between items-start mb-2">
              <span className="text-[14px] font-bold text-gray-900">Normal Usage</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${usageType === 'normal' ? 'border-gray-900' : 'border-gray-300'}`}>
                {usageType === 'normal' && <div className="w-2.5 h-2.5 bg-gray-900 rounded-full"></div>}
              </div>
            </div>
            <p className="text-[13px] text-gray-400 font-medium leading-relaxed max-w-[90%]">
              More than $5,000 per transaction.
            </p>
          </label>

          <label className={`relative flex flex-col p-5 rounded-[16px] border cursor-pointer transition-all ${usageType === 'extreme' ? 'border-gray-900 border-2 bg-gray-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
            <input type="radio" name="usageType" value="extreme" checked={usageType === 'extreme'} onChange={() => setUsageType('extreme')} className="sr-only" />
            <div className="flex justify-between items-start mb-2">
              <span className="text-[14px] font-bold text-gray-900">Extreme Usage</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${usageType === 'extreme' ? 'border-gray-900' : 'border-gray-300'}`}>
                {usageType === 'extreme' && <div className="w-2.5 h-2.5 bg-gray-900 rounded-full"></div>}
              </div>
            </div>
            <p className="text-[13px] text-gray-400 font-medium leading-relaxed max-w-[90%]">
              More than $50,000 per transaction.
            </p>
          </label>
        </div>

        {/* Input Blocks */}
        <div className="flex flex-col gap-4">
          
          <div className="flex flex-col p-5 rounded-[16px] border border-gray-200 bg-white focus-within:border-gray-400 transition-colors">
            <label className="text-[11px] font-medium text-gray-400 mb-1">Budget Notes</label>
            <textarea 
              value={budgetNotes}
              onChange={(e) => setBudgetNotes(e.target.value)}
              className="text-[13px] text-gray-900 font-medium leading-relaxed outline-none resize-none bg-transparent w-full"
              rows={3}
            />
          </div>

          <div className="flex flex-col p-5 rounded-[16px] border border-gray-200 bg-white">
            <label className="text-[11px] font-medium text-gray-400 mb-3">Overuse Notifications</label>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${notifyEmail ? 'bg-black border-black' : 'border-gray-300 group-hover:border-gray-400 bg-white'}`}>
                  {notifyEmail && <svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1.5 4.5 4 6.5 8.5 1.5"></polyline></svg>}
                </div>
                <span className="text-[13px] font-bold text-gray-900">Email</span>
                <input type="checkbox" checked={notifyEmail} onChange={() => setNotifyEmail(!notifyEmail)} className="sr-only" />
              </label>

              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${notifyPhone ? 'bg-black border-black' : 'border-gray-300 group-hover:border-gray-400 bg-white'}`}>
                  {notifyPhone && <svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1.5 4.5 4 6.5 8.5 1.5"></polyline></svg>}
                </div>
                <span className="text-[13px] font-bold text-gray-900">Phone</span>
                <input type="checkbox" checked={notifyPhone} onChange={() => setNotifyPhone(!notifyPhone)} className="sr-only" />
              </label>
            </div>
          </div>

          <div className="flex flex-col p-5 rounded-[16px] border border-gray-200 bg-white">
            <label className="text-[11px] font-medium text-gray-400 mb-3">Allow Changes</label>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setAllowChanges(!allowChanges)}
                className={`w-10 h-6 rounded-full transition-colors relative flex items-center px-1 ${allowChanges ? 'bg-black' : 'bg-gray-200'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${allowChanges ? 'translate-x-4' : 'translate-x-0'}`}></div>
              </button>
              <span className="text-[13px] font-medium text-gray-400">Allowed</span>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 mt-8">
          <button className="px-6 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-[13px] font-bold transition-colors">
            Cancel
          </button>
          <button 
            onClick={handleSaveSettings}
            disabled={isSavingSettings || isLoading}
            className="px-6 py-2.5 rounded-full bg-black hover:bg-gray-900 disabled:opacity-50 text-white text-[13px] font-bold transition-colors flex items-center gap-2"
          >
            {isSavingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSavingSettings ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

      </div>

      {/* Adjust Budget / Log Expense Modal for Tasks */}
      {(selectedTaskForBudget || selectedTaskForExpense) && (() => {
        const task = selectedTaskForBudget || selectedTaskForExpense;
        const isExpense = !!selectedTaskForExpense;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl p-6 lg:p-8 w-full max-w-md shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
              <h3 className="text-[17px] font-bold text-gray-900 mb-1">
                {isExpense ? 'Log Task Expense' : 'Adjust Task Budget'}
              </h3>
              <span className="text-[13px] font-medium text-gray-500 mb-6">For task: {task.name}</span>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col p-4 rounded-2xl border border-gray-200 bg-white focus-within:border-gray-900 transition-colors">
                  <label className="text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wider">
                    {isExpense ? 'Amount Spent' : 'Amount (Use - to reduce)'}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[16px] font-bold text-gray-900">$</span>
                    <input 
                      type="number"
                      value={modalAmount}
                      onChange={(e) => setModalAmount(e.target.value)}
                      placeholder={isExpense ? "e.g. 200" : "e.g. 5000 or -2000"}
                      className="text-[16px] font-bold text-gray-900 outline-none bg-transparent w-full"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="flex flex-col p-4 rounded-2xl border border-gray-200 bg-white focus-within:border-gray-900 transition-colors">
                  <label className="text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wider">Reason / Notes</label>
                  <textarea 
                    value={modalReason}
                    onChange={(e) => setModalReason(e.target.value)}
                    placeholder={isExpense ? "e.g. Purchased UI kit" : "e.g. Declared 5000 for Design task"}
                    className="text-[13px] font-medium text-gray-900 outline-none resize-none bg-transparent w-full"
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-8">
                <button 
                  onClick={() => {
                    setSelectedTaskForBudget(null);
                    setSelectedTaskForExpense(null);
                  }}
                  className="px-5 py-2.5 rounded-full hover:bg-gray-100 text-gray-700 text-[13px] font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={isExpense ? handleSaveTaskExpense : handleSaveTaskBudget}
                  disabled={(isExpense ? isSavingTaskExpense : isSavingTaskBudget) || !modalAmount}
                  className={`px-5 py-2.5 rounded-full disabled:opacity-50 text-white text-[13px] font-bold transition-colors flex items-center gap-2 shadow-md shadow-black/10 ${isExpense ? 'bg-red-600 hover:bg-red-700' : 'bg-black hover:bg-gray-900'}`}
                >
                  {(isExpense ? isSavingTaskExpense : isSavingTaskBudget) && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isExpense ? (isSavingTaskExpense ? 'Saving...' : 'Log Expense') : (isSavingTaskBudget ? 'Saving...' : 'Save Adjustment')}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
