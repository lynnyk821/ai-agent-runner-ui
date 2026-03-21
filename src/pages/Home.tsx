import { motion } from 'framer-motion';
import { AgentCharacter } from '../components/agent/AgentCharacter.tsx';
import { TaskInput } from '../components/agent/TaskInput.tsx';

export function Home() {
  const handleSubmit = (types: string[], description: string) => {
    // TODO: POST /api/agents/run { types, description }
    console.log('Run agents:', { types, description });
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] overflow-hidden">
      {/* Background gradient */}
      <div
        className="absolute inset-0 pointer-events-none dark:opacity-50"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(204,120,50,0.04) 0%, rgba(104,151,187,0.02) 40%, transparent 70%)',
        }}
      />

      {/* Subtle dot grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.06]"
        style={{
          backgroundImage: 'radial-gradient(circle, #cc7832 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Agent */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <AgentCharacter />
      </motion.div>

      {/* Task input — always visible */}
      <motion.div
        className="mt-8 w-full max-w-2xl px-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <TaskInput onSubmit={handleSubmit} />
      </motion.div>
    </div>
  );
}
