import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  index: number;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon: Icon, title, description, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 "
      style={{
        background: 'var(--card-bg)',
      }}
      data-aos="fade-up"
      data-aos-delay={index * 100}
    >
      <div className="w-12 h-12 bg-black/90 rounded-lg flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-[rgb(253,196,47)]" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900  mb-2">{title}</h3>
      <p className="text-black ">{description}</p>
    </motion.div>
  );
};

export default FeatureCard;
