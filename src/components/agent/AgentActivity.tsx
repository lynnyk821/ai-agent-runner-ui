import { motion, AnimatePresence } from 'framer-motion';

export type AgentState = 'idle' | 'working' | 'done';

const workingSnippets = [
  'git diff --stat',
  'SELECT count(*) FROM...',
  'QA_STATUS: checking...',
  'analyzing commit a3f7b2...',
  'mcp__postgres__query',
  'enriching prompt...',
  'Running pipeline steps...',
  'Tool: mcp__playwright',
  'classifying memory...',
  'fetching workflow states...',
];

// Idle — no background animation, agent rests quietly
function IdleAnimation() {
  return null;
}

// Working — streaming code lines
function WorkingAnimation() {
  return (
    <>
      {/* Pulse waves */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={`pulse-${i}`}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border pointer-events-none"
          style={{
            width: 280,
            height: 280,
            borderColor: 'rgba(139,92,246,0.15)',
          }}
          animate={{
            scale: [1, 2.2],
            opacity: [0.25, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeOut',
            delay: i * 0.8,
          }}
        />
      ))}

      {/* Streaming snippets — appear and fly upward */}
      {workingSnippets.slice(0, 6).map((text, i) => {
        const angle = (i / 6) * Math.PI * 2;
        const radius = 200;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        return (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1/2 pointer-events-none font-mono text-xs whitespace-nowrap"
            style={{
              color: 'rgba(109,72,206,0.5)',
            }}
            animate={{
              x: [0, x],
              y: [0, y],
              opacity: [0, 0.5, 0],
              scale: [0.8, 1, 0.9],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeOut',
              delay: i * 0.5,
            }}
          >
            {text}
          </motion.div>
        );
      })}
    </>
  );
}

// Done — checkmark + message
function DoneAnimation() {
  return (
    <motion.div
      className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex items-center gap-2"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
        <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span className="text-sm font-medium text-emerald-600">Task complete!</span>
    </motion.div>
  );
}

export function AgentActivity({ state }: { state: AgentState }) {
  return (
    <AnimatePresence mode="wait">
      {state === 'idle' && (
        <motion.div key="idle" exit={{ opacity: 0 }}>
          <IdleAnimation />
        </motion.div>
      )}
      {state === 'working' && (
        <motion.div key="working" exit={{ opacity: 0 }}>
          <WorkingAnimation />
        </motion.div>
      )}
      {state === 'done' && (
        <motion.div key="done" exit={{ opacity: 0 }}>
          <DoneAnimation />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
