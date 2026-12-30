/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, Eye, Building, MapPin, Calendar, Clock, AlertTriangle, X, Trophy, Award, Briefcase, Edit, Info, UserCheck, FileText, Scan } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
// Loading components available for future use
// import { SkeletonTable, SkeletonStatsCard, PageLoading } from '../components/LoadingComponents';
import SimpleFooter from '../components/SimpleFooter';
import toast from 'react-hot-toast';

import CreateJob from './CreateJob';
import CreateCompetition from './CreateCompetition';
import CreateCertification from './CreateCertification';
import CreateEvent from './CreateEvent';
import ProblemStatementForm from '../components/ProblemStatementForm';
import { appliedJobsApi, problemStatementsApi } from '../services/api';
import Chatbot from '../components/Chatbot';

const AdminDashboard: React.FC = () => {
  const { jobs, competitions, certifications, events, deleteJob, deleteCompetition, deleteCertification, deleteEvent, updateJob, updateCompetition, updateCertification, updateEvent, fetchJobs, fetchCompetitions, fetchCertifications, fetchEvents, isJobsLoading, isCompetitionsLoading, isCertificationsLoading, isEventsLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'jobs' | 'competitions' | 'certifications' | 'events' | 'manage-posts' | 'applicants' | 'problem-statements'>('manage-posts');
  const [managePostsType, setManagePostsType] = useState<'jobs' | 'competitions' | 'certifications' | 'events'>('jobs');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; itemId: string | null; itemTitle: string; itemType: 'job' | 'competition' | 'certification' | 'event' | 'problem-statement' }>({
    isOpen: false,
    itemId: null,
    itemTitle: '',
    itemType: 'job'
  });
  const [editModal, setEditModal] = useState<{ isOpen: boolean; itemId: string | null; itemType: 'job' | 'competition' | 'certification' | 'event' }>({
    isOpen: false,
    itemId: null,
    itemType: 'job'
  });
  const [editFormData, setEditFormData] = useState<any>({});
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [viewModal, setViewModal] = useState<{ isOpen: boolean; itemId: string | null; itemType: 'job' | 'competition' | 'certification' | 'event' }>({
    isOpen: false,
    itemId: null,
    itemType: 'job'
  });
  const [userProfiles, setUserProfiles] = useState<any[]>([]);
  const [isUserProfilesLoading, setIsUserProfilesLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userApplications, setUserApplications] = useState<any[]>([]);
  const [isUserApplicationsLoading, setIsUserApplicationsLoading] = useState(false);

  // Problem Statements state
  const [problemStatements, setProblemStatements] = useState<any[]>([]);
  const [isProblemStatementsLoading, setIsProblemStatementsLoading] = useState(false);
  const [problemStatementFormOpen, setProblemStatementFormOpen] = useState(false);
  const [editingProblemStatement, setEditingProblemStatement] = useState<any>(null);



  // Fetch problem statements data
  const fetchProblemStatements = useCallback(async () => {
    setIsProblemStatementsLoading(true);
    try {
      const result = await problemStatementsApi.getAdminAll();
      if (result.success && result.data) {
        setProblemStatements(result.data);
      } else {
        toast.error(result.error || 'Failed to fetch problem statements');
      }
    } catch (error) {
      console.error('Error fetching problem statements:', error);
      toast.error('Failed to fetch problem statements');
    } finally {
      setIsProblemStatementsLoading(false);
    }
  }, []);

  // Fetch user profiles data
  const fetchUserProfiles = useCallback(async () => {
    setIsUserProfilesLoading(true);
    try {
      const result = await appliedJobsApi.getUserProfiles();
      if (result.success && result.data) {
        setUserProfiles(result.data);
      } else {
        toast.error(result.error || 'Failed to fetch user profiles');
      }
    } catch (error) {
      console.error('Error fetching user profiles:', error);
      toast.error('Failed to fetch user profiles');
    } finally {
      setIsUserProfilesLoading(false);
    }
  }, []);

  // Fetch user applications data
  const fetchUserApplications = useCallback(async (userId: string) => {
    setIsUserApplicationsLoading(true);
    try {
      const result = await appliedJobsApi.getUserApplications(userId);
      if (result.success && result.data) {
        setUserApplications(result.data);
      } else {
        toast.error(result.error || 'Failed to fetch user applications');
      }
    } catch (error) {
      console.error('Error fetching user applications:', error);
      toast.error('Failed to fetch user applications');
    } finally {
      setIsUserApplicationsLoading(false);
    }
  }, []);

  // Handle user profile click
  const handleUserProfileClick = (user: any) => {
    setSelectedUser(user);
    fetchUserApplications(user._id);
  };

  // Sync activeTab with URL query parameters
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['jobs', 'competitions', 'certifications', 'events', 'manage-posts', 'applicants', 'problem-statements'].includes(tabParam)) {
      setActiveTab(tabParam as 'jobs' | 'competitions' | 'certifications' | 'events' | 'manage-posts' | 'applicants' | 'problem-statements');
    } else if (!tabParam) {
      // Default to manage-posts when no tab parameter is present
      setActiveTab('manage-posts');
    }
  }, [searchParams]);

  // Fetch jobs, competitions, certifications, and events when managePostsType changes
  useEffect(() => {
    if (activeTab === 'manage-posts') {
      console.log('🔍 AdminDashboard: Fetching data for manage-posts tab, type:', managePostsType);
      switch (managePostsType) {
        case 'jobs':
          // Fetch jobs if not already loaded
          if (jobs.length === 0) {
            console.log('📊 Fetching jobs...');
            fetchJobs();
          } else {
            console.log('📊 Jobs already available:', jobs.length);
          }
          break;
        case 'competitions':
          if (competitions.length === 0) {
            console.log('📊 Fetching competitions...');
            fetchCompetitions();
          } else {
            console.log('📊 Competitions already available:', competitions.length);
          }
          break;
        case 'certifications':
          if (certifications.length === 0) {
            console.log('📊 Fetching certifications...');
            fetchCertifications();
          } else {
            console.log('📊 Certifications already available:', certifications.length);
          }
          break;
        case 'events':
          if (events.length === 0) {
            console.log('📊 Fetching events...');
            fetchEvents();
          } else {
            console.log('📊 Events already available:', events.length);
          }
          break;
        default:
          break;
      }
    } else if (activeTab === 'applicants') {
      // Fetch user profiles when applicants tab is active
      if (userProfiles.length === 0) {
        console.log('📊 Fetching user profiles...');
        fetchUserProfiles();
      } else {
        console.log('📊 User profiles already available:', userProfiles.length);
      }
    } else if (activeTab === 'problem-statements') {
      // Fetch problem statements when problem-statements tab is active
      if (problemStatements.length === 0) {
        console.log('📊 Fetching problem statements...');
        fetchProblemStatements();
      } else {
        console.log('📊 Problem statements already available:', problemStatements.length);
      }
    }
  }, [managePostsType, activeTab, jobs.length, competitions.length, certifications.length, events.length, userProfiles.length, problemStatements.length, fetchJobs, fetchCompetitions, fetchCertifications, fetchEvents, fetchUserProfiles, fetchProblemStatements]);

  // Debug logging for data
  useEffect(() => {
    console.log('🔍 AdminDashboard: Current data state:', {
      jobs: jobs.length,
      competitions: competitions.length,
      certifications: certifications.length,
      events: events.length,
      activeTab,
      managePostsType
    });
  }, [jobs, competitions, certifications, events, activeTab, managePostsType]);

  const handleTabChange = (tab: string) => {
    if (tab === 'scan') {
      navigate('/job-scanner');
      return;
    }
    setActiveTab(tab as any);
    setSearchParams({ tab });
    // Reset selected user when switching away from applicants
    if (tab !== 'applicants') {
      setSelectedUser(null);
      setUserApplications([]);
    }
  };


  const handleDelete = async (itemId: string, itemTitle: string, itemType: 'job' | 'competition' | 'certification' | 'event') => {
    console.log('🗑️ Opening delete modal for', itemType, ':', itemTitle, 'ID:', itemId);
    setDeleteModal({
      isOpen: true,
      itemId,
      itemTitle,
      itemType
    });
  };

  const handleView = (itemId: string, itemType: 'job' | 'competition' | 'certification' | 'event') => {
    console.log('👁️ Opening view modal for', itemType, 'ID:', itemId);
    setViewModal({
      isOpen: true,
      itemId,
      itemType
    });
  };

  const handleEdit = (itemId: string, itemType: 'job' | 'competition' | 'certification' | 'event') => {
    console.log('✏️ Opening edit modal for', itemType, 'ID:', itemId);

    // Find the item data based on type
    let itemData = null;
    switch (itemType) {
      case 'job':
        itemData = jobs.find(job => job.id === itemId);
        break;
      case 'competition':
        itemData = competitions.find(comp => comp.id === itemId);
        break;
      case 'certification':
        itemData = certifications.find(cert => cert.id === itemId);
        break;
      case 'event':
        itemData = events.find(event => event.id === itemId);
        break;
    }

    if (itemData) {
      setEditFormData(itemData);
      setEditModal({
        isOpen: true,
        itemId,
        itemType
      });
    } else {
      toast.error('Item not found');
    }
  };

  const handleEditSubmit = async () => {
    if (!editModal.itemId) return;

    // Form validation based on type
    let validationError = '';

    switch (editModal.itemType) {
      case 'job':
        if (!editFormData.title || !editFormData.company || !editFormData.location || !editFormData.type || !editFormData.description || !editFormData.applyLink || !editFormData.deadline) {
          validationError = 'Please fill in all required fields for the job';
        }
        break;
      case 'competition':
        if (!editFormData.title || !editFormData.organizingBy || !editFormData.type || !editFormData.description || !editFormData.registrationLink || !editFormData.deadline) {
          validationError = 'Please fill in all required fields for the competition';
        }
        break;
      case 'certification':
        if (!editFormData.title || !editFormData.provider || !editFormData.type || !editFormData.duration || !editFormData.description || !editFormData.applicationLink || !editFormData.cost) {
          validationError = 'Please fill in all required fields for the certification';
        }
        break;
      case 'event':
        if (!editFormData.title || !editFormData.organizer || !editFormData.date || !editFormData.time || !editFormData.location || !editFormData.description || !editFormData.category) {
          validationError = 'Please fill in all required fields for the event';
        }
        break;
    }

    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsEditLoading(true);
    try {
      let result;
      switch (editModal.itemType) {
        case 'job':
          result = await updateJob(editModal.itemId, editFormData);
          break;
        case 'competition':
          result = await updateCompetition(editModal.itemId, editFormData);
          break;
        case 'certification':
          result = await updateCertification(editModal.itemId, editFormData);
          break;
        case 'event':
          result = await updateEvent(editModal.itemId, editFormData);
          break;
      }

      if (result?.success) {
        toast.success(`${editModal.itemType.charAt(0).toUpperCase() + editModal.itemType.slice(1)} updated successfully!`);
        setEditModal({ isOpen: false, itemId: null, itemType: 'job' });
        setEditFormData({});
        // Refresh the data
        if (editModal.itemType === 'job') {
          // Jobs are already loaded, no need to refresh
        } else if (editModal.itemType === 'competition') {
          fetchCompetitions();
        } else if (editModal.itemType === 'certification') {
          fetchCertifications();
        } else if (editModal.itemType === 'event') {
          fetchEvents();
        }
      } else {
        toast.error(result?.error || 'Failed to update item');
      }
    } catch (error) {
      console.error('Error updating item:', error);
      toast.error('Failed to update item');
    } finally {
      setIsEditLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal.itemId) return;

    console.log('🗑️ Confirmation accepted, calling delete function...');
    try {
      let result;
      switch (deleteModal.itemType) {
        case 'job':
          result = await deleteJob(deleteModal.itemId);
          break;
        case 'competition':
          result = await deleteCompetition(deleteModal.itemId);
          break;
        case 'certification':
          result = await deleteCertification(deleteModal.itemId);
          break;
        case 'event':
          result = await deleteEvent(deleteModal.itemId);
          break;
        default:
          throw new Error('Unknown item type');
      }

      console.log('🗑️ Delete result:', result);

      if (result.success) {
        toast.success(`${deleteModal.itemType.charAt(0).toUpperCase() + deleteModal.itemType.slice(1)} deleted successfully!`);
        console.log(`✅ ${deleteModal.itemType} deleted successfully`);
      } else {
        console.error('❌ Delete failed:', result.error);
        toast.error(result.error || `Failed to delete ${deleteModal.itemType}`);
      }
    } catch (error) {
      console.error('❌ Error deleting item:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setDeleteModal({ isOpen: false, itemId: null, itemTitle: '', itemType: 'job' });
    }
  };

  const cancelDelete = () => {
    console.log('🗑️ Delete cancelled by user');
    setDeleteModal({ isOpen: false, itemId: null, itemTitle: '', itemType: 'job' });
  };

  const tabs = [
    { id: 'manage-posts', label: 'Manage Posts', icon: Briefcase },
    { id: 'jobs', label: 'Jobs', icon: Plus },
    { id: 'competitions', label: 'Competitions', icon: Trophy },
    { id: 'certifications', label: 'Certifications', icon: Award },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'applicants', label: 'Applicants', icon: UserCheck },
    { id: 'problem-statements', label: 'Problem Statements', icon: FileText },
    { id: 'scan', label: 'Scan', icon: Scan }
  ];

  return (
    <div className="min-h-screen bg-[#fffff9] dark:bg-gray-900">
      <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage job postings anddin monitor student engagement.
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 mb-8"
        >
          {/* Mobile Dropdown Navigation */}
          <div className="block lg:hidden p-4 border-b border-gray-200 dark:border-gray-700">
            <label htmlFor="tab-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Tab
            </label>
            <select
              id="tab-select"
              value={activeTab}
              onChange={(e) => handleTabChange(e.target.value as 'jobs' | 'competitions' | 'certifications' | 'events' | 'manage-posts' | 'applicants' | 'problem-statements')}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base transition-all duration-200 dark:bg-gray-700 dark:text-white"
            >
              {tabs.map(tab => (
                <option key={tab.id} value={tab.id}>
                  {tab.label}
                </option>
              ))}
            </select>
            {/* Mobile Active Tab Indicator */}
            <div className="mt-3 flex items-center space-x-2">
              {(() => {
                const activeTabData = tabs.find(tab => tab.id === activeTab);
                const Icon = activeTabData?.icon;
                return (
                  <>
                    {Icon && <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {activeTabData?.label}
                    </span>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Desktop Tab Navigation */}
          <div className="hidden lg:flex border-b border-gray-200 dark:border-gray-700">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id as 'jobs' | 'competitions' | 'certifications' | 'events' | 'manage-posts')}
                  className={`flex items-center space-x-2 px-6 py-4 font-medium transition-all duration-300 backdrop-blur-md ${activeTab === tab.id
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-blue-50/80 dark:bg-blue-900/20'
                    : 'text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50/50 dark:hover:bg-gray-700/50'
                    }`}
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Jobs Tab - Direct Form */}
          {activeTab === 'jobs' && <CreateJob />}

          {/* Competitions Tab - Direct Form */}
          {activeTab === 'competitions' && <CreateCompetition />}

          {/* Certifications Tab - Direct Form */}
          {activeTab === 'certifications' && <CreateCertification />}

          {/* Events Tab - Direct Form */}
          {activeTab === 'events' && <CreateEvent />}

          {/* Applicants Tab - User Profiles */}
          {activeTab === 'applicants' && (
            <div className="bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Applicants</h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">View student profiles and their applications</p>
                  </div>
                  <button
                    onClick={fetchUserProfiles}
                    disabled={isUserProfilesLoading}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
                  >
                    {isUserProfilesLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Loading...</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Refresh</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* User Profiles Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#fffff9] dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Student ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Department</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Applications</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {isUserProfilesLoading ? (
                      Array.from({ length: 5 }).map((_, index) => (
                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4">
                            <div className="space-y-2">
                              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-24"></div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse w-20"></div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-16"></div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-24"></div>
                          </td>
                        </tr>
                      ))
                    ) : userProfiles.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center">
                          <div className="text-gray-500 dark:text-gray-400">
                            <UserCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No user profiles found</p>
                            <p className="text-sm">No students have applied for jobs yet.</p>
                          </div>
                        </td>
                      </tr>
                    ) : userProfiles.map((profile) => (
                      <tr key={profile._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                                <span className="text-sm font-medium text-blue-600 dark:text-blue-300">
                                  {profile.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {profile.name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {profile.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {profile.studentId || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                            {profile.department || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                              {profile.applicationCount}
                            </span>
                            <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                              {profile.applicationCount === 1 ? 'application' : 'applications'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleUserProfileClick(profile)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                          >
                            View Applications
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* Problem Statements Tab */}
          {activeTab === 'problem-statements' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-[#fffff9] dark:bg-gray-800 rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Problem Statements</h2>
                <button
                  onClick={() => {
                    setEditingProblemStatement(null);
                    setProblemStatementFormOpen(true);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Problem Statement</span>
                </button>
              </div>

              {isProblemStatementsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, index) => (
                    <div key={index} className="animate-pulse">
                      <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : problemStatements.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No problem statements found</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Create your first problem statement for students.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {problemStatements.map((problem) => (
                    <div key={problem._id} className="bg-[#fffff9] dark:bg-gray-700 rounded-lg p-6 border border-gray-200 dark:border-gray-600">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {problem.title}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                            {problem.description}
                          </p>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>Created: {new Date(problem.createdAt).toLocaleDateString()}</span>
                            </div>
                            {problem.deadline && (
                              <div className="flex items-center space-x-1">
                                <Clock className="w-4 h-4" />
                                <span>Deadline: {new Date(problem.deadline).toLocaleDateString()}</span>
                              </div>
                            )}
                            <div className="flex items-center space-x-1">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${problem.status === 'active'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : problem.status === 'inactive'
                                  ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                  : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                }`}>
                                {problem.status}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <button
                            onClick={() => {
                              setEditingProblemStatement(problem);
                              setProblemStatementFormOpen(true);
                            }}
                            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit Problem Statement"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setDeleteModal({
                                isOpen: true,
                                itemId: problem._id,
                                itemTitle: problem.title,
                                itemType: 'problem-statement'
                              });
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete Problem Statement"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Selected User Applications Modal */}
          {selectedUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-0 left-0 right-0 bottom-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Applications by {selectedUser.name}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      {selectedUser.applicationCount} {selectedUser.applicationCount === 1 ? 'application' : 'applications'} • {selectedUser.department}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6">
                  {isUserApplicationsLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 animate-pulse">
                          <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : userApplications.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 dark:text-gray-400">No applications found for this user.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {userApplications.map((application) => (
                        <div key={application._id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 dark:text-white">{application.job.title}</h3>
                              <p className="text-gray-600 dark:text-gray-400 text-sm">{application.job.company}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                                <span>{application.job.location}</span>
                                <span>•</span>
                                <span>{application.job.type}</span>
                                <span>•</span>
                                <span>Applied: {new Date(application.appliedAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${application.applicationStatus === 'submitted'
                                ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                                : application.applicationStatus === 'reviewing'
                                  ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                                  : application.applicationStatus === 'accepted'
                                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                                    : application.applicationStatus === 'rejected'
                                      ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                                      : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                                }`}>
                                {application.applicationStatus?.charAt(0).toUpperCase() + application.applicationStatus?.slice(1)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Manage Posts Tab - Jobs Table */}
          {activeTab === 'manage-posts' && (
            <div className="bg-[#fffff9] dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Manage Posts</h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">View and manage all posted content in one place</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Content Type:</label>
                    <select
                      value={managePostsType}
                      onChange={(e) => setManagePostsType(e.target.value as 'jobs' | 'competitions' | 'certifications' | 'events')}
                      className="px-3 bg-[#fffff9] py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm dark:bg-gray-700 dark:text-white"
                    >
                      <option value="jobs">Jobs</option>
                      <option value="competitions">Competitions</option>
                      <option value="certifications">Certifications</option>
                      <option value="events">Events</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Jobs Table */}
              {managePostsType === 'jobs' && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#fffff9] dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Job Details</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Type & Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Deadline</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-black dark:text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {isJobsLoading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse w-20"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-16"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-24"></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : jobs.map((job) => (
                        <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4">
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                              <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                                <Building className="w-4 h-4" />
                                <span>{job.company}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${job.type === 'Full-time'
                                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                                : job.type === 'Internship'
                                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                                  : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                                }`}>
                                {job.type}
                              </span>
                              <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                                <MapPin className="w-4 h-4" />
                                <span>{job.location}</span>
                                {job.remote && <span className="text-green-600 dark:text-green-400">(Remote)</span>}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                              <Calendar className="w-4 h-4" />
                              <span>{job.deadline}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleView(job.id, 'job')}
                                className="p-2 text-gray-400 hover:text-blue-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="View Details"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Info className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => window.open(job.applyLink, '_blank')}
                                className="p-2 text-gray-400 hover:text-purple-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="View Application Link"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEdit(job.id, 'job')}
                                className="p-2 text-gray-400 hover:text-green-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Edit Job"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(job.id, job.title, 'job')}
                                className="p-2 text-gray-400 hover:text-red-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Delete Job"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Competitions Table */}
              {managePostsType === 'competitions' && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 ">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Competition Details</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type & Organizer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Deadline</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {isCompetitionsLoading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse w-20"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-16"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-24"></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : competitions.map((competition) => (
                        <tr key={competition.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4">
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">{competition.title}</h3>
                              <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                                <Trophy className="w-4 h-4" />
                                <span>{competition.organizingBy}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100  text-purple-800 ">
                                {competition.type}
                              </span>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                Max: {competition.maxParticipants} participants
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                              <Calendar className="w-4 h-4" />
                              <span>{competition.deadline}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleView(competition.id, 'competition')}
                                className="p-2 text-gray-400 hover:text-blue-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="View Details"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Info className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => window.open(competition.registrationLink, '_blank')}
                                className="p-2 text-gray-400 hover:text-purple-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="View Registration Link"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEdit(competition.id, 'competition')}
                                className="p-2 text-gray-400 hover:text-green-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Edit Competition"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(competition.id, competition.title, 'competition')}
                                className="p-2 text-gray-400 hover:text-red-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Delete Competition"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Certifications Table */}
              {managePostsType === 'certifications' && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 ">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Certification Details</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Provider & Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Duration & Cost</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {isCertificationsLoading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse w-20"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-16"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-24"></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : certifications.map((certification) => (
                        <tr key={certification.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4">
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">{certification.title}</h3>
                              <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                                <Award className="w-4 h-4" />
                                <span>{certification.provider}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100  text-green-800 ">
                                {certification.type}
                              </span>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                {certification.duration}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              Cost: {certification.cost}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleView(certification.id, 'certification')}
                                className="p-2 text-gray-400 hover:text-blue-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="View Details"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Info className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => window.open(certification.applicationLink, '_blank')}
                                className="p-2 text-gray-400 hover:text-purple-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="View Application Link"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEdit(certification.id, 'certification')}
                                className="p-2 text-gray-400 hover:text-green-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Edit Certification"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(certification.id, certification.title, 'certification')}
                                className="p-2 text-gray-400 hover:text-red-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Delete Certification"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Events Table */}
              {managePostsType === 'events' && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Event Details</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date & Time</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Location & Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {isEventsLoading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-24"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-20"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-32"></div>
                                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse w-20"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : events.map((event) => (
                        <tr key={event.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4">
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">{event.title}</h3>
                              <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                                <Calendar className="w-4 h-4" />
                                <span>{event.organizer}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                                <Calendar className="w-4 h-4" />
                                <span>{event.date}</span>
                              </div>
                              <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                                <Clock className="w-4 h-4" />
                                <span>{event.time}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                                <MapPin className="w-4 h-4" />
                                <span className="truncate">{event.location}</span>
                              </div>
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
                                {event.category}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleView(event.id, 'event')}
                                className="p-2 text-gray-400 hover:text-blue-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="View Details"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Info className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEdit(event.id, 'event')}
                                className="p-2 text-gray-400 hover:text-green-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Edit Event"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(event.id, event.title, 'event')}
                                className="p-2 text-gray-400 hover:text-red-600 transition-all duration-300 backdrop-blur-md bg-white/10 hover:bg-white/20 rounded-lg border border-transparent hover:border-white/20"
                                title="Delete Event"
                                style={{
                                  backdropFilter: 'blur(10px)',
                                  WebkitBackdropFilter: 'blur(10px)'
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Custom Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteModal.isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-0 left-0 right-0 bottom-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={cancelDelete}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Delete {deleteModal.itemType.charAt(0).toUpperCase() + deleteModal.itemType.slice(1)} Posting
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    This action cannot be undone
                  </p>
                </div>
                <button
                  onClick={cancelDelete}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6">
                <p className="text-gray-700 dark:text-gray-300">
                  Are you sure you want to delete the {deleteModal.itemType} posting{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    "{deleteModal.itemTitle}"
                  </span>
                  ?
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  This will permanently remove the {deleteModal.itemType} from the system and all associated data.
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={cancelDelete}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Delete {deleteModal.itemType.charAt(0).toUpperCase() + deleteModal.itemType.slice(1)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Edit Modal */}
        {editModal.isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-0 left-0 right-0 bottom-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Edit {editModal.itemType.charAt(0).toUpperCase() + editModal.itemType.slice(1)}
                </h2>
                <button
                  onClick={() => setEditModal({ isOpen: false, itemId: null, itemType: 'job' })}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                {/* Job Edit Form */}
                {editModal.itemType === 'job' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Job Title *
                        </label>
                        <input
                          type="text"
                          value={editFormData.title || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Company *
                        </label>
                        <input
                          type="text"
                          value={editFormData.company || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, company: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Location *
                        </label>
                        <input
                          type="text"
                          value={editFormData.location || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Job Type *
                        </label>
                        <select
                          value={editFormData.type || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">Select Job Type</option>
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Internship">Internship</option>
                          <option value="Contract">Contract</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description *
                      </label>
                      <textarea
                        value={editFormData.description || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Application Link *
                        </label>
                        <input
                          type="url"
                          value={editFormData.applyLink || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, applyLink: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Deadline *
                        </label>
                        <input
                          type="date"
                          value={editFormData.deadline || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, deadline: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Competition Edit Form */}
                {editModal.itemType === 'competition' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Competition Title *
                        </label>
                        <input
                          type="text"
                          value={editFormData.title || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Organizing By *
                        </label>
                        <input
                          type="text"
                          value={editFormData.organizingBy || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, organizingBy: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Competition Type *
                        </label>
                        <select
                          value={editFormData.type || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">Select Competition Type</option>
                          <option value="Hackathon">Hackathon</option>
                          <option value="Coding Contest">Coding Contest</option>
                          <option value="Design Challenge">Design Challenge</option>
                          <option value="Business Plan">Business Plan</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Max Participants
                        </label>
                        <input
                          type="number"
                          value={editFormData.maxParticipants || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, maxParticipants: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          min="0"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description *
                      </label>
                      <textarea
                        value={editFormData.description || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Registration Link *
                        </label>
                        <input
                          type="url"
                          value={editFormData.registrationLink || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, registrationLink: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Deadline *
                        </label>
                        <input
                          type="date"
                          value={editFormData.deadline || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, deadline: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Certification Edit Form */}
                {editModal.itemType === 'certification' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Certification Title *
                        </label>
                        <input
                          type="text"
                          value={editFormData.title || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Provider *
                        </label>
                        <input
                          type="text"
                          value={editFormData.provider || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, provider: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Certification Type *
                        </label>
                        <select
                          value={editFormData.type || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">Select Certification Type</option>
                          <option value="Technical">Technical</option>
                          <option value="Professional">Professional</option>
                          <option value="Industry">Industry</option>
                          <option value="Academic">Academic</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Duration *
                        </label>
                        <input
                          type="text"
                          value={editFormData.duration || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, duration: e.target.value })}
                          placeholder="e.g., 3 months, 6 weeks"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description *
                      </label>
                      <textarea
                        value={editFormData.description || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Application Link *
                        </label>
                        <input
                          type="url"
                          value={editFormData.applicationLink || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, applicationLink: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Cost *
                        </label>
                        <input
                          type="text"
                          value={editFormData.cost || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, cost: e.target.value })}
                          placeholder="e.g., Free, $99, $299"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Event Edit Form */}
                {editModal.itemType === 'event' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Event Title *
                        </label>
                        <input
                          type="text"
                          value={editFormData.title || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Organizer *
                        </label>
                        <input
                          type="text"
                          value={editFormData.organizer || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, organizer: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Event Date *
                        </label>
                        <input
                          type="date"
                          value={editFormData.date || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Event Time *
                        </label>
                        <input
                          type="time"
                          value={editFormData.time || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, time: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Location *
                        </label>
                        <input
                          type="text"
                          value={editFormData.location || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Category *
                        </label>
                        <select
                          value={editFormData.category || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">Select Category</option>
                          <option value="workshop">Workshop</option>
                          <option value="seminar">Seminar</option>
                          <option value="conference">Conference</option>
                          <option value="meetup">Meetup</option>
                          <option value="webinar">Webinar</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description *
                      </label>
                      <textarea
                        value={editFormData.description || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Event Image URL
                      </label>
                      <input
                        type="url"
                        value={editFormData.image || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, image: e.target.value })}
                        placeholder="https://example.com/image.jpg"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setEditModal({ isOpen: false, itemId: null, itemType: 'job' })}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  disabled={isEditLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditSubmit}
                  disabled={isEditLoading}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg transition-colors flex items-center justify-center"
                >
                  {isEditLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* View Details Modal */}
        {viewModal.isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-0 left-0 right-0 bottom-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {viewModal.itemType.charAt(0).toUpperCase() + viewModal.itemType.slice(1)} Details
                </h2>
                <button
                  onClick={() => setViewModal({ isOpen: false, itemId: null, itemType: 'job' })}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                {(() => {
                  let itemData: any = null;
                  switch (viewModal.itemType) {
                    case 'job':
                      itemData = jobs.find(job => job.id === viewModal.itemId);
                      break;
                    case 'competition':
                      itemData = competitions.find(comp => comp.id === viewModal.itemId);
                      break;
                    case 'certification':
                      itemData = certifications.find(cert => cert.id === viewModal.itemId);
                      break;
                    case 'event':
                      itemData = events.find(event => event.id === viewModal.itemId);
                      break;
                  }

                  if (!itemData) {
                    return (
                      <div className="text-center py-8">
                        <p className="text-gray-500 dark:text-gray-400">Item not found</p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-6">
                      {/* Job Details */}
                      {viewModal.itemType === 'job' && (
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{itemData.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400">{itemData.company} • {itemData.location}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Job Type:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.type}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Deadline:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.deadline}</p>
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Description:</span>
                            <p className="text-gray-900 dark:text-white mt-1">{itemData.description}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Application Link:</span>
                            <a href={itemData.applyLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline block mt-1">
                              {itemData.applyLink}
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Competition Details */}
                      {viewModal.itemType === 'competition' && (
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{itemData.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400">Organized by {itemData.organizingBy}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Type:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.type}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Max Participants:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.maxParticipants || 'Unlimited'}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Deadline:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.deadline}</p>
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Description:</span>
                            <p className="text-gray-900 dark:text-white mt-1">{itemData.description}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Registration Link:</span>
                            <a href={itemData.registrationLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline block mt-1">
                              {itemData.registrationLink}
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Certification Details */}
                      {viewModal.itemType === 'certification' && (
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{itemData.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400">Provided by {itemData.provider}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Type:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.type}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Duration:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.duration}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Cost:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.cost}</p>
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Description:</span>
                            <p className="text-gray-900 dark:text-white mt-1">{itemData.description}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Application Link:</span>
                            <a href={itemData.applicationLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline block mt-1">
                              {itemData.applicationLink}
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Event Details */}
                      {viewModal.itemType === 'event' && (
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{itemData.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400">Organized by {itemData.organizer}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Date:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.date}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Time:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.time}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Location:</span>
                              <p className="text-gray-900 dark:text-white">{itemData.location}</p>
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Category:</span>
                              <p className="text-gray-900 dark:text-white capitalize">{itemData.category}</p>
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Description:</span>
                            <p className="text-gray-900 dark:text-white mt-1">{itemData.description}</p>
                          </div>
                          {itemData.image && (
                            <div>
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Event Image:</span>
                              <img src={itemData.image} alt={itemData.title} className="mt-2 w-full max-w-md rounded-lg" />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="flex space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setViewModal({ isOpen: false, itemId: null, itemType: 'job' })}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setViewModal({ isOpen: false, itemId: null, itemType: 'job' });
                    if (viewModal.itemId) {
                      handleEdit(viewModal.itemId, viewModal.itemType);
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  Edit {viewModal.itemType.charAt(0).toUpperCase() + viewModal.itemType.slice(1)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Problem Statement Form Modal */}
      <ProblemStatementForm
        isOpen={problemStatementFormOpen}
        onClose={() => {
          setProblemStatementFormOpen(false);
          setEditingProblemStatement(null);
        }}
        onSuccess={() => {
          fetchProblemStatements();
        }}
        editData={editingProblemStatement}
      />

      <SimpleFooter />
      <Chatbot />
    </div>
  );
};

export default AdminDashboard;