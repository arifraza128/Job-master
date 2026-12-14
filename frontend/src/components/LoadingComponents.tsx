import React from 'react';

// Loading Spinner Component
export const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({ 
  size = 'md', 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  return (
    <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 ${sizeClasses[size]} ${className}`}></div>
  );
};

// Skeleton Text Component
export const SkeletonText: React.FC<{ 
  lines?: number; 
  className?: string;
  width?: string;
}> = ({ 
  lines = 1, 
  className = '',
  width = 'w-full'
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className={`h-4 bg-gray-200  rounded animate-pulse ${width}`}
        ></div>
      ))}
    </div>
  );
};

// Skeleton Card Component
export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`bg-white  rounded-lg shadow-md border border-gray-200  p-6 ${className}`}>
      <div className="flex items-start space-x-4">
        <div className="h-12 w-12 bg-gray-200  rounded-lg animate-pulse"></div>
        <div className="flex-1 space-y-3">
          <div className="h-5 bg-gray-200  rounded animate-pulse w-3/4"></div>
          <div className="h-4 bg-gray-200  rounded animate-pulse w-1/2"></div>
          <div className="h-4 bg-gray-200  rounded animate-pulse w-full"></div>
          <div className="h-4 bg-gray-200  rounded animate-pulse w-2/3"></div>
        </div>
      </div>
    </div>
  );
};

// Skeleton Job Card Component
export const SkeletonJobCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`bg-white  rounded-2xl shadow-lg border border-gray-100  p-6 hover:shadow-xl transition-all duration-300 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 bg-gray-200  rounded-lg animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-5 bg-gray-200  rounded animate-pulse w-48"></div>
            <div className="h-4 bg-gray-200  rounded animate-pulse w-32"></div>
          </div>
        </div>
        <div className="h-6 w-16 bg-gray-200  rounded-full animate-pulse"></div>
      </div>
      
      <div className="space-y-3 mb-4">
        <div className="h-4 bg-gray-200  rounded animate-pulse w-full"></div>
        <div className="h-4 bg-gray-200  rounded animate-pulse w-3/4"></div>
        <div className="h-4 bg-gray-200  rounded animate-pulse w-1/2"></div>
      </div>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-6 w-20 bg-gray-200  rounded-full animate-pulse"></div>
        ))}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="h-4 w-24 bg-gray-200  rounded animate-pulse"></div>
          <div className="h-4 w-16 bg-gray-200  rounded animate-pulse"></div>
        </div>
        <div className="h-8 w-20 bg-gray-200  rounded-lg animate-pulse"></div>
      </div>
    </div>
  );
};

// Skeleton Table Component
export const SkeletonTable: React.FC<{ 
  rows?: number; 
  columns?: number;
  className?: string;
}> = ({ 
  rows = 5, 
  columns = 4,
  className = ''
}) => {
  return (
    <div className={`bg-white  rounded-lg shadow-md border border-gray-200  overflow-hidden ${className}`}>
      {/* Table Header */}
      <div className="bg-gray-50  px-6 py-3 border-b border-gray-200 ">
        <div className="flex space-x-4">
          {Array.from({ length: columns }).map((_, index) => (
            <div key={index} className="h-4 bg-gray-200  rounded animate-pulse flex-1"></div>
          ))}
        </div>
      </div>
      
      {/* Table Body */}
      <div className="divide-y divide-gray-200 ">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="px-6 py-4">
            <div className="flex space-x-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <div key={colIndex} className="h-4 bg-gray-200  rounded animate-pulse flex-1"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Skeleton Form Component
export const SkeletonForm: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`bg-white  rounded-lg shadow-lg border border-gray-200  p-6 ${className}`}>
      <div className="space-y-6">
        {/* Form Title */}
        <div className="h-8 bg-gray-200  rounded animate-pulse w-1/3"></div>
        
        {/* Form Fields */}
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <div className="h-4 bg-gray-200  rounded animate-pulse w-1/4"></div>
            <div className="h-10 bg-gray-200  rounded-lg animate-pulse w-full"></div>
          </div>
        ))}
        
        {/* Form Buttons */}
        <div className="flex space-x-4 pt-4">
          <div className="h-10 w-24 bg-gray-200  rounded-lg animate-pulse"></div>
          <div className="h-10 w-20 bg-gray-200  rounded-lg animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

// Skeleton Stats Card Component
export const SkeletonStatsCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`bg-white  rounded-lg shadow-md border border-gray-200  p-6 ${className}`}>
      <div className="flex items-center">
        <div className="h-12 w-12 bg-gray-200  rounded-lg animate-pulse"></div>
        <div className="ml-4 space-y-2">
          <div className="h-6 bg-gray-200  rounded animate-pulse w-16"></div>
          <div className="h-4 bg-gray-200  rounded animate-pulse w-24"></div>
        </div>
      </div>
    </div>
  );
};

// Skeleton Hero Section Component
export const SkeletonHeroSection: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`py-20 ${className}`}>
      <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-6">
          <div className="h-12 bg-gray-200  rounded animate-pulse w-3/4 mx-auto"></div>
          <div className="h-6 bg-gray-200  rounded animate-pulse w-1/2 mx-auto"></div>
          <div className="h-10 w-32 bg-gray-200  rounded-lg animate-pulse mx-auto"></div>
        </div>
      </div>
    </div>
  );
};

// Skeleton Feature Grid Component
export const SkeletonFeatureGrid: React.FC<{ 
  items?: number;
  className?: string;
}> = ({ 
  items = 3,
  className = ''
}) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 ${className}`}>
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="text-center space-y-4">
          <div className="h-16 w-16 bg-gray-200  rounded-lg animate-pulse mx-auto"></div>
          <div className="h-6 bg-gray-200  rounded animate-pulse w-3/4 mx-auto"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200  rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200  rounded animate-pulse w-2/3 mx-auto"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Loading Overlay Component
export const LoadingOverlay: React.FC<{ 
  message?: string;
  className?: string;
}> = ({ 
  message = 'Loading...',
  className = ''
}) => {
  return (
    <div className={`fixed top-0 left-0 right-0 bottom-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50 ${className}`}>
      <div className="bg-[#fffff9] rounded-lg p-6 shadow-xl">
        <div className="flex items-center space-x-3">
          <LoadingSpinner size="md" />
          <span className="text-gray-700">{message}</span>
        </div>
      </div>
    </div>
  );
};

// Page Loading Component
export const PageLoading: React.FC<{ 
  message?: string;
  className?: string;
}> = ({ 
  message = 'Loading...',
  className = ''
}) => {
  return (
    <div className={`min-h-screen bg-gray-50  flex items-center justify-center ${className}`}>
      <div className="text-center">
        <LoadingSpinner size="lg" className="mx-auto mb-4" />
        <p className="text-gray-600 ">{message}</p>
      </div>
    </div>
  );
};

