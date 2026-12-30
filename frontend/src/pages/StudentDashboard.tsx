/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Grid, List, MapPin, Briefcase, Trophy, Award, FileText } from 'lucide-react';
import JobCard from '../components/JobCard';
import CompetitionCard from '../components/CompetitionCard';
import CertificationCard from '../components/CertificationCard';
import EventCard from '../components/EventCard';
import ProblemStatementCard from '../components/ProblemStatementCard';
import { SkeletonJobCard } from '../components/LoadingComponents';
import SimpleFooter from '../components/SimpleFooter';
import StudentOverview from '../components/StudentOverview';
import Pagination from '../components/Pagination';
import Chatbot from '../components/Chatbot';
import { useAuth } from '../contexts/AuthContext';
import { problemStatementsApi } from '../services/api';

const StudentDashboard: React.FC = () => {
  const { user, jobs, savedJobs, appliedJobs, competitions, certifications, events, isJobsLoading, isCompetitionsLoading, isCertificationsLoading, isEventsLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobType, setSelectedJobType] = useState<'all' | 'Full-time' | 'Internship' | 'Part-time'>('all');
  const [selectedCompetitionType, setSelectedCompetitionType] = useState<'all' | 'hackathon' | 'ideathon' | 'competition'>('all');
  const [selectedCertificationType, setSelectedCertificationType] = useState<'all' | 'technical' | 'professional' | 'academic' | 'industry' | 'skill-based'>('all');
  const [selectedLocation, setSelectedLocation] = useState<'all' | 'remote' | 'onsite'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Problem statements state
  const [problemStatements, setProblemStatements] = useState<any[]>([]);
  const [isProblemStatementsLoading, setIsProblemStatementsLoading] = useState(false);
  const [currentProblemStatementsPage, setCurrentProblemStatementsPage] = useState(1);

  // Pagination state
  const [currentJobsPage, setCurrentJobsPage] = useState(1);
  const [currentCompetitionsPage, setCurrentCompetitionsPage] = useState(1);
  const [currentCertificationsPage, setCurrentCertificationsPage] = useState(1);
  const [currentEventsPage, setCurrentEventsPage] = useState(1);
  const itemsPerPage = 9;

  // Sync activeTab with URL query parameters
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['overview', 'jobs', 'competitions', 'certifications', 'events', 'problem-statements'].includes(tabParam)) {
      setActiveTab(tabParam as 'overview' | 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements');
    } else if (!tabParam) {
      setActiveTab('overview');
    }
  }, [searchParams]);


  const handleTabChange = (tab: 'overview' | 'jobs' | 'competitions' | 'certifications' | 'events' | 'problem-statements') => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setSearchTerm('');
    // Reset pagination when switching tabs
    setCurrentJobsPage(1);
    setCurrentCompetitionsPage(1);
    setCurrentCertificationsPage(1);
    setCurrentEventsPage(1);
    setCurrentProblemStatementsPage(1);
    if (tab === 'jobs') {
      setSelectedJobType('all');
      setSelectedLocation('all');
    } else if (tab === 'competitions') {
      setSelectedCompetitionType('all');
    } else if (tab === 'certifications') {
      setSelectedCertificationType('all');
    }
  };

  // Debug logging
  console.log('🔍 StudentDashboard - competitions:', competitions);
  console.log('🔍 StudentDashboard - competitions length:', competitions?.length);
  console.log('🔍 StudentDashboard - selectedCompetitionType:', selectedCompetitionType);
  console.log('🔍 StudentDashboard - certifications:', certifications);
  console.log('🔍 StudentDashboard - certifications length:', certifications?.length);
  console.log('🔍 StudentDashboard - selectedCertificationType:', selectedCertificationType);
  console.log('🔍 StudentDashboard - problemStatements:', problemStatements);
  console.log('🔍 StudentDashboard - problemStatements length:', problemStatements?.length);
  console.log('🔍 StudentDashboard - searchTerm:', searchTerm);

  const filteredJobs = useMemo(() => {
    const filtered = jobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = selectedJobType === 'all' || job.type === selectedJobType;
      const matchesLocation = selectedLocation === 'all' ||
        (selectedLocation === 'remote' && job.remote) ||
        (selectedLocation === 'onsite' && !job.remote);

      return matchesSearch && matchesType && matchesLocation;
    });

    // Sort jobs to show closed applications (deadline passed) last
    return filtered.sort((a, b) => {
      const now = new Date();
      const deadlineA = new Date(a.deadline);
      const deadlineB = new Date(b.deadline);

      const isAClosed = deadlineA < now; // Job deadline has passed
      const isBClosed = deadlineB < now; // Job deadline has passed

      // If both are closed or both are open, maintain original order
      if (isAClosed === isBClosed) {
        return 0;
      }

      // If A is closed and B is open, A should come after B
      if (isAClosed && !isBClosed) {
        return 1;
      }

      // If A is open and B is closed, A should come before B
      return -1;
    });
  }, [jobs, searchTerm, selectedJobType, selectedLocation]);

  const filteredCompetitions = (competitions || []).filter(competition => {
    if (!competition) return false;

    const matchesSearch = (competition.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (competition.organizingBy || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (competition.description || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedCompetitionType === 'all' || competition.type === selectedCompetitionType;

    // Debug logging for competition filtering
    console.log('🔍 Competition filtering:', {
      competition: competition.title,
      competitionType: competition.type,
      selectedCompetitionType,
      matchesType,
      matchesSearch
    });

    return matchesSearch && matchesType;
  });

  const filteredCertifications = (certifications || []).filter(certification => {
    if (!certification) return false;

    const matchesSearch = (certification.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (certification.provider || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (certification.description || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedCertificationType === 'all' || certification.type === selectedCertificationType;

    return matchesSearch && matchesType;
  });

  const filteredEvents = (events || []).filter(event => {
    if (!event) return false;

    const matchesSearch = (event.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (event.organizer || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (event.description || '').toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  const filteredProblemStatements = (problemStatements || []).filter(problemStatement => {
    if (!problemStatement) return false;

    const matchesSearch = (problemStatement.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (problemStatement.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (problemStatement.objectives || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (problemStatement.requirements || '').toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  // Pagination calculations
  const paginatedJobs = useMemo(() => {
    const startIndex = (currentJobsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredJobs.slice(startIndex, endIndex);
  }, [filteredJobs, currentJobsPage, itemsPerPage]);

  const paginatedCompetitions = useMemo(() => {
    const startIndex = (currentCompetitionsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredCompetitions.slice(startIndex, endIndex);
  }, [filteredCompetitions, currentCompetitionsPage, itemsPerPage]);

  const paginatedCertifications = useMemo(() => {
    const startIndex = (currentCertificationsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredCertifications.slice(startIndex, endIndex);
  }, [filteredCertifications, currentCertificationsPage, itemsPerPage]);

  const paginatedEvents = useMemo(() => {
    const startIndex = (currentEventsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredEvents.slice(startIndex, endIndex);
  }, [filteredEvents, currentEventsPage, itemsPerPage]);

  const paginatedProblemStatements = useMemo(() => {
    const startIndex = (currentProblemStatementsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredProblemStatements.slice(startIndex, endIndex);
  }, [filteredProblemStatements, currentProblemStatementsPage, itemsPerPage]);

  // Calculate total pages
  const totalJobsPages = Math.ceil(filteredJobs.length / itemsPerPage);
  const totalCompetitionsPages = Math.ceil(filteredCompetitions.length / itemsPerPage);
  const totalCertificationsPages = Math.ceil(filteredCertifications.length / itemsPerPage);
  const totalEventsPages = Math.ceil(filteredEvents.length / itemsPerPage);
  const totalProblemStatementsPages = Math.ceil(filteredProblemStatements.length / itemsPerPage);

  // Reset pagination when filters change
  React.useEffect(() => {
    setCurrentJobsPage(1);
  }, [searchTerm, selectedJobType, selectedLocation]);

  React.useEffect(() => {
    setCurrentCompetitionsPage(1);
  }, [searchTerm, selectedCompetitionType]);

  React.useEffect(() => {
    setCurrentCertificationsPage(1);
  }, [searchTerm, selectedCertificationType]);

  React.useEffect(() => {
    setCurrentEventsPage(1);
  }, [searchTerm]);

  React.useEffect(() => {
    setCurrentProblemStatementsPage(1);
  }, [searchTerm]);

  // Fetch problem statements
  const fetchProblemStatements = useCallback(async () => {
    try {
      setIsProblemStatementsLoading(true);
      console.log('🔄 Fetching problem statements...');
      const response = await problemStatementsApi.getAll();
      console.log('📊 Problem statements response:', response);
      if (response.success) {
        console.log(`✅ Setting ${response.data?.length || 0} problem statements`);
        setProblemStatements(response.data || []);
      } else {
        console.error('❌ Failed to fetch problem statements:', response.error);
      }
    } catch (error) {
      console.error('❌ Error fetching problem statements:', error);
    } finally {
      setIsProblemStatementsLoading(false);
    }
  }, []);

  // Fetch problem statements when tab is active
  useEffect(() => {
    if (activeTab === 'problem-statements') {
      fetchProblemStatements();
    }
  }, [activeTab, fetchProblemStatements]);

  // Fetch problem statements on component mount to get the count
  useEffect(() => {
    fetchProblemStatements();
  }, [fetchProblemStatements]);

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-gray-950 py-2">
      <div className="overflow-hidden">
        <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-6 py-4">
          {activeTab === 'overview' && (
            <StudentOverview
              userName={user?.name}
              jobs={jobs}
              savedCount={savedJobs.length}
              appliedCount={appliedJobs.length}
              competitionsCount={competitions.length}
              certificationsCount={certifications.length}
              eventsCount={events.length}
              onSelectTab={handleTabChange}
            />
          )}

          {activeTab !== 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-[28px] font-bold text-[#0D062D] dark:text-white tracking-tight capitalize">
                    {activeTab === 'problem-statements'
                      ? 'Problem Statements'
                      : activeTab === 'competitions'
                      ? 'Competitions & Hackathons'
                      : activeTab}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#5030E5]/10 text-[#5030E5] text-xs font-semibold">
                    {activeTab === 'jobs'
                      ? filteredJobs.length
                      : activeTab === 'competitions'
                      ? filteredCompetitions.length
                      : activeTab === 'certifications'
                      ? filteredCertifications.length
                      : activeTab === 'events'
                      ? filteredEvents.length
                      : filteredProblemStatements.length}
                  </span>
                </div>
                <p className="text-[13px] text-[#787486] dark:text-gray-400 mt-0.5">
                  Discover verified opportunities tailored for your career growth.
                </p>
              </div>
            </motion.div>
          )}

          {/* Filters Section - Jobs */}
          {activeTab === 'jobs' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-[#EAECF0] dark:border-gray-800 p-4 mb-5"
            >
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 mb-2">
                <div className="lg:col-span-2">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-[#8E95A2] w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search jobs, companies, or skills..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-[#F5F6F8] placeholder:text-[#8E95A2] w-full px-3 py-2 text-[13px] border border-transparent rounded-xl focus:border-[#5E5CE6]/40 focus:bg-white focus:outline-none dark:bg-gray-800 dark:text-white transition-colors"
                    />
                  </div>
                </div>

                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                  <select
                    value={selectedJobType}
                    onChange={(e) => setSelectedJobType(e.target.value as any)}
                    className="pl-10 bg-[rgb(255,255,249)]  w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors appearance-none"
                  >
                    <option value="all">All Types</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Part-time">Part-time</option>
                  </select>
                </div>

                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value as any)}
                    className="pl-10 w-full px-3 py-2 border bg-[rgb(255,255,249)]  border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors appearance-none"
                  >
                    <option value="all">All Locations</option>
                    <option value="remote">Remote</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <Filter className="w-4 h-4 text-black" />
                  <span className='text-black'>Showing {filteredJobs.length} of {jobs.length} jobs</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'grid'
                        ? 'text-black dark:text-white'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                  >
                    <Grid className={`w-5 h-5 ${viewMode === 'grid' ? 'text-black' : 'text-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'list'
                        ? 'text-black dark:text-white'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                  >
                    <List className={`w-5 h-5 ${viewMode === 'list' ? 'text-black' : 'text-gray-400'}`} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Filters Section - Competitions */}
          {activeTab === 'competitions' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 mb-4"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mb-2 dark:bg-gray-800 rounded-lg p-3">
                <div className="lg:col-span-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search competitions, organizers, or descriptions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-[rgb(255,255,249)] placeholder:text-black w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                  </div>
                </div>

                <div className="relative">
                  <Trophy className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                  <select
                    value={selectedCompetitionType}
                    onChange={(e) => setSelectedCompetitionType(e.target.value as any)}
                    className="pl-10 bg-[rgb(255,255,249)] w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors appearance-none"
                  >
                    <option value="all">All Types</option>
                    <option value="hackathon">Hackathon</option>
                    <option value="ideathon">Ideathon</option>
                    <option value="competition">Competition</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <Filter className="w-4 h-4 text-black" />
                  <span>Showing {filteredCompetitions.length} of {competitions.length} competitions</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'grid'
                        ? 'text-black dark:text-white'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                  >
                    <Grid className={`w-5 h-5 ${viewMode === 'grid' ? 'text-black' : 'text-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'list'
                        ? 'text-black dark:text-white'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                  >
                    <List className={`w-5 h-5 ${viewMode === 'list' ? 'text-black' : 'text-gray-400'}`} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Filters Section - Certifications */}
          {activeTab === 'certifications' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 mb-4"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mb-2 dark:bg-gray-800 rounded-lg p-3">
                <div className="lg:col-span-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search certifications, providers, or descriptions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-[rgb(255,255,249)] placeholder:text-black w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    />
                  </div>
                </div>

                <div className="relative">
                  <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                  <select
                    value={selectedCertificationType}
                    onChange={(e) => setSelectedCertificationType(e.target.value as any)}
                    className="pl-10 bg-[rgb(255,255,249)] w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors appearance-none"
                  >
                    <option value="all">All Types</option>
                    <option value="technical">Technical</option>
                    <option value="professional">Professional</option>
                    <option value="academic">Academic</option>
                    <option value="industry">Industry</option>
                    <option value="skill-based">Skill-based</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <Filter className="w-4 h-4 text-black" />
                  <span>Showing {filteredCertifications.length} of {certifications.length} certifications</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'grid'
                        ? 'text-black dark:text-white'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                  >
                    <Grid className={`w-5 h-5 ${viewMode === 'grid' ? 'text-black' : 'text-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'list'
                        ? 'text-black dark:text-white'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                  >
                    <List className={`w-5 h-5 ${viewMode === 'list' ? 'text-black' : 'text-gray-400'}`} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Content Display */}
          {activeTab === 'jobs' && (
            <>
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
                {isJobsLoading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <SkeletonJobCard key={index} />
                  ))
                ) : paginatedJobs.length > 0 ? (
                  paginatedJobs.map((job, index) => (
                    <JobCard key={job.id} job={job} index={index} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 dark:text-gray-500 mb-4">
                      <Search className="w-16 h-16 mx-auto mb-4 text-black" />
                      <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
                      <p>Try adjusting your search filters to find more opportunities.</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Jobs Pagination */}
              {filteredJobs.length > itemsPerPage && (
                <Pagination
                  currentPage={currentJobsPage}
                  totalPages={totalJobsPages}
                  onPageChange={setCurrentJobsPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredJobs.length}
                />
              )}
            </>
          )}

          {/* Competitions Display */}
          {activeTab === 'competitions' && (
            <>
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
                {isCompetitionsLoading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <SkeletonJobCard key={index} />
                  ))
                ) : paginatedCompetitions.length > 0 ? (
                  paginatedCompetitions
                    .filter(competition => competition && competition.id) // Filter out undefined/null competitions
                    .map((competition, index) => (
                      <CompetitionCard key={competition.id} competition={competition} index={index} />
                    ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 dark:text-gray-500 mb-4">
                      <Search className="w-16 h-16 mx-auto mb-4 text-black" />
                      <h3 className="text-xl font-semibold mb-2">No competitions available</h3>
                      <p>Check back later for exciting competition opportunities.</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Competitions Pagination */}
              {filteredCompetitions.length > itemsPerPage && (
                <Pagination
                  currentPage={currentCompetitionsPage}
                  totalPages={totalCompetitionsPages}
                  onPageChange={setCurrentCompetitionsPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredCompetitions.length}
                />
              )}
            </>
          )}

          {/* Certifications Display */}
          {activeTab === 'certifications' && (
            <>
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
                {isCertificationsLoading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <SkeletonJobCard key={index} />
                  ))
                ) : paginatedCertifications.length > 0 ? (
                  paginatedCertifications.map((certification, index) => (
                    <CertificationCard
                      key={certification.id}
                      certification={certification}
                      index={index}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 dark:text-gray-500 mb-4">
                      <Search className="w-16 h-16 mx-auto mb-4 text-black" />
                      <h3 className="text-xl font-semibold mb-2">
                        {certifications.length === 0 ? 'No certifications available' : 'No certifications match your search'}
                      </h3>
                      <p>
                        {certifications.length === 0
                          ? 'Check back later for certification opportunities.'
                          : 'Try adjusting your search terms or filters.'
                        }
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Certifications Pagination */}
              {filteredCertifications.length > itemsPerPage && (
                <Pagination
                  currentPage={currentCertificationsPage}
                  totalPages={totalCertificationsPages}
                  onPageChange={setCurrentCertificationsPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredCertifications.length}
                />
              )}
            </>
          )}

          {/* Events Display */}
          {activeTab === 'events' && (
            <>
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
                    <div className="text-gray-400 dark:text-gray-500 mb-4">
                      <Search className="w-16 h-16 mx-auto mb-4 text-black" />
                      <h3 className="text-xl font-semibold mb-2">No events available</h3>
                      <p>Check back later for exciting event opportunities.</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Events Pagination */}
              {filteredEvents.length > itemsPerPage && (
                <Pagination
                  currentPage={currentEventsPage}
                  totalPages={totalEventsPages}
                  onPageChange={setCurrentEventsPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredEvents.length}
                />
              )}
            </>
          )}

          {/* Problem Statements Display */}
          {activeTab === 'problem-statements' && (
            <>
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
                {isProblemStatementsLoading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <SkeletonJobCard key={index} />
                  ))
                ) : paginatedProblemStatements.length > 0 ? (
                  paginatedProblemStatements
                    .filter(problemStatement => problemStatement && problemStatement._id)
                    .map((problemStatement) => (
                      <ProblemStatementCard
                        key={problemStatement._id}
                        problemStatement={problemStatement}
                        viewMode={viewMode}
                      />
                    ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 dark:text-gray-500 mb-4">
                      <FileText className="w-16 h-16 mx-auto mb-4 text-black" />
                      <h3 className="text-xl font-semibold mb-2">
                        {problemStatements.length === 0 ? 'No problem statements available' : 'No problem statements match your search'}
                      </h3>
                      <p>
                        {problemStatements.length === 0
                          ? 'Check back later for problem statements from administrators.'
                          : 'Try adjusting your search terms.'
                        }
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Problem Statements Pagination */}
              {filteredProblemStatements.length > itemsPerPage && (
                <Pagination
                  currentPage={currentProblemStatementsPage}
                  totalPages={totalProblemStatementsPages}
                  onPageChange={setCurrentProblemStatementsPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredProblemStatements.length}
                />
              )}
            </>
          )}

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-[#fffff9] rounded-full border-0 hover:border-2 hover:border-[rgb(255,186,24)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(255,186,24)]">{jobs.length}+</div>
                  <div className="text-base text-black font-bold">Jobs</div>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-[#fffff9] rounded-full border-0 hover:border-2 hover:border-[rgb(229,57,53)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(229,57,53)]">{competitions.length}+</div>
                  <div className="text-base text-black font-bold">Competitions</div>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-[#fffff9] rounded-full shadow-lg border-0 hover:border-2 hover:border-[rgb(25,118,210)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(25,118,210)]">{certifications.length}+</div>
                  <div className="text-base text-black font-bold">Certifications</div>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-[#fffff9] rounded-full shadow-lg border-0 hover:border-2 hover:border-[rgb(0,191,165)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(0,191,165)]">{problemStatements.length}+</div>
                  <div className="text-base text-black font-bold">Problem Statements</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <Chatbot />
      <SimpleFooter />
    </div>
  );
};

export default StudentDashboard;