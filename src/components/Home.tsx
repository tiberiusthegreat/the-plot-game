import { useStore } from '../store/useStore';
import { Calendar, Sun, ChevronRight, Move3D, Ear, BrainCircuit, HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export function Home() {
  const { person, startRoutine } = useStore();
  const today = new Date();
  const sessionPreview = [
    {
      title: 'Wake up the body',
      detail: 'Gentle movement with one clear action at a time.',
      icon: <Move3D size={20} />,
    },
    {
      title: 'Check what helps',
      detail: 'Glasses, hearing aids, water, and morning support.',
      icon: <Ear size={20} />,
    },
    {
      title: 'Play one easy match',
      detail: 'A simple shape game for attention and focus.',
      icon: <BrainCircuit size={20} />,
    },
  ];

  return (
    <div className="flex-1 flex flex-col p-6 md:p-10 max-w-5xl mx-auto w-full">
      <header className="flex flex-col md:flex-row justify-between md:items-center gap-8 mb-10">
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           className="flex flex-col"
        >
          <p className="label-micro mb-3">Morning Compass</p>
          <h1 className="text-4xl md:text-5xl tracking-tight serif">Good morning, {person.name}.</h1>
          <p className="text-lg md:text-xl opacity-60 mt-3 max-w-2xl leading-relaxed">
            Touch the big green button and we will do a few easy morning activities together.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col md:items-end"
        >
          <div className="text-5xl md:text-6xl font-bold tracking-tighter">{format(today, 'h:mm')}</div>
          <div className="text-lg uppercase tracking-widest opacity-40 font-bold">{format(today, 'a')}</div>
        </motion.div>
      </header>

      <main className="flex-1 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 md:p-10 flex flex-col justify-between gap-8 border-2 border-sage/10"
        >
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-sage/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.28em] text-sage">
              <HeartHandshake size={14} />
              Today's routine
            </div>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">One calm routine. One clear button.</h2>
            <p className="text-lg text-ink/65 leading-relaxed max-w-2xl">
              We will stretch, check the morning essentials, and play one simple matching game. Nothing tricky.
            </p>
          </div>

          <button
            onClick={startRoutine}
            className="btn-primary w-full py-7 md:py-8 text-2xl md:text-3xl font-bold shadow-xl flex items-center justify-center space-x-4"
          >
            <span>Start Morning Routine</span>
            <ChevronRight size={30} strokeWidth={3} />
          </button>

          <div className="grid gap-4 md:grid-cols-3">
            {sessionPreview.map((item) => (
              <div key={item.title} className="rounded-[24px] border border-black/5 bg-bg-warm p-5 text-left">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sage/10 text-sage">
                  {item.icon}
                </div>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/55">{item.detail}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="flex flex-col gap-6">
          <div className="card p-6 flex items-center space-x-4">
            <div className="bg-blue-50 p-4 rounded-2xl">
              <Sun className="text-blue-500" size={32} />
            </div>
            <div>
              <p className="label-micro">Weather</p>
              <p className="text-xl">Partly sunny, 68°F</p>
            </div>
          </div>

          <div className="card p-6 flex items-center space-x-4">
            <div className="bg-sage/10 p-4 rounded-2xl">
              <Calendar className="text-sage" size={32} />
            </div>
            <div>
              <p className="label-micro">Today</p>
              <p className="text-xl">{format(today, 'EEEE, MMMM d')}</p>
            </div>
          </div>

          <div className="card p-6 flex items-start space-x-4">
            <div className="status-dot mt-2" />
            <div>
              <p className="label-micro">Plan for today</p>
              <p className="font-medium text-lg">Visit from {person.orientationPeople[0].name} at 2 PM</p>
              <p className="text-sm text-ink/50 mt-2">This should show up later in the routine as a familiar anchor.</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-12 pt-6 border-t border-black/5 flex justify-between items-center opacity-40">
        <p className="text-sm font-medium">Today is {format(today, 'EEEE, MMMM d, yyyy')}</p>
      </footer>
    </div>
  );
}
