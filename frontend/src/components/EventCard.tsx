import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Clock, Share2, User, X, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export interface Event {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  time: string;
  location: string;
  organizer: string;
  category: 'workshop' | 'seminar' | 'conference' | 'meetup' | 'webinar' | 'other';
  likes: number;
  likedBy: string[];
  postedBy: string;
  postedAt: Date;
}

interface EventCardProps {
  event: Event;
  index?: number;
}

const EventCard: React.FC<EventCardProps> = ({ event, index = 0 }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!event) return null;

  const accentMap: Record<string, string> = {
    workshop: '#5030E5',
    webinar: '#8BC48A',
    conference: '#FFA500',
    seminar: '#4DC2E2',
    meetup: '#D8727D',
  };

  const pillMap: Record<string, string> = {
    workshop: 'bg-[#5030E5]/10 text-[#5030E5]',
    webinar: 'bg-[#83C29D]/20 text-[#68B266]',
    conference: 'bg-[#DFA874]/20 text-[#D58D49]',
    seminar: 'bg-[#4DC2E2]/15 text-[#0284C7]',
    meetup: 'bg-[#D8727D]/15 text-[#D8727D]',
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: event.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Event link copied to clipboard!');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.25) }}
        onClick={() => setIsModalOpen(true)}
        className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-[#E5E7EB]/90 dark:border-gray-800 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full cursor-pointer group"
      >
        {/* Project M. Top Accent Bar */}
        <div
          className="h-[3px] w-full rounded-full mb-4"
          style={{ backgroundColor: accentMap[event.category] || '#5030E5' }}
        />

        {/* Top Row: Category Pill + Share */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold capitalize ${
              pillMap[event.category] || 'bg-[#5030E5]/10 text-[#5030E5]'
            }`}
          >
            {event.category}
          </span>
          <button
            type="button"
            onClick={handleShare}
            title="Share event"
            className="p-1.5 rounded-lg text-[#787486] hover:bg-[#F5F5F5] dark:hover:bg-gray-800 transition"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Title */}
        <h3 className="text-[17px] font-semibold text-[#0D062D] dark:text-white leading-snug mb-2 group-hover:text-[#5030E5] transition-colors">
          {event.title}
        </h3>

        {/* Embedded Banner Media (Project M. illustration card style) */}
        {event.image && (
          <div className="rounded-xl overflow-hidden mb-3 border border-[#F0F0F0] dark:border-gray-800 aspect-[16/9] bg-[#F5F5F5]">
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </div>
        )}

        {/* Description */}
        <p className="text-[12px] text-[#787486] dark:text-gray-400 leading-relaxed line-clamp-2 mb-3.5">
          {event.description}
        </p>

        {/* Bottom Metadata */}
        <div className="mt-auto pt-3 border-t border-[#F0F0F0] dark:border-gray-800 space-y-2 text-[11.5px] text-[#787486]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#5030E5]" />
              {formatDate(event.date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {event.time}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 truncate max-w-[65%]">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{event.location}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#5030E5] font-semibold shrink-0">
              <Eye className="w-3.5 h-3.5" />
              Details
            </span>
          </div>
        </div>
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full border border-[#EAECF0] dark:border-gray-800 overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
            >
              {event.image && (
                <div className="relative aspect-[16/9] bg-[#F5F5F5]">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-[#181D27] hover:bg-white shadow-sm"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold capitalize mb-2 ${
                        pillMap[event.category] || 'bg-[#5030E5]/10 text-[#5030E5]'
                      }`}
                    >
                      {event.category}
                    </span>
                    <h2 className="text-xl font-bold text-[#0D062D] dark:text-white">
                      {event.title}
                    </h2>
                  </div>
                  {!event.image && (
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="p-1.5 rounded-lg text-[#787486] hover:bg-[#F5F5F5]"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <p className="text-[13.5px] text-[#4B5563] dark:text-gray-300 leading-relaxed">
                  {event.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-[13px] text-[#4B5563] dark:text-gray-300">
                  <div className="flex items-center gap-2 bg-[#F7F8FA] dark:bg-gray-800 p-3 rounded-xl">
                    <Calendar className="w-4 h-4 text-[#5030E5]" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#F7F8FA] dark:bg-gray-800 p-3 rounded-xl">
                    <Clock className="w-4 h-4 text-[#5030E5]" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#F7F8FA] dark:bg-gray-800 p-3 rounded-xl">
                    <MapPin className="w-4 h-4 text-[#5030E5]" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#F7F8FA] dark:bg-gray-800 p-3 rounded-xl">
                    <User className="w-4 h-4 text-[#5030E5]" />
                    <span>{event.organizer}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default EventCard;
