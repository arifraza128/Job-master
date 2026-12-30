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

  // Safety check for event prop
  if (!event) {
    console.log('🔍 EventCard: event prop is null/undefined');
    return null;
  }

  console.log('🔍 EventCard: event data:', event);

  // Get event category color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'workshop':
        return 'bg-blue-50 bg-blue-900/30 text-blue-700 text-blue-300 border border-blue-200 border-blue-700';
      case 'seminar':
        return 'bg-green-50 bg-green-900/30 text-green-700 text-green-300 border border-green-200 border-green-700';
      case 'conference':
        return 'bg-purple-50 bg-purple-900/30 text-purple-700 text-purple-300 border border-purple-200 border-purple-700';
      case 'meetup':
        return 'bg-orange-50 bg-orange-900/30 text-orange-700 text-orange-300 border border-orange-200 border-orange-700';
      case 'webinar':
        return 'bg-pink-50 bg-pink-900/30 text-pink-700 text-pink-300 border border-pink-200 border-pink-700';
      default:
        return 'bg-gray-50 bg-white text-gray-700 text-black border border-gray-200 border-gray-600';
    }
  };


  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from closing
    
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
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
        className="rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-[#EAECF0] overflow-hidden h-100 cursor-pointer group"
        style={{
          background: 'var(--card-bg)',
        }}
        data-aos="fade-up"
        data-aos-delay={index * 100}
        onClick={() => setIsModalOpen(true)}
      >
        {/* Event Image - Full Height */}
        <div className="relative h-full overflow-hidden">
          <img
            src={event.image || '/api/placeholder/400/320'}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Overlay with gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Category Badge */}
          <div className="absolute top-4 right-4">
            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getCategoryColor(event.category)}`}>
              {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
            </span>
          </div>
          
          {/* View Details Button */}
          <div className="absolute bottom-4 left-4 right-4">
            <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-white/90 backdrop-blur-sm rounded-lg text-gray-900  font-medium hover:bg-white transition-all duration-200 shadow-lg">
              <Eye className="w-4 h-4" />
              <span>View Details</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Event Details Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={() => setIsModalOpen(false)}
          >
            {/* Dark Background */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
            
            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsModalOpen(false);
                }}
                className="absolute top-4 right-4 z-10 p-2 bg-white/90backdrop-blur-sm rounded-full hover:bg-white transition-colors duration-200 shadow-lg"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>

              {/* Event Image */}
              <div className="relative h-64 overflow-hidden rounded-t-2xl">
                <img
                  src={event.image || '/api/placeholder/800/320'}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right">
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getCategoryColor(event.category)}`}>
                    {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
                  </span>
                </div>
              </div>

              {/* Event Content */}
              <div className="p-6">
                {/* Title and Organizer */}
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900  mb-3">
                    {event.title || 'Untitled Event'}
                  </h2>
                  <div className="flex items-center space-x-2 text-gray-600">
                    <User className="w-5 h-5" />
                    <span className="font-medium">{event.organizer || 'Unknown Organizer'}</span>
                  </div>
                </div>

                {/* Event Details */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-center space-x-3 text-gray-700">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <span className="font-medium">{formatDate(event.date)}</span>
                  </div>
                  
                  <div className="flex items-center space-x-3 text-gray-700">
                    <Clock className="w-5 h-5 text-green-600" />
                    <span className="font-medium">{event.time || 'Time TBD'}</span>
                  </div>
                  
                  <div className="flex items-center space-x-3 text-gray-700 ">
                    <MapPin className="w-5 h-5 text-red-600 " />
                    <span className="font-medium">{event.location || 'Location TBD'}</span>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">About This Event</h3>
                  <p className="text-gray-700  leading-relaxed">
                    {event.description || 'No description available'}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={handleShare}
                      className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 text-gray-600 hover:text-blue-600 hover:bg-blue-50 hover:bg-blue-900/30"
                    >
                      <Share2 className="w-5 h-5" />
                      <span className="font-medium">Share</span>
                    </button>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsModalOpen(false);
                    }}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default EventCard;
