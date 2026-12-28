import React from 'react';

const SimpleFooter: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-transparent border-gray-200">
      <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="text-center">
          <p className="text-sm text-black">
            © {currentYear} Job Master. All rights reserved.
          </p>
          <div className="mt-2 flex justify-center space-x-6 text-xs text-black">
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Service</span>
            <span>•</span>
            <span>Help</span>
            <span>•</span>
            <span>Contact Us</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SimpleFooter;
