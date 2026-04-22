import { useStore } from '../store/useStore';
import { motion } from 'motion/react';
import { 
  Settings, 
  History, 
  LineChart, 
  MessageSquarePlus, 
  Plus, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import { useState } from 'react';
import { EvidenceLabel } from '../types';

export function CaregiverDashboard() {
  const { sessionResults, routine, updateRoutine, addCaregiverNote } = useStore();
  const [activeTab, setActiveTab] = useState<'history' | 'setup'>('history');
  const [newNote, setNewNote] = useState('');

  const handleAddNote = () => {
    if (newNote.trim()) {
      addCaregiverNote(newNote);
      setNewNote('');
    }
  };

  return (
    <div className="flex-1 max-w-6xl mx-auto w-full p-6 md:p-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="serif text-4xl mb-2">Caregiver Dashboard</h1>
          <p className="text-ink/60 font-medium">Monitoring support for Bernice</p>
        </div>

        <div className="flex bg-cream p-1 rounded-xl border border-black/5">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'history' ? "bg-white shadow-sm text-sage" : "text-ink/40 hover:text-ink"
            }`}
          >
            <History size={16} />
            History
          </button>
          <button
            onClick={() => setActiveTab('setup')}
            className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'setup' ? "bg-white shadow-sm text-sage" : "text-ink/40 hover:text-ink"
            }`}
          >
            <Settings size={16} />
            Setup
          </button>
        </div>
      </header>

      {activeTab === 'history' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Timeline */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="label-micro mb-4">Recent Sessions</h2>
            {sessionResults.length === 0 ? (
              <div className="bg-white/40 border border-dashed border-black/10 rounded-[32px] p-12 text-center">
                <p className="text-ink/40 font-medium">No sessions recorded yet.</p>
              </div>
            ) : (
              sessionResults.map((result, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card p-8"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-2xl font-sans font-light tracking-tight text-sage block mb-1">{result.date}</span>
                      <span className="label-micro block">
                        {result.startTime} — {result.endTime}
                      </span>
                    </div>
                    <div className="px-4 py-2 bg-sage/10 text-sage rounded-full text-sm font-bold capitalize">
                      Mood: {result.mood || 'Not recorded'}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {result.completedSteps.map(stepId => {
                      const step = routine.find(s => s.id === stepId);
                      return (
                        <span key={stepId} className="px-3 py-1 bg-cream rounded-lg text-xs font-bold text-sage">
                          {step?.title || stepId}
                        </span>
                      );
                    })}
                  </div>

                  {result.notes && (
                    <div className="bg-bg-warm p-4 rounded-2xl italic text-ink/80 border-l-4 border-sage">
                      "{result.notes}"
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>

          {/* Quick Actions & Notes */}
          <div className="space-y-8">
            <div className="bg-white rounded-[32px] p-8 card">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <MessageSquarePlus className="text-sage" size={20} />
                Daily Observations
              </h3>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Notice any changes today?"
                className="w-full h-32 p-4 bg-bg-warm rounded-2xl border-none focus:ring-2 focus:ring-sage resize-none mb-4 text-sm"
              />
              <button 
                onClick={handleAddNote}
                className="w-full py-3 bg-sage text-white rounded-xl font-bold flex items-center justify-center gap-2"
              >
                Save Observation
              </button>
            </div>

            <div className="bg-sage rounded-[32px] p-8 shadow-lg shadow-sage/20 text-white">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <LineChart size={20} />
                Weekly Summary
              </h3>
              <p className="text-white/80 text-sm leading-relaxed mb-6">
                Routine completion is up 12% this week. Mornings are more stable when the movement module is started before 9 AM.
              </p>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white w-[88%]" />
              </div>
              <div className="mt-2 text-[10px] font-bold uppercase tracking-widest text-white/60">
                88% Completion Rate
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-4xl space-y-8">
          <div className="bg-white rounded-[32px] p-8 card">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-sans font-light tracking-tight">Morning Routine Flow</h2>
              <button className="flex items-center gap-2 text-sage font-bold hover:underline">
                <Plus size={20} />
                Add Module
              </button>
            </div>

            <div className="space-y-4">
              {routine.map((step, idx) => (
                <div key={step.id} className="group flex items-center gap-6 p-4 rounded-2xl hover:bg-bg-warm transition-colors border border-transparent hover:border-black/5">
                   <div className="w-10 h-10 bg-cream rounded-xl flex items-center justify-center font-bold text-sage">
                     {idx + 1}
                   </div>
                   <div className="flex-1">
                     <h4 className="font-bold">{step.title}</h4>
                     <p className="text-xs text-ink/40 font-medium">{step.description}</p>
                   </div>
                   <div className="flex items-center gap-4">
                     <EvidenceBadge type={step.evidence} />
                     <button className="p-2 text-ink/20 hover:text-accent group-hover:opacity-100 transition-opacity">
                       <Trash2 size={18} />
                     </button>
                   </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-accent/10 border-2 border-accent/20 rounded-[32px] p-8 flex gap-6 items-start">
             <AlertCircle className="text-accent shrink-0" size={32} />
             <div>
               <h4 className="font-serif text-xl mb-2 text-accent">Safety Reminder</h4>
               <p className="text-ink/60 text-sm leading-relaxed">
                 Modules marked as <strong>Mixed</strong> or <strong>Speculative</strong> are based on emerging research. Always consult with a healthcare professional before making significant changes to medication or specialized exercise protocols.
               </p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EvidenceBadge({ type }: { type: EvidenceLabel }) {
  const colors = {
    strong: 'bg-green-100 text-green-700',
    promising: 'bg-blue-100 text-blue-700',
    mixed: 'bg-orange-100 text-orange-700',
    supportive_only: 'bg-stone-100 text-stone-700',
    speculative: 'bg-purple-100 text-purple-700'
  };

  return (
    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${colors[type]}`}>
      {type.replace('_', ' ')}
    </span>
  );
}
