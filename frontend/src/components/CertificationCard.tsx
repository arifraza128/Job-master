/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink, Building, Clock, IndianRupee, ScrollText  } from 'lucide-react';
import toast from 'react-hot-toast';

export interface Certification {
  id: string;
  title: string;
  provider: string;
  type: 'technical' | 'professional' | 'academic' | 'industry' | 'skill-based';
  duration: string;
  cost: string;
  description: string;
  applicationLink: string;
  postedBy?: string;
  postedAt?: Date;
}

interface CertificationCardProps {
  certification: Certification;
  index?: number;
}

const CertificationCard: React.FC<CertificationCardProps> = ({ certification, index = 0 }) => {
  // Safety check for certification prop
  if (!certification) {
    console.log('🔍 CertificationCard: certification prop is null/undefined');
    return null;
  }

  console.log('🔍 CertificationCard: certification data:', certification);

  // Get certification type color
  // const getCertificationTypeColor = (type: string) => {
  //   switch (type) {
  //     case 'technical':
  //       return 'bg-blue-100 bg-blue-900 text-blue-700 text-blue-200';
  //     case 'professional':
  //       return 'bg-green-100 bg-green-900 text-green-700 text-green-200';
  //     case 'academic':
  //       return 'bg-purple-100 bg-purple-900 text-purple-700 text-purple-200';
  //     case 'industry':
  //       return 'bg-orange-100 bg-orange-900 text-orange-700 text-orange-200';
  //     case 'skill-based':
  //       return 'bg-pink-100 bg-pink-900 text-pink-700 text-pink-200';
  //     default:
  //       return 'bg-gray-100 bg-gray-700 text-gray-700 text-gray-300';
  //   }
  // };

  const handleApply = () => {
    // Check if it's a URL or email/phone
    if (certification.applicationLink.startsWith('http://') || certification.applicationLink.startsWith('https://')) {
      window.open(certification.applicationLink, '_blank');
    } else if (certification.applicationLink.includes('@')) {
      // Email address
      window.open(`mailto:${certification.applicationLink}`, '_blank');
    } else if (certification.applicationLink.includes('+') || certification.applicationLink.replace(/\D/g, '').length >= 10) {
      // Phone number
      window.open(`tel:${certification.applicationLink}`, '_blank');
    } else {
      // Other text - just copy to clipboard
      navigator.clipboard.writeText(certification.applicationLink);
      toast.success('Application link copied to clipboard!');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className=" rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700 overflow-hidden h-full flex flex-col"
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
              {certification.title || 'Untitled Certification'}
            </h3>
            <div className="flex items-center space-x-2 text-black mb-2">
              <Building className="w-4 h-4 flex-shrink-0 text-black" />
              <span className="font-medium truncate">{certification.provider || 'Unknown Provider'}</span>
            </div>
          </div>
          <div className="ml-3 p-2.5 rounded-xl  border-blue-800/50 flex-shrink-0">
            <Award className="w-5 h-5 text-black" />
          </div>
        </div>

        {/* Certification Type Badge */}
        <div className="mb-3 flex items-center justify-between">
          <span className={`inline-flex items-center px-0 py-1.5 rounded-full text-xs font-semibold`}>
            <ScrollText className="mr-2 w-4 h-4 text-black" />
            {certification.type ? certification.type.charAt(0).toUpperCase() + certification.type.slice(1) : 'Certification'}
          </span>
          
          {/* Duration Badge */}
          <span className="inline-flex items-center text-xs font-semibold text-black">
            <Clock className="w-4 h-4 mr-1 text-black" />
            {certification.duration || 'Duration not specified'}
          </span>
        </div>

        {/* Cost */}
        <div className="mb-3">
          <div className="flex items-center space-x-2 text-sm text-black">
            <IndianRupee className="w-4 h-4 flex-shrink-0 text-black" />
            <div className="min-w-0">
              <span className="whitespace-nowrap">
                 {certification.cost || 'Free'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="px-4 pb-3">
        <p className="text-black text-sm leading-relaxed line-clamp-3">
          {certification.description || 'No description available'}
        </p>
      </div>

      {/* Apply Button */}
      <div className="px-4 pb-4 mt-auto">
        {/* <button
          onClick={handleApply}
          className="w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 backdrop-blur-md border border-white/20 relative overflow-hidden group bg-gradient-to-r from-blue-600/90 to-purple-600/90 hover:from-blue-700 hover:to-purple-700 text-white hover:shadow-xl hover:-translate-y-0.5"
          style={{
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)'
          }}
        > */}
        <button
            onClick={handleApply}
            className="w-fit py-1.5 px-3 rounded-md font-semibold transition-all duration-300 flex items-center justify-center space-x-1 shadow-lg hover:shadow-xl transform backdrop-blur-md border border-white/20 relative overflow-hidden group bg-gradient-to-r from-indigo-600/90 to-blue-600/90 hover:from-indigo-700 hover:to-blue-700 text-white hover:shadow-xl"
            style={{
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)'
            }}
            >
          
          <span className="relative z-10">Apply Now</span>
          <ExternalLink className="w-4 h-4 relative z-10 text-white" />
        </button>
      </div>
    </motion.div>
  );
};

export default CertificationCard;
