import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit3 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { LoadingOverlay } from '../components/LoadingComponents';

interface JobFormData {
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Internship';
  remote: boolean;
  skills: string;
  deadline: string;
  applyLink: string;
  description: string;
  salary: string;
  salaryCurrency: string;
  salaryPeriod: string;
}

const CreateJob: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addJob, updateJob } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<JobFormData>({
    title: '',
    company: '',
    location: '',
    type: 'Full-time',
    remote: false,
    skills: '',
    deadline: '',
    applyLink: '',
    description: '',
    salary: '',
    salaryCurrency: 'USD',
    salaryPeriod: 'yearly'
  });

  // Check if we're editing (from URL params or location state) or prefilling from JobGuard AI
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const editId = params.get('edit');
    if (editId) {
      // TODO: Fetch job data and populate form
      setIsEditing(true);
      setEditingJobId(editId);
    }

    const prefill = (location.state as { prefill?: Partial<JobFormData> } | null)?.prefill;
    if (prefill) {
      setFormData((prev) => ({
        ...prev,
        title: prefill.title || prev.title,
        company: prefill.company || prev.company,
        location: prefill.location || prev.location,
        type: prefill.type || prev.type,
        applyLink: prefill.applyLink || prev.applyLink,
        description: prefill.description || prev.description,
        salary: prefill.salary || prev.salary,
      }));
      toast.success('Pre-filled job details from JobGuard AI Scanner!');
    }
  }, [location]);

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Job title is required');
      return false;
    }
    if (!formData.company.trim()) {
      toast.error('Company name is required');
      return false;
    }
    if (!formData.location.trim()) {
      toast.error('Job location is required');
      return false;
    }
    if (!formData.deadline) {
      toast.error('Application deadline is required');
      return false;
    }
    if (!formData.applyLink.trim()) {
      toast.error('Application link is required');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Job description is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      console.log('🔍 CreateJob: Starting form submission...');
      const skillsArray = formData.skills.split(',').map(skill => skill.trim()).filter(Boolean);
      
      const jobData = {
        title: formData.title.trim(),
        company: formData.company.trim(),
        location: formData.location.trim(),
        type: formData.type,
        remote: formData.remote,
        skills: skillsArray,
        deadline: formData.deadline,
        applyLink: formData.applyLink.trim(),
        description: formData.description.trim(),
        salary: formData.salary ? {
          min: parseInt(formData.salary),
          currency: formData.salaryCurrency,
          period: formData.salaryPeriod
        } : undefined
      };

      console.log('🔍 CreateJob: Prepared job data:', jobData);

      if (isEditing && editingJobId) {
        console.log('🔍 CreateJob: Updating existing job...');
        const result = await updateJob(editingJobId, jobData);
        console.log('🔍 CreateJob: Update result:', result);
        if (result.success) {
          toast.success('Job updated successfully!');
          navigate('/admin?tab=manage-posts');
        } else {
          toast.error(result.error || 'Failed to update job');
        }
      } else {
        console.log('🔍 CreateJob: Creating new job...');
        const result = await addJob(jobData);
        console.log('🔍 CreateJob: Create result:', result);
        if (result.success) {
          toast.success('Job posted successfully!');
          navigate('/admin?tab=manage-posts');
        } else {
          toast.error(result.error || 'Failed to post job');
        }
      }
    } catch (error) {
      console.error('Error submitting job:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      company: '',
      location: '',
      type: 'Full-time',
      remote: false,
      skills: '',
      deadline: '',
      applyLink: '',
      description: '',
      salary: '',
      salaryCurrency: 'USD',
      salaryPeriod: 'yearly'
    });
    setIsEditing(false);
    setEditingJobId(null);
  };

  return (
    <div className="min-h-screen bg-[#fffffb] dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#fffff9] dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
            <h1 className="text-3xl font-bold text-white mb-2">Create New Job</h1>
            <p className="text-blue-100">Post a new job opportunity</p>
          </div>

          {/* Form */}
          {isSubmitting && <LoadingOverlay message="Creating job..." />}
          <form onSubmit={handleSubmit} className="p-8" noValidate>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Job Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Senior Software Engineer"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Company */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Company *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g., Tech Corp"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., New York, NY or Remote"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Job Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Job Type *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'Full-time' | 'Part-time' | 'Internship' })}
                    className="w-full px-4 py-3 border bg-[#fffff9] border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors appearance-none"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                {/* Remote Work */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Remote Work
                  </label>
                  <div className="flex items-center space-x-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.remote}
                        onChange={(e) => setFormData({ ...formData, remote: e.target.checked })}
                        className="w-4 h-4 bg-[#fffff9] text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 dark:bg-gray-700"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Remote position available</span>
                    </label>
                  </div>
                </div>

                {/* Required Skills */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Required Skills
                  </label>
                  <input
                    type="text"
                    value={formData.skills}
                    onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                    placeholder="e.g., React, Node.js, Python"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Separate skills with commas</p>
                </div>

              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Application Deadline */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Application Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Application Link */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Application Link *
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.applyLink}
                    onChange={(e) => setFormData({ ...formData, applyLink: e.target.value })}
                    placeholder="https://example.com/apply"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>


                {/* Salary Information */}
                <div>
                  {/* <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Salary Information
                  </label> */}
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Salary Amount
                      </label>
                      <input
                        type="number"
                        value={formData.salary}
                        onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                        placeholder="e.g., 50000"
                        className="w-full px-3 py-2 bg-[#fffff9] border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                          Currency
                        </label>
                        <select
                          value={formData.salaryCurrency}
                          onChange={(e) => setFormData({ ...formData, salaryCurrency: e.target.value })}
                          className="w-full px-3 py-2 bg-[#fffff9] border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        >
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                          <option value="INR">INR (₹)</option>
                          <option value="CAD">CAD</option>
                          <option value="AUD">AUD</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                          Period
                        </label>
                        <select
                          value={formData.salaryPeriod}
                          onChange={(e) => setFormData({ ...formData, salaryPeriod: e.target.value })}
                          className="w-full px-3 py-2 border bg-[#fffff9] border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        >
                          <option value="yearly">Yearly</option>
                          <option value="monthly">Monthly</option>
                          <option value="hourly">Hourly</option>
                        </select>
                      </div>
                    </div>


                  {/* Description */}
                  
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Description *
                      </label>
                      <textarea
                        required
                        rows={6}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe the job role, responsibilities, requirements, and what the candidate will be doing..."
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            

            {/* Submit Button */}
            <div className="mt-8 flex justify-end space-x-4">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin?tab=manage-posts')}
                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    {isEditing ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    <span>{isEditing ? 'Update Job' : 'Post Job'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateJob;
