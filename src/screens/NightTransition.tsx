import { useEffect } from 'react';
import { motion } from 'motion/react';

interface Props {
  onDone: () => void;
}

export function NightTransition({ onDone }: Props) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.section className="screen-shell center story-shell" initial={{ opacity: 0.8 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="night-overlay">
        <p className="season-pill season-pill--night">Night drifts across the plot</p>
        <h2 className="screen-title">The garden shifts in the dark</h2>
        <p className="helper-text">When the light returns, something will be different. Stay curious.</p>
      </div>
    </motion.section>
  );
}
