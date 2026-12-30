import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Grid, List, Calendar, MapPin, Clock } from 'lucide-react';
import EventCard from '../components/EventCard';
import { SkeletonJobCard } from '../components/LoadingComponents';
import SimpleFooter from '../components/SimpleFooter';
import { useAuth } from '../contexts/AuthContext';

const Events: React.FC = () => {
  const { events, isEventsLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'workshop' | 'seminar' | 'conference' | 'meetup' | 'webinar' | 'other'>('all');
  const [selectedLocation, setSelectedLocation] = useState<'all' | 'online' | 'offline'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const filteredEvents = (events || []).filter(event => {
    if (!event) return false;
    
    const matchesSearch = (event.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (event.organizer || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (event.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
    const matchesLocation = selectedLocation === 'all' || 
                           (selectedLocation === 'online' && event.location.toLowerCase().includes('online')) ||
                           (selectedLocation === 'offline' && !event.location.toLowerCase().includes('online'));

    return matchesSearch && matchesCategory && matchesLocation;
  });

  // Pagination calculations
  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredEvents.slice(startIndex, endIndex);
  }, [filteredEvents, currentPage, itemsPerPage]);

  // Calculate total pages
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  // Reset pagination when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedLocation]);

  return (
    <div className="min-h-screen bg-[#fffffb] py-2">
      <div className="rounded-2xl transition-all duration-300 border border-gray-100 overflow-hidden"
        style={{
          background: 'var(--dashboard-bg)',
        }}>
        <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4"
          >
            <h1 className="text-3xl font-bold text-gray-900 text-white mb-2">
              Events
            </h1>
            <h2 className="text-xl font-semibold text-gray-700 text-gray-300 mb-2">
              Discover Upcoming Events
            </h2>
            <p className="text-gray-600 text-gray-300">
              Join workshops, seminars, conferences, and networking events from trusted organizations.
            </p>
          </motion.div>

          {/* Filters Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#fffff9] bg-gray-800 rounded-lg shadow-lg border border-gray-200 border-gray-700 p-3 mb-4"
          >
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-2 mb-2 bg-gray-800 rounded-lg p-3">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search events, organizers, or descriptions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-[rgb(255,255,249)] placeholder:text-black w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white transition-colors"
                  />
                </div>
              </div>

              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="pl-10 bg-[rgb(255,255,249)] w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white transition-colors appearance-none"
                >
                  <option value="all">All Categories</option>
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="conference">Conference</option>
                  <option value="meetup">Meetup</option>
                  <option value="webinar">Webinar</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value as any)}
                  className="pl-10 w-full px-3 py-2 border bg-[rgb(255,255,249)] border-gray-300 border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white transition-colors appearance-none"
                >
                  <option value="all">All Locations</option>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm text-gray-600 text-gray-300">
                <Filter className="w-4 h-4 text-black" />
                <span className='text-black'>Showing {filteredEvents.length} of {events.length} events</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all duration-300 ${
                    viewMode === 'grid'
                      ? 'text-black text-white'
                      : 'text-gray-400 hover:text-gray-600 hover:text-gray-300'
                  }`}
                >
                  <Grid className={`w-5 h-5 ${viewMode === 'grid' ? 'text-black' : 'text-gray-400'}`} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all duration-300 ${
                    viewMode === 'list'
                      ? 'text-black text-white'
                      : 'text-gray-400 hover:text-gray-600 hover:text-gray-300'
                  }`}
                >
                  <List className={`w-5 h-5 ${viewMode === 'list' ? 'text-black' : 'text-gray-400'}`} />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Events Display */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'space-y-4'
            }
          >
            {isEventsLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <SkeletonJobCard key={index} />
              ))
            ) : paginatedEvents.length > 0 ? (
              paginatedEvents
                .filter(event => event && event.id)
                .map((event, index) => (
                  <EventCard key={event.id} event={event} index={index} />
                ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-gray-400 text-gray-500 mb-4">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-black" />
                  <h3 className="text-xl font-semibold mb-2">No events available</h3>
                  <p>Check back later for exciting event opportunities.</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Pagination */}
          {filteredEvents.length > itemsPerPage && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 px-4">
              {/* Items info */}
              <div className="text-sm text-gray-600 text-gray-300">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredEvents.length)} of {filteredEvents.length} results
              </div>

              {/* Pagination controls */}
              <div className="flex items-center space-x-1">
                {/* Previous button */}
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    currentPage === 1
                      ? 'text-gray-400 text-gray-600 cursor-not-allowed'
                      : 'text-gray-700 text-gray-300 hover:bg-gray-100 hover:bg-gray-700 hover:text-gray-900 hover:text-white'
                  }`}
                >
                  Previous
                </button>

                {/* Page numbers */}
                <div className="flex items-center space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                        currentPage === page
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'text-gray-700 text-gray-300 hover:bg-gray-100 hover:bg-gray-700 hover:text-gray-900 hover:text-white'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                {/* Next button */}
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    currentPage === totalPages
                      ? 'text-gray-400 text-gray-600 cursor-not-allowed'
                      : 'text-gray-700 text-gray-300 hover:bg-gray-100 hover:bg-gray-700 hover:text-gray-900 hover:text-white'
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 rounded-2xl bg-[#fffff9] bg-gray-800 transition-all duration-300 border border-gray-100 border-gray-700 overflow-hidden p-8 shadow-xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold mb-2 text-gray-900 text-white">{events.length}+</div>
                <div className="text-gray-600 text-gray-300">Total Events</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2 text-gray-900 text-white">{events.filter(e => e.category === 'workshop').length}+</div>
                <div className="text-gray-600 text-gray-300">Workshops</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2 text-gray-900 text-white">{events.filter(e => e.category === 'conference').length}+</div>
                <div className="text-gray-600 text-gray-300">Conferences</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2 text-gray-900 text-white">{events.filter(e => e.location.toLowerCase().includes('online')).length}+</div>
                <div className="text-gray-600 text-gray-300">Online Events</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <SimpleFooter />
    </div>
  );
};

export default Events;
