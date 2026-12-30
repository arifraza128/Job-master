import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Calendar, Target, CheckSquare, X } from 'lucide-react';

interface ProblemStatementCardProps {
  problemStatement: {
    _id: string;
    title: string;
    description: string;
    objectives: string;
    requirements: string;
    deadline?: string;
    status: string;
    createdAt: string;
  };
  viewMode: 'grid' | 'list';
  onViewDetails?: () => void;
}

const ProblemStatementCard: React.FC<ProblemStatementCardProps> = ({
  problemStatement,
  onViewDetails,
}) => {
  const [open, setOpen] = useState(false);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const isDeadlinePassed =
    problemStatement.deadline && new Date(problemStatement.deadline) < new Date();

  const statusPill =
    problemStatement.status === 'active'
      ? 'bg-[#83C29D]/20 text-[#68B266]'
      : problemStatement.status === 'completed'
      ? 'bg-[#5030E5]/10 text-[#5030E5]'
      : 'bg-[#DFA874]/20 text-[#D58D49]';

  const accentColor =
    problemStatement.status === 'active'
      ? '#5030E5'
      : problemStatement.status === 'completed'
      ? '#8BC48A'
      : '#FFA500';

  const handleOpen = () => {
    setOpen(true);
    onViewDetails?.();
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={handleOpen}
        className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#E5E7EB]/90 dark:border-gray-800 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full cursor-pointer"
      >
        <div className="h-[3px] w-full rounded-full mb-4" style={{ backgroundColor: accentColor }} />

        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold capitalize ${statusPill}`}>
            {problemStatement.status}
          </span>
          <FileText className="w-4 h-4 text-[#5030E5]" />
        </div>

        <h3 className="text-[17px] font-semibold text-[#0D062D] dark:text-white leading-snug mb-2">
          {problemStatement.title}
        </h3>

        <p className="text-[12px] text-[#787486] dark:text-gray-400 leading-relaxed line-clamp-3 mb-4">
          {problemStatement.description}
        </p>

        <div className="mt-auto pt-3 border-t border-[#F0F0F0] dark:border-gray-800 flex items-center justify-between gap-2 text-[11.5px] text-[#787486]">
          {problemStatement.deadline ? (
            <span className={`inline-flex items-center gap-1 ${isDeadlinePassed ? 'text-[#D8727D]' : ''}`}>
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(problemStatement.deadline)}
            </span>
          ) : (
            <span>Open Track</span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            className="px-3 py-1.5 rounded-lg bg-[#5030E5] hover:bg-[#4024C7] text-white text-[11.5px] font-semibold transition"
          >
            View Details
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full border border-[#EAECF0] dark:border-gray-800 p-6 shadow-xl max-h-[85vh] overflow-y-auto space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={`inline-block px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold capitalize mb-2 ${statusPill}`}>
                    {problemStatement.status}
                  </span>
                  <h2 className="text-xl font-bold text-[#0D062D] dark:text-white">
                    {problemStatement.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-[#787486] hover:bg-[#F5F5F5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-[13.5px] text-[#4B5563] dark:text-gray-300 leading-relaxed">
                <p>{problemStatement.description}</p>
                <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-gray-800 space-y-1">
                  <p className="text-xs font-semibold uppercase text-[#5030E5] flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" /> Objectives
                  </p>
                  <p>{problemStatement.objectives}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-gray-800 space-y-1">
                  <p className="text-xs font-semibold uppercase text-[#68B266] flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5" /> Requirements
                  </p>
                  <p>{problemStatement.requirements}</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProblemStatementCard;
