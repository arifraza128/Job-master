import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Calendar, Users, Award, ExternalLink, Flag } from 'lucide-react';
import toast from 'react-hot-toast';

export interface Competition {
  id: string;
  title: string;
  type: 'hackathon' | 'ideathon' | 'competition';
  organizingBy: string;
  deadline: string;
  maxParticipants: string;
  prizePool: string;
  description: string;
  registrationLink: string;
  postedBy?: string;
  postedAt?: Date;
}

interface CompetitionCardProps {
  competition: Competition;
  index?: number;
}

const CompetitionCard: React.FC<CompetitionCardProps> = ({ competition, index = 0 }) => {
  if (!competition) return null;

  const diffDays = competition.deadline
    ? Math.ceil((new Date(competition.deadline).getTime() - Date.now()) / (1000 * 3600 * 24))
    : 99;
  const expired = diffDays < 0;

  const accentColor =
    competition.type === 'hackathon'
      ? '#5030E5'
      : competition.type === 'ideathon'
      ? '#FFA500'
      : '#8BC48A';

  const typePill =
    competition.type === 'hackathon'
      ? 'bg-[#D8727D]/15 text-[#D8727D]'
      : competition.type === 'ideathon'
      ? 'bg-[#DFA874]/20 text-[#D58D49]'
      : 'bg-[#83C29D]/20 text-[#68B266]';

  const handleRegister = () => {
    if (expired) {
      toast.error('Registration deadline has passed.');
      return;
    }
    if (competition.registrationLink) {
      const url = /^https?:\/\//i.test(competition.registrationLink)
        ? competition.registrationLink
        : `https://${competition.registrationLink}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      toast.error('Registration link unavailable');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.25) }}
      className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#E5E7EB]/90 dark:border-gray-800 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full"
    >
      {/* Project M. Colored Top Accent Line */}
      <div className="h-[3px] w-full rounded-full mb-4" style={{ backgroundColor: accentColor }} />

      {/* Top Tag Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5">
          <span className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold capitalize ${typePill}`}>
            {competition.type}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold ${
              expired
                ? 'bg-[#D8727D]/15 text-[#D8727D]'
                : 'bg-[#83C29D]/20 text-[#68B266]'
            }`}
          >
            {expired ? 'Closed' : diffDays <= 5 ? `${diffDays}d left` : 'Open'}
          </span>
        </div>
        <Trophy className="w-4 h-4 text-[#D58D49]" />
      </div>

      {/* Title & Organizer */}
      <h3 className="text-[17px] font-semibold text-[#0D062D] dark:text-white leading-snug mb-1">
        {competition.title}
      </h3>
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#787486] mb-2.5">
        <Flag className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{competition.organizingBy}</span>
      </div>

      {/* Description */}
      <p className="text-[12px] text-[#787486] dark:text-gray-400 leading-relaxed line-clamp-3 mb-4">
        {competition.description}
      </p>

      {/* Meta & Action */}
      <div className="mt-auto pt-3 border-t border-[#F0F0F0] dark:border-gray-800 space-y-2.5">
        {competition.prizePool && (
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#0D062D] dark:text-gray-200">
            <Award className="w-3.5 h-3.5 text-[#D58D49] shrink-0" />
            <span className="truncate">{competition.prizePool}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-[11.5px] text-[#787486]">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {competition.maxParticipants || 'Open'}
          </span>
          {competition.deadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(competition.deadline).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleRegister}
          disabled={expired}
          className={`w-full py-2 px-3 rounded-lg text-[12px] font-semibold transition inline-flex items-center justify-center gap-1.5 ${
            expired
              ? 'bg-[#F5F5F5] text-[#9CA3AF] cursor-not-allowed'
              : 'bg-[#5030E5] hover:bg-[#4024C7] text-white'
          }`}
        >
          <span>{expired ? 'Registration Closed' : 'Register Now'}</span>
          {!expired && <ExternalLink className="w-3.5 h-3.5" />}
        </button>
      </div>
    </motion.div>
  );
};

export default CompetitionCard;
