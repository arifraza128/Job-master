/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Calendar, Users, Award, ExternalLink,Flag, CheckCircle, AlertTriangle, Clock, XCircle } from 'lucide-react';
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
  // Debug log to see the actual competition data
  console.log('🔍 CompetitionCard received:', competition);
  
  // Safety check - if competition is undefined or null, don't render
  if (!competition) {
    console.error('❌ CompetitionCard: competition is undefined or null');
    return null;
  }
  
  // Calculate deadline status
  const getDeadlineStatus = () => {
    if (!competition.deadline) return { 
      status: 'No Deadline', 
      color: 'gray', 
      bgColor: '', 
      textColor: 'text-black',
      icon: Clock
    };
    
    const deadline = new Date(competition.deadline);
    const now = new Date();
    const timeDiff = deadline.getTime() - now.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (daysDiff < 0) {
      return { 
        status: 'Registration Closed', 
        color: 'red', 
        bgColor: '', 
        textColor: 'text-black',
        icon: XCircle
      };
    } else if (daysDiff <= 3) {
      return { 
        status: 'Closing Soon', 
        color: 'orange', 
        bgColor: '', 
        textColor: 'text-black',
        icon: AlertTriangle
      };
    } else if (daysDiff <= 7) {
      return { 
        status: 'Closing This Week', 
        color: 'yellow', 
        bgColor: '', 
        textColor: 'text-black',
        icon: Clock
      };
    } else {
      return { 
        status: 'Open', 
        color: 'green', 
        bgColor: '', 
        textColor: 'text-black',
        icon: CheckCircle
      };
    }
  };

  const deadlineStatus = getDeadlineStatus();

  const handleRegister = () => {
    if (!competition.registrationLink) {
      toast.error('No registration link available');
      return;
    }

    // Check if it's a URL or email/phone
    if (competition.registrationLink.startsWith('http://') || competition.registrationLink.startsWith('https://')) {
      window.open(competition.registrationLink, '_blank');
    } else if (competition.registrationLink.includes('@')) {
      // Email address
      window.open(`mailto:${competition.registrationLink}`, '_blank');
    } else if (competition.registrationLink.includes('+') || competition.registrationLink.replace(/\D/g, '').length >= 10) {
      // Phone number
      window.open(`tel:${competition.registrationLink}`, '_blank');
    } else {
      // Other text - just copy to clipboard
      navigator.clipboard.writeText(competition.registrationLink);
      toast.success('Registration link copied to clipboard!');
    }
  };


  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className=" rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-600  overflow-hidden h-full flex flex-col"
      style={{
        background: 'var(--card-bg)',
      }}
      data-aos="fade-up"
      data-aos-delay={index * 100}
    >
      {/* Header Section */}
      <div className="p-4 pb-3 flex-1">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-gray-900  mb-2 leading-tight line-clamp-2">
              {competition.title}
            </h3>
            <div className="flex items-center space-x-2 text-black mb-2">
              <Trophy className="w-4 h-4 flex-shrink-0 text-black" />
              <span className="font-medium truncate">{competition.organizingBy || 'Unknown Organizer'}</span>
            </div>
          </div>
          <div className="ml-3 flex items-center space-x-2">
            <div className="p-2.5 rounded-xl  text-purple-600  border-purple-200/50  flex-shrink-0">
              <Trophy className="w-5 h-5 text-black" />
            </div>
          </div>
        </div>

        {/* Competition Type Badge */}
        <div className="mb-3 flex items-center justify-between">
          <span className={`inline-flex items-center py-1.5 rounded-full text-sm font-semibold text-black`}>
        <Flag className="w-4 h-4 flex-shrink-0 text-black mr-2" />
            {competition.type ? competition.type.charAt(0).toUpperCase() + competition.type.slice(1) : 'Competition'}
          </span>
          
          {/* Deadline Status Badge */}
          <span className={`inline-flex items-center text-xs font-semibold ${deadlineStatus.textColor}`}>
            <deadlineStatus.icon className="w-4 h-4 mr-1 text-black" />
            {deadlineStatus.status}
          </span>
        </div>

        {/* Participants and Deadline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <div className="flex items-center space-x-2 text-sm text-black">
              <Users className="w-4 h-4 flex-shrink-0 text-black" />
              <div className="min-w-0">
                <span className="truncate block">Max: {competition.maxParticipants || 'Unlimited'} participants</span>
              </div>
            </div>
          <div className="flex items-center space-x-2 text-sm text-black">
            <Calendar className="w-4 h-4 flex-shrink-0 text-black" />
            <div className="min-w-0 flex-1">
              <div className="break-words">
                <span className="font-medium">Deadline:</span>
                <span className="ml-1">
                  {competition.deadline ? new Date(competition.deadline).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  }) : 'No deadline'}
                </span>
              </div>
              {competition.deadline && (
                <div className="text-xs mt-1">
                  {(() => {
                    const deadline = new Date(competition.deadline);
                    const now = new Date();
                    const timeDiff = deadline.getTime() - now.getTime();
                    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
                    
                    if (daysDiff < 0) {
                      return <span className="text-red-600 ">Closed {Math.abs(daysDiff)} day{Math.abs(daysDiff) !== 1 ? 's' : ''} ago</span>;
                    } else if (daysDiff === 0) {
                      return <span className="text-orange-600 ">Closes today!</span>;
                    } else if (daysDiff === 1) {
                      return <span className="text-orange-600 ">Closes tomorrow</span>;
                    } else if (daysDiff <= 7) {
                      return <span className="text-yellow-600 ">Closes in {daysDiff} days</span>;
                    } else {
                      return <span className="text-blue-600 ">Closes in {daysDiff} days</span>;
                    }
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Prize Pool Display */}
        {competition.prizePool && (
          <div className="flex items-center space-x-2 test-sm mb-3 rounded-md w-fit">
            <Award className="w-4 h-4 flex-shrink-0 text-black" />
            <span className="text-xs font-semibold text-black ">
              Prize Pool: {competition.prizePool}
            </span>
          </div>
        )}
      </div>

      {/* Description */}
      <div className="px-4 pb-3">
        <p className="text-black text-sm leading-relaxed line-clamp-3">
          {competition.description || 'No description available'}
        </p>
      </div>

      {/* Register Button */}
      <div className="px-4 pb-4 mt-auto">
        <button
          onClick={handleRegister}
          disabled={deadlineStatus.status === 'Registration Closed'}
          className={`w-fit py-1.5 px-3 rounded-md font-semibold transition-all duration-300 flex items-center justify-center space-x-1 shadow-lg hover:shadow-xl transform backdrop-blur-md border border-white/20 relative overflow-hidden group ${
            deadlineStatus.status === 'Registration Closed'
              ? 'bg-gray-400  text-gray-200  cursor-not-allowed opacity-60'
              : 'bg-gradient-to-r from-indigo-600/90 to-blue-600/90 hover:from-indigo-700 hover:to-blue-700 text-white hover:shadow-xl'
          }`}
          style={{
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)'
          }}
        >
          <span className="relative z-10">
            {deadlineStatus.status === 'Registration Closed' ? 'Registration Closed' : 'Register Now'}
          </span>
          {deadlineStatus.status !== 'Registration Closed' && (
            <ExternalLink className="w-4 h-4 relative z-10 text-white" />
          )}
        </button>
        
        {/* Additional deadline info below button */}
        {deadlineStatus.status === 'Registration Closed' && (
          <p className="text-center text-xs text-red-600  mt-2">
            This competition is no longer accepting registrations
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default CompetitionCard;
