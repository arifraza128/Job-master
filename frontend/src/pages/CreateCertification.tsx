import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { LoadingOverlay } from '../components/LoadingComponents';

interface CertificationFormData {
  title: string;
  provider: string;
  type: 'technical' | 'professional' | 'academic' | 'industry' | 'skill-based';
  duration: string;
  cost: string;
  description: string;
  applicationLink: string;
}

const CreateCertification: React.FC = () => {
  const navigate = useNavigate();
  const { addCertification } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<CertificationFormData>({
    title: '',
    provider: '',
    type: 'technical',
    duration: '',
    cost: '',
    description: '',
    applicationLink: ''
  });

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Certification title is required');
      return false;
    }
    if (!formData.provider.trim()) {
      toast.error('Provider/Organization is required');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return false;
    }
    if (!formData.applicationLink.trim()) {
      toast.error('Application link is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      console.log('🔍 CreateCertification: Starting form submission...');
      console.log('🔍 CreateCertification: Certification data:', formData);
      
      const certificationData = {
        title: formData.title.trim(),
        provider: formData.provider.trim(),
        type: formData.type,
        duration: formData.duration.trim(),
        cost: formData.cost.trim(),
        description: formData.description.trim(),
        applicationLink: formData.applicationLink.trim()
      };

      console.log('🔍 CreateCertification: Prepared certification data:', certificationData);
      
      const result = await addCertification(certificationData);
      console.log('🔍 CreateCertification: Create result:', result);
      
      if (result.success) {
        toast.success('Certification created successfully!');
        // Wait a moment for the data to be refreshed, then navigate
        setTimeout(() => {
          navigate('/admin?tab=manage-posts');
        }, 500);
      } else {
        toast.error(result.error || 'Failed to create certification');
      }
    } catch (error) {
      console.error('Error creating certification:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      provider: '',
      type: 'technical',
      duration: '',
      cost: '',
      description: '',
      applicationLink: ''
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
            <h1 className="text-3xl font-bold text-white mb-2">Create New Certification</h1>
            <p className="text-blue-100">Post a new certification opportunity</p>
          </div>

          {/* Form */}
          {isSubmitting && <LoadingOverlay message="Creating certification..." />}
          <form onSubmit={handleSubmit} className="p-8" noValidate>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Certification Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Certification Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Advanced Web Development"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Provider/Organization */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Provider/Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.provider}
                    onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                    placeholder="e.g., Microsoft, Google, AWS"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Certification Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Certification Type *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'technical' | 'professional' | 'academic' | 'industry' | 'skill-based' })}
                    className="w-full px-4 py-3 bg-[#fffff9] border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors appearance-none"
                  >
                    <option value="technical">Technical</option>
                    <option value="professional">Professional</option>
                    <option value="academic">Academic</option>
                    <option value="industry">Industry</option>
                    <option value="skill-based">Skill-based</option>
                  </select>
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 3 months, 6 weeks"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>

                {/* Cost */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Cost
                  </label>
                  <input
                    type="text"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    placeholder="e.g., $299, Free, $50/month"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#fffff9] dark:bg-gray-700 dark:text-white transition-colors"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Application Link */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Application Link *
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.applicationLink}
                    onChange={(e) => setFormData({ ...formData, applicationLink: e.target.value })}
                    placeholder="https://example.com/certification/apply"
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
                    placeholder="Provide a brief description of the certification program..."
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
                    <span>Create Certification</span>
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

export default CreateCertification;
