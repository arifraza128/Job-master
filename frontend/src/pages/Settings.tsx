/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Phone, 
  Bell, 
  Briefcase, 
  MessageSquare, 
  Check, 
  Info, 
  Camera, 
  Save,
  Settings as SettingsIcon,
  ToggleLeft,
  ToggleRight,
  GraduationCap,
  Hash
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { LoadingOverlay } from '../components/LoadingComponents';
// import { useTheme } from '../contexts/ThemeContext';
import toast from 'react-hot-toast';

interface NotificationPreferences {
  jobMatches: boolean;
  newPostings: boolean;
  applicationUpdates: boolean;
  systemNotifications: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

interface JobPreferences {
  preferredJobTypes: string[];
  preferredJobTitles: string[];
  preferredLocations: string[];
  remotePreference: string;
  skillPreferences: string[];
}

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  department: string;
  studentId?: string;
  facultyId?: string;
  profilePicture: string;
}

const Settings: React.FC = () => {
  const { user, isLoading, updateProfile, jobPreferences, updateJobPreferences, testNotification, isSettingsLoading, userSettings, updateSettingSection } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'jobPreferences'>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    studentId: user?.studentId || '',
    facultyId: user?.facultyId || '',
    profilePicture: user?.profilePicture || ''
  });

  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>({
    jobMatches: true,
    newPostings: true,
    applicationUpdates: true,
    systemNotifications: true,
    emailNotifications: true,
    pushNotifications: true
  });

  const [jobPrefs, setJobPrefs] = useState<JobPreferences>({
    preferredJobTypes: [],
    preferredJobTitles: [],
    preferredLocations: [],
    remotePreference: 'any',
    skillPreferences: []
  });

  // Update profile data when user changes
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        department: user.department || '',
        studentId: user.studentId || '',
        facultyId: user.facultyId || '',
        profilePicture: user.profilePicture || ''
      });
    }
  }, [user]);

  // Update job preferences when data changes
  useEffect(() => {
    if (jobPreferences) {
      setJobPrefs({
        preferredJobTypes: jobPreferences.preferredJobTypes || [],
        preferredJobTitles: jobPreferences.preferredJobTitles || [],
        preferredLocations: jobPreferences.preferredLocations || [],
        remotePreference: jobPreferences.remotePreference || 'any',
        skillPreferences: jobPreferences.skillPreferences || []
      });
    }
  }, [jobPreferences]);

  // Load notification preferences from user settings
  useEffect(() => {
    if (userSettings?.notifications) {
      setNotificationPrefs({
        jobMatches: userSettings.notifications.jobMatches || true,
        newPostings: userSettings.notifications.newPostings || true,
        applicationUpdates: userSettings.notifications.applicationUpdates || true,
        systemNotifications: userSettings.notifications.systemNotifications || true,
        emailNotifications: userSettings.notifications.emailNotifications || true,
        pushNotifications: userSettings.notifications.pushNotifications || true
      });
    }
  }, [userSettings]);

  const handleProfileChange = (field: keyof ProfileData, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNotificationToggle = async (preference: keyof NotificationPreferences) => {
    const newValue = !notificationPrefs[preference];
    setNotificationPrefs(prev => ({
      ...prev,
      [preference]: newValue
    }));

    // Save to backend immediately
    try {
      await updateSettingSection('notifications', {
        ...notificationPrefs,
        [preference]: newValue
      });
      toast.success('Notification preference updated!');
    } catch (error) {
      // Revert on error
      setNotificationPrefs(prev => ({
        ...prev,
        [preference]: !newValue
      }));
      toast.error('Failed to update notification preference');
    }
  };

  const handleProfilePictureUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData(prev => ({
          ...prev,
          profilePicture: e.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
             const result = await updateProfile({
         name: profileData.name,
         phone: profileData.phone,
         department: profileData.department,
         studentId: profileData.studentId,
         facultyId: profileData.facultyId,
         profilePicture: profileData.profilePicture,
       });
      
      if (result.success) {
        toast.success('Profile updated successfully!');
      } else {
        toast.error(result.error || 'Failed to update profile');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Notification preferences saved!');
    } catch (error) {
      toast.error('Failed to save notification preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'jobMatches':
        return <Briefcase className="w-5 h-5 text-green-500" />;
      case 'newPostings':
        return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case 'applicationUpdates':
        return <Check className="w-5 h-5 text-purple-500" />;
      case 'systemNotifications':
        return <Info className="w-5 h-5 text-gray-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getNotificationTitle = (type: string) => {
    switch (type) {
      case 'jobMatches':
        return 'Job Matches';
      case 'newPostings':
        return 'New Job Postings';
      case 'applicationUpdates':
        return 'Application Updates';
      case 'systemNotifications':
        return 'System Notifications';
      case 'emailNotifications':
        return 'Email Notifications';
      case 'pushNotifications':
        return 'Push Notifications';
      default:
        return type;
    }
  };

  const getNotificationDescription = (type: string) => {
    switch (type) {
      case 'jobMatches':
        return 'Get notified when jobs match your profile and preferences';
      case 'newPostings':
        return 'Receive alerts for new job postings in your field';
      case 'applicationUpdates':
        return 'Stay updated on your job application status';
      case 'systemNotifications':
        return 'Important system updates and announcements';
      case 'emailNotifications':
        return 'Receive notifications via email';
      case 'pushNotifications':
        return 'Receive push notifications in your browser';
      default:
        return '';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fffff9] dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h2>
          <p className="text-gray-600 dark:text-gray-400">Please log in to access settings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffff9] dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="max-w-4xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden relative"
        >
          {(isSaving || isSettingsLoading) && <LoadingOverlay message="Saving settings..." />}
          {/* Header */}
          <div className="bg-blue-600 px-6 py-8">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <SettingsIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
                <p className="text-blue-100">Manage your profile and preferences</p>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b bg-[#fffff9] border-gray-200 dark:border-gray-700">
            <div className="flex">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === 'profile'
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <User className="w-4 h-4 inline mr-2" />
                Profile
              </button>
              <button
                onClick={() => setActiveTab('notifications')}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === 'notifications'
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Bell className="w-4 h-4 inline mr-2" />
                Notifications
              </button>
              {user?.role === 'student' && (
                <button
                  onClick={() => setActiveTab('jobPreferences')}
                  className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                    activeTab === 'jobPreferences'
                      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Briefcase className="w-4 h-4 inline mr-2" />
                  Job Preferences
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 bg-[#fffff9]">
            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 "
              >
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Profile Information</h2>
                
                {/* Profile Picture */}
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <div className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {profileData.profilePicture ? (
                        <img 
                          src={profileData.profilePicture} 
                          alt="Profile" 
                          className="w-24 h-24 rounded-full object-cover"
                        />
                      ) : (
                        profileData.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors">
                      <Camera className="w-4 h-4 text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePictureUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Profile Picture</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Upload a new profile picture</p>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                      <input
                        type="text"
                        value={profileData.name}
                        onChange={(e) => handleProfileChange('name', e.target.value)}
                        className="pl-10 bg-[#fffff9] w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                        placeholder="Enter your full name"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                      <input
                        type="email"
                        value={profileData.email}
                        disabled
                        className="pl-10 w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                        placeholder="Email address"
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Email cannot be changed</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => handleProfileChange('phone', e.target.value)}
                        className="pl-10 bg-[#fffff9] w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Department
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                      <select
                        value={profileData.department}
                        onChange={(e) => handleProfileChange('department', e.target.value)}
                        className="pl-10 w-full px-3 py-3 bg-[#fffff9] border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                      >
                        <option value="">Select department</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Electrical Engineering">Electrical Engineering</option>
                        <option value="Mechanical Engineering">Mechanical Engineering</option>
                        <option value="Civil Engineering">Civil Engineering</option>
                        <option value="Business Administration">Business Administration</option>
                        <option value="Economics">Economics</option>
                        <option value="Mathematics">Mathematics</option>
                        <option value="Physics">Physics</option>
                        <option value="Chemistry">Chemistry</option>
                        <option value="Biology">Biology</option>
                        <option value="Psychology">Psychology</option>
                        <option value="English">English</option>
                        <option value="History">History</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {user.role === 'student' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Student ID
                      </label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                        <input
                          type="text"
                          value={profileData.studentId}
                          onChange={(e) => handleProfileChange('studentId', e.target.value)}
                          className="pl-10 w-full bg-[#fffff9] px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                          placeholder="Enter your student ID"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Faculty ID
                      </label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                        <input
                          type="text"
                          value={profileData.facultyId}
                          onChange={(e) => handleProfileChange('facultyId', e.target.value)}
                          className="pl-10 w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                          placeholder="Enter your faculty ID"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all duration-200 flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Notification Preferences</h2>
                
                {/* Important Notice */}
                <div className="bg-[#fffff9] dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
                        Job Notifications Require Job Title Preferences
                      </h3>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        To receive notifications about new job postings, you must set your preferred job titles in the <strong>Job Preferences</strong> tab. 
                        You'll only be notified about jobs that match your specified job titles and keywords.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {Object.entries(notificationPrefs).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between p-4 bg-[#fffff9] dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                    >
                      <div className="flex items-center space-x-3">
                        {getNotificationIcon(key)}
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {getNotificationTitle(key)}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {getNotificationDescription(key)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleNotificationToggle(key as keyof NotificationPreferences)}
                        className="flex items-center space-x-2"
                      >
                        {value ? (
                          <ToggleRight className="w-8 h-8 text-blue-600" />
                        ) : (
                          <ToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Test Notification Button */}
                <div className="flex justify-between items-center pt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={async () => {
                      await testNotification();
                      toast.success('Test notification sent!');
                    }}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
                  >
                    <Bell className="w-4 h-4" />
                    <span>Test Notification</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      // TODO: Implement API call for saving notification preferences
                      toast.success('Notification preferences saved!');
                    }}
                    disabled={isSaving}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all duration-200 flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? 'Saving...' : 'Save Preferences'}</span>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {activeTab === 'jobPreferences' && user?.role === 'student' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Job Preferences</h2>
                
                {/* How It Works Notice */}
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Info className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">
                        How Job Notifications Work
                      </h3>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        <strong>Job Title Preferences:</strong> You'll only receive notifications for jobs whose titles contain your specified keywords. 
                        For example, if you add "React Developer", you'll be notified about "Senior React Developer", "React Developer Intern", etc.
                        <br /><br />
                        <strong>Important:</strong> You must set at least one job title preference to receive any job notifications.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Job Types */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preferred Job Types
                    </label>
                    <div className="space-y-2">
                      {['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'].map(type => (
                        <label key={type} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={jobPrefs.preferredJobTypes.includes(type)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  preferredJobTypes: [...prev.preferredJobTypes, type]
                                }));
                              } else {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  preferredJobTypes: prev.preferredJobTypes.filter(t => t !== type)
                                }));
                              }
                            }}
                            className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Job Titles */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preferred Job Titles/Keywords
                    </label>
                    <div className="space-y-3">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          placeholder="e.g., Software Engineer, React Developer"
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                              const newTitle = e.currentTarget.value.trim();
                              if (!jobPrefs.preferredJobTitles.includes(newTitle)) {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  preferredJobTitles: [...prev.preferredJobTitles, newTitle]
                                }));
                                e.currentTarget.value = '';
                              }
                            }
                          }}
                        />
                        <button
                          onClick={(e) => {
                            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                            if (input.value.trim()) {
                              const newTitle = input.value.trim();
                              if (!jobPrefs.preferredJobTitles.includes(newTitle)) {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  preferredJobTitles: [...prev.preferredJobTitles, newTitle]
                                }));
                                input.value = '';
                              }
                            }
                          }}
                          className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {jobPrefs.preferredJobTitles.map((title, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800   flex items-center space-x-1"
                          >
                            {title}
                            <button
                              onClick={() => setJobPrefs(prev => ({
                                ...prev,
                                preferredJobTitles: prev.preferredJobTitles.filter((_, i) => i !== index)
                              }))}
                              className="ml-1 text-purple-600 hover:text-purple-800  "
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Locations */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preferred Locations
                    </label>
                    <div className="space-y-3">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          placeholder="e.g., New York, Remote, London"
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                              const newLocation = e.currentTarget.value.trim();
                              if (!jobPrefs.preferredLocations.includes(newLocation)) {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  preferredLocations: [...prev.preferredLocations, newLocation]
                                }));
                                e.currentTarget.value = '';
                              }
                            }
                          }}
                        />
                        <button
                          onClick={(e) => {
                            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                            if (input.value.trim()) {
                              const newLocation = input.value.trim();
                              if (!jobPrefs.preferredLocations.includes(newLocation)) {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  preferredLocations: [...prev.preferredLocations, newLocation]
                                }));
                                input.value = '';
                              }
                            }
                          }}
                          className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {jobPrefs.preferredLocations.map((location, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800   flex items-center space-x-1"
                          >
                            {location}
                            <button
                              onClick={() => setJobPrefs(prev => ({
                                ...prev,
                                preferredLocations: prev.preferredLocations.filter((_, i) => i !== index)
                              }))}
                              className="ml-1 text-green-600 hover:text-green-800  "
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Remote Preference */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Remote Work Preference
                    </label>
                    <select
                      value={jobPrefs.remotePreference}
                      onChange={(e) => setJobPrefs(prev => ({ ...prev, remotePreference: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    >
                      <option value="any">Any (Remote, On-site, or Hybrid)</option>
                      <option value="remote">Remote Only</option>
                      <option value="onsite">On-site Only</option>
                      <option value="hybrid">Hybrid Only</option>
                    </select>
                  </div>

                  {/* Skills */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preferred Skills
                    </label>
                    <div className="space-y-3">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          placeholder="e.g., React, Python, Machine Learning"
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                              const newSkill = e.currentTarget.value.trim();
                              if (!jobPrefs.skillPreferences.includes(newSkill)) {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  skillPreferences: [...prev.skillPreferences, newSkill]
                                }));
                                e.currentTarget.value = '';
                              }
                            }
                          }}
                        />
                        <button
                          onClick={(e) => {
                            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                            if (input.value.trim()) {
                              const newSkill = input.value.trim();
                              if (!jobPrefs.skillPreferences.includes(newSkill)) {
                                setJobPrefs(prev => ({
                                  ...prev,
                                  skillPreferences: [...prev.skillPreferences, newSkill]
                                }));
                                input.value = '';
                              }
                            }
                          }}
                          className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {jobPrefs.skillPreferences.map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800   flex items-center space-x-1"
                          >
                            {skill}
                            <button
                              onClick={() => setJobPrefs(prev => ({
                                ...prev,
                                skillPreferences: prev.skillPreferences.filter((_, i) => i !== index)
                              }))}
                              className="ml-1 text-yellow-600 hover:text-yellow-800  "
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={async () => {
                      setIsSaving(true);
                      try {
                        const result = await updateJobPreferences(jobPrefs);
                        if (result.success) {
                          toast.success('Job preferences saved!');
                        } else {
                          toast.error(result.error || 'Failed to save preferences');
                        }
                      } catch (error) {
                        toast.error('An unexpected error occurred');
                      } finally {
                        setIsSaving(false);
                      }
                    }}
                    disabled={isSaving}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all duration-200 flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? 'Saving...' : 'Save Preferences'}</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;
