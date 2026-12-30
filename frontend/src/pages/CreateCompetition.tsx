import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { LoadingOverlay } from '../components/LoadingComponents';

interface CompetitionFormData {
  title: string;
  type: 'hackathon' | 'ideathon' | 'competition';
  organizingBy: string;
  deadline: string;
  maxParticipants: string;
  prizePool: string;
  description: string;
  registrationLink: string;
}

const CreateCompetition: React.FC = () => {
  const navigate = useNavigate();
  const { addCompetition } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<CompetitionFormData>({
    title: '',
    type: 'hackathon',
    organizingBy: '',
    deadline: '',
    maxParticipants: '',
    prizePool: '',
    description: '',
    registrationLink: ''
  });

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Competition title is required');
      return false;
    }
    if (!formData.organizingBy.trim()) {
      toast.error('Organizing by is required');
      return false;
    }
    if (!formData.deadline) {
      toast.error('Deadline is required');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Competition description is required');
      return false;
    }
    if (!formData.registrationLink.trim()) {
      toast.error('Registration link is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      console.log('🔍 CreateCompetition: Starting form submission...');
      console.log('🔍 CreateCompetition: Competition data:', formData);
      
      const competitionData = {
        title: formData.title.trim(),
        type: formData.type,
        organizingBy: formData.organizingBy.trim(),
        deadline: formData.deadline,
        maxParticipants: formData.maxParticipants || 'Unlimited',
        prizePool: formData.prizePool.trim(),
        description: formData.description.trim(),
        registrationLink: formData.registrationLink.trim()
      };

      console.log('🔍 CreateCompetition: Prepared competition data:', competitionData);
      
      const result = await addCompetition(competitionData);
      console.log('🔍 CreateCompetition: Create result:', result);
      
      if (result.success) {
        toast.success('Competition created successfully!');
        // Wait a moment for the data to be refreshed, then navigate
        setTimeout(() => {
          navigate('/admin?tab=manage-posts');
        }, 500);
      } else {
        toast.error(result.error || 'Failed to create competition');
      }
    } catch (error) {
      console.error('Error creating competition:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      type: 'hackathon',
      organizingBy: '',
      deadline: '',
      maxParticipants: '',
      prizePool: '',
      description: '',
      registrationLink: ''
    });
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
            <h1 className="text-3xl font-bold text-white mb-2">Create New Competition</h1>
            <p className="text-blue-100">Post a new competition opportunity</p>
          </div>

          {/* Form */}
          {isSubmitting && <LoadingOverlay message="Creating competition..." />}
          <form onSubmit={handleSubmit} className="p-8" noValidate>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Competition Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Competition Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., National Hackathon"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Competition Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Competition Type *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'hackathon' | 'ideathon' | 'competition' })}
                    className="w-full px-4 py-3 bg-[#fffff9] border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors appearance-none"
                  >
                    <option value="hackathon">Hackathon</option>
                    <option value="ideathon">Ideathon</option>
                    <option value="competition">Competition</option>
                  </select>
                </div>

                {/* Organizing By */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Organizing By *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.organizingBy}
                    onChange={(e) => setFormData({ ...formData, organizingBy: e.target.value })}
                    placeholder="e.g., University, Company"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Deadline */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Max Participants */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Max Participants
                  </label>
                  <input
                    type="number"
                    value={formData.maxParticipants}
                    onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                    placeholder="e.g., 100"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Prize Pool */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Prize Pool
                  </label>
                  <input
                    type="text"
                    value={formData.prizePool}
                    onChange={(e) => setFormData({ ...formData, prizePool: e.target.value })}
                    placeholder="e.g., $10,000"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Registration Link */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Registration Link *
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.registrationLink}
                    onChange={(e) => setFormData({ ...formData, registrationLink: e.target.value })}
                    placeholder="https://example.com/register"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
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
                    placeholder="Describe the competition..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors resize-none"
                  />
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
                    <Save className="w-5 h-5" />
                    <span>Create Competition</span>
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

export default CreateCompetition;
