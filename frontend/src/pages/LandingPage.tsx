/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { Shield, Users, Zap, Lock, ArrowRight, CheckCircle, /* Linkedin, */ Mail, User, Mail as MailIcon, MessageSquare, Phone } from 'lucide-react';
import FeatureCard from '../components/FeatureCard';
import JobCard from '../components/JobCard';
import { SkeletonJobCard } from '../components/LoadingComponents';
import { useAuth } from '../contexts/AuthContext';
import Footer from '../components/Footer';
import { api } from '../services/api';

const LandingPage: React.FC = () => {
  const { jobs, isJobsLoading } = useAuth();
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
    });
  }, []);

  const handleContactInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContactForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitMessage('');

    // Client-side validation
    if (contactForm.name.trim().length < 2) {
      setSubmitStatus('error');
      setSubmitMessage('Name must be at least 2 characters long');
      setIsSubmitting(false);
      return;
    }

    if (contactForm.message.trim().length < 10) {
      setSubmitStatus('error');
      setSubmitMessage('Message must be at least 10 characters long');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await api.post('/contact/send', contactForm);

      // Handle successful response (even if structure is unexpected)
      if (response && (response.success === true || (response.data && response.data.success === true))) {
        setSubmitStatus('success');
        setSubmitMessage(response.data?.message || response.message || 'Message sent successfully!');
        setContactForm({ name: '', email: '', message: '' });
      } else {
        setSubmitStatus('error');
        setSubmitMessage(response.data?.message || response.data?.error || response.message || 'Failed to send message');
      }
    } catch (error: any) {
      console.error('Contact form error:', error);
      setSubmitStatus('error');

      // Handle different types of errors
      if (error.response) {
        // Server responded with error status
        setSubmitMessage(
          error.response.data?.message ||
          error.response.data?.error ||
          `Server error (${error.response.status}). Please try again later.`
        );
      } else if (error.request) {
        // Request was made but no response received
        setSubmitMessage('Unable to connect to server. Please check your internet connection and try again.');
      } else {
        // Something else happened
        setSubmitMessage('An unexpected error occurred. Please try again later.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const features = [
    {
      icon: Shield,
      title: 'Verified Jobs',
      description: 'Every job posting is verified by faculty to ensure authenticity and quality opportunities.'
    },
    {
      icon: Users,
      title: 'Faculty Curated',
      description: 'Our experienced faculty members personally review and approve all job postings.'
    },
    {
      icon: Zap,
      title: 'Easy Apply',
      description: 'Simple one-click application process that redirects you to the official job portal.'
    },
    {
      icon: Lock,
      title: 'Safe & Secure',
      description: 'Your data is protected with enterprise-grade security and privacy measures.'
    }
  ];

  /* const teamMembers = [
    {
      name: 'Dinesh A G',
      role: 'Mern Stack Developer',
      department: 'Computer Science',
      bio: 'Dinesh is a skilled MERN stack developer with hands-on experience in building dynamic, full-stack web applications. He focuses on creating seamless user experiences and delivering efficient, scalable solutions using modern JavaScript frameworks.',
      image: '/team/Dinesh.PNG',
      linkedin: 'https://www.linkedin.com/in/dinesh-a-g',
      email: 'agdinesh943@gmail.com',
      achievements: ['MERN Stack', 'React Expert', 'Node.js Developer']
    },
    {
      name: 'Shivanand Balli',
      role: 'Data Analyst',
      department: 'Computer Science',
      bio: 'Shivanand is a data-driven professional with expertise in statistical analysis, data visualization, and database management. He leverages analytical tools to extract insights and support evidence-based decision-making.',
      image: '/team/Shivanand.jpg',
      linkedin: 'https://www.linkedin.com/in/shivanand-balli-00458b290',
      email: 'shivanandballi264@gmail.com',
      achievements: ['Data Science', 'Python Expert', 'SQL Specialist']
    },
    {
      name: 'Arif Raza',
      role: 'Cloud Engineer',
      department: 'Computer Science',
      bio: 'Arif specializes in designing, deploying, and managing scalable cloud infrastructures. With strong expertise in cloud platforms and virtualization, he ensures secure, efficient, and high-performance solutions for modern enterprises.',
      image: '/team/Arif.jpg',
      linkedin: 'https://www.linkedin.com/in/arif-raza-496a89284',
      email: 'arif3raza@gmail.com',
      achievements: ['Cloud Architecture', 'AWS Certified', 'DevOps Expert']
    },
    {
      name: 'Aditya Kunal Bakshi',
      role: 'Business Analyst',
      department: 'Computer Science',
      bio: 'Aditya is a business analyst with expertise in bridging the gap between technology and business needs. He specializes in requirement gathering, process improvement, and delivering data-backed strategies to enhance organizational efficiency.',
      image: '/team/Aditya.jpg',
      linkedin: 'https://www.linkedin.com/in/aditya-kunal-bakshi-666268243',
      email: 'aditya.bakshi@university.edu',
      achievements: ['Business Analysis', 'Process Improvement', 'Strategic Planning']
    }

  ]; */



  return (
    <div className="min-h-screen bg-[#fffff9] ">
      <section id="hero" className="relative overflow-hidden py-20 min-h-screen">
        <div className="absolute inset-0 bg-[url('/LP-bg.png')] bg-cover bg-center "></div>
        <div className="relative max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8 text-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            data-aos="fade-up"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight"
              style={{ color: "rgb(253,196,47)" }}>
              Verified Jobs & Internships
              <span className="block text-yellow-50">
                No Fake Postings, Only Genuine Opportunities
              </span>
            </h1>
            <p className="text-xl mb-8 max-w-3xl mx-auto text-white">
              Your trusted platform for authentic job opportunities, curated by faculty and designed specifically for college students.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/signup"
                className="w-fit hover:text-[rgb(253,196,47)] py-1.5 px-3 rounded-md font-semibold transition-all duration-300 flex items-center justify-center space-x-1 shadow-lg hover:shadow-xl transform backdrop-blur-md border border-white/20 relative overflow-hidden group bg-gradient-to-r from-indigo-600/90 to-blue-600/90 hover:from-indigo-700 hover:to-blue-700 text-white"
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)'
                }}
              >
                <span className="relative z-10">Get Started</span>
                <ArrowRight className="w-4 h-4 group-hover:text-[rgb(253,196,47)] relative z-10 text-white" />
              </Link>
              <Link
                to="/login"
                className="border-2 rounded-lg font-semibold text-lg transition-all duration-300 px-8 py-4"
                style={{
                  borderColor: "rgb(253,196,47)",
                  color: "rgb(253,196,47)"
                }}
              >
                Login
              </Link>
            </div>
          </motion.div>
        </div>
      </section>


      {/* Why Choose Us Section */}
      <section className="py-20 bg-white ">
        <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900  mb-4">
              Why Choose <span className='text-[rgb(244,187,58)]'>Job Master ?</span>
            </h2>
            <p className="text-xl text-black  max-w-2xl mx-auto">
              We provide a secure and reliable platform for students to find genuine career opportunities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} {...feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Latest Opportunities Section */}
      <section id="opportunities" className="py-12 bg-gray-50 ">
        <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8" data-aos="fade-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900  mb-4">
              Latest Opportunities
            </h2>
            <div className="max-w-4xl mx-auto">
              <p className="text-xl text-black  mb-6 leading-relaxed">
                Discover the newest verified job postings and internships from top companies.
              </p>
              <p className="text-lg text-black  mb-4 leading-relaxed">
                Whether you're seeking your first internship, aiming for a dream job, or looking to gain industry-recognized experience, our platform ensures every listing is authentic and curated for students like you.
              </p>
              <p className="text-lg text-black  font-medium leading-relaxed">
                Your career journey starts here—find, apply, and grow with opportunities that truly matter.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isJobsLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <SkeletonJobCard key={index} />
              ))
            ) : (
              jobs.slice(0, 6).map((job, index) => (
                <JobCard key={job.id} job={job} index={index} />
              ))
            )}
          </div>
          <div className="text-center mt-8" data-aos="fade-up">
            <Link
              to="/signup"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-full font-bold text-black bg-gradient-to-r from-yellow-400 to-orange-500 shadow-md hover:shadow-lg transition-all duration-300 hover:scale-125"

              style={{
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)'
              }}
            >
              <span className="relative z-10">Explore</span>
              <ArrowRight className="w-4 h-4 relative z-10 text-blac" />
            </Link>
          </div>
        </div>
      </section>


      {/* About Section */}
      <section id="about" className="py-20 bg-white ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900  mb-4">
              About Job Master
            </h2>
            <p className="text-xl text-black  max-w-3xl mx-auto">
              We are dedicated to connecting college students with authentic job opportunities through our faculty-verified platform.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div data-aos="fade-up">
              <h3 className="text-2xl font-bold text-black  mb-6">
                Our Mission
              </h3>
              <p className="text-black  mb-6 leading-relaxed">
                Job Master was created to eliminate the uncertainty and risk associated with online job searching.
                We believe every student deserves access to genuine opportunities that can kickstart their career.
              </p>
              <p className="text-black  leading-relaxed">
                By partnering with faculty members and educational institutions, we ensure that every job posting
                meets our high standards for authenticity and quality.
              </p>
            </div>
            <div className="bg-[#ffffd7] rounded-2xl p-8 text-black" data-aos="fade-up">
              <h4 className="text-xl font-bold mb-4">Why Trust Us?</h4>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>Faculty-verified job postings</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>No fake or scam opportunities</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>Direct connection to official portals</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>Secure and privacy-focused</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

      </section>

      {/* Team Section */}
      {/* <section className="py-20 bg-white ">
        <div className="max-w-7xl xl:max-w-8xl 2xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-3xl md:text-4xl font-bold text-black  mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-black  max-w-3xl mx-auto">
              The dedicated professionals behind Job Master, working tirelessly to connect students with their dream careers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                data-aos="fade-up"
                data-aos-delay={index * 100}
                className="bg-[#fffff9]  rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100  group"
              > */}
                {/* Profile Image */}
                {/* <div className="relative mb-6">
                  <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-white  shadow-lg group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div> */}
                  {/* <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <Award className="w-4 h-4 text-white" />
                  </div> */}
                {/* </div> */}

                {/* Member Info */}
                {/* <div className="text-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900  mb-1">
                    {member.name}
                  </h3>
                  <p className="text-[rgb(255,186,57)]  font-bold text-sm mb-2">
                    {member.role}
                  </p>
                  <p className="text-black font-semibold  text-sm">
                    {member.department}
                  </p>
                </div> */}

                {/* Bio */}
                {/* <p className="text-black  text-center text-base leading-relaxed mb-4 line-clamp-4">
                  {member.bio}
                </p> */}

                {/* Achievements */}
                {/* <div className="mb-4">
                  <div className="flex flex-wrap gap-1 justify-center">
                    {member.achievements.map((achievement, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-100  text-blue-700  text-xs rounded-full"
                      >
                        {achievement}
                      </span>
                    ))}
                  </div>
                </div> */}

                {/* Social Links */}
                {/* <div className="flex justify-center space-x-3">
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center transition-colors duration-200"
                    aria-label={`${member.name} LinkedIn`}
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:${member.email}`}
                    className="w-8 h-8 bg-gray-600 hover:bg-gray-700 text-white rounded-full flex items-center justify-center transition-colors duration-200"
                    aria-label={`Email ${member.name}`}
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div> */}

          {/* Team Stats */}
          {/* <div className="mt-16" data-aos="fade-up">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-white rounded-full border-0 hover:border-2 hover:border-[rgb(255,186,24)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(255,186,24)]">100+</div>
                  <div className="text-base text-black font-bold">Students</div>
                </div> */}
                {/* <div className="text-black font-medium">Students Registered</div> */}
              {/* </div>
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-white rounded-full border-0 hover:border-2 hover:border-[rgb(229,57,53)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(229,57,53)]">200+</div>
                  <div className="text-base text-black font-bold">Jobs</div>
                </div> */}
                {/* <div className="text-black font-medium">Jobs Posted</div> */}
              {/* </div>
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-white rounded-full shadow-lg border-0 hover:border-2 hover:border-[rgb(25,118,210)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(25,118,210)]">20+</div>
                  <div className="text-base  text-black font-bold">Placements</div>
                </div> */}
                {/* <div className="text-black font-medium">Successful Placements</div> */}
              {/* </div>
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-white rounded-full shadow-lg border-0 hover:border-2 hover:border-[rgb(0,191,165)] hover:shadow-xl hover:scale-110 transition-all duration-300 flex flex-col items-center justify-center mb-3" style={{ boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)' }}>
                  <div className="text-3xl font-bold text-[rgb(0,191,165)]">5+</div>
                  <div className="text-base text-black font-bold">Companies</div>
                </div> */}
                {/* <div className="text-black font-medium">Partner Companies</div> */}
              {/* </div>
            </div>
          </div>
        </div>
      </section> */}

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-[url('/contact-bg.jpg')] bg-cover bg-center ">
        <div className="max-w-4xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12" data-aos="fade-up">
            <h2 className="text-3xl text-white md:text-4xl font-bold   mb-4">
              <span className='text-[rgb(255,186,24)]'>Contact</span> Us
            </h2>
            <p className="text-xl text-white  max-w-2xl mx-auto">
              Have questions or need support ? We're here to help you succeed in your career journey.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 ">
            <div className='rounded-xl p-6 /30 backdrop-blur-sm border border-white/20 shadow-2xl'>
              <div data-aos="fade-right">
                <h3 className="text-xl font-semibold text-white  mb-4">Contact <span className='text-[rgb(255,186,24)]'>Information</span></h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10  rounded-lg flex items-center justify-center">
                      <Mail className="w-5 h-5 text-[rgb(255,186,24)] " />
                    </div>
                    <div>
                      <p className="font-medium text-white ">Email</p>
                      <p className="text-gray-300 ">jobmaster.2005@gmail.com</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10  rounded-lg flex items-center justify-center">
                      <Phone className="w-5 h-5 text-[rgb(255,186,24)] " />
                    </div>
                    <div>
                      <p className="font-medium text-white ">Phone</p>
                      <p className="text-gray-300 ">+91 9000000001</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10  rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-[rgb(255,186,24)] " />
                    </div>
                    <div>
                      <p className="font-medium text-white ">Support Hours</p>
                      <p className="text-gray-300 ">Mon-Fri: 9AM-6PM EST</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="rounded-xl p-6 /30 backdrop-blur-sm border border-white/20 shadow-2xl"
              data-aos="fade-left"
            >
              <h3 className="text-xl font-semibold text-white  mb-4">Quick <span className='text-yellow-400'>Message</span></h3>

              {/* Status Messages */}
              {submitStatus === 'success' && (
                <div className="mb-4 p-3 bg-green-500/20 border border-green-500/30 rounded-lg text-green-100 text-sm">
                  {submitMessage}
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-100 text-sm">
                  {submitMessage}
                </div>
              )}

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-yellow-300 w-5 h-5" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={contactForm.name}
                    onChange={handleContactInputChange}
                    required
                    className="w-full bg-transparent pl-12 pr-4 py-3 rounded-lg border border-gray-300/30 /50 text-yellow-300  focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-white"
                  />
                </div>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-yellow-300 w-5 h-5" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    value={contactForm.email}
                    onChange={handleContactInputChange}
                    required
                    className="w-full bg-transparent pl-12 pr-4 py-3 rounded-lg border border-gray-300/30 /50 text-yellow-300  focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-white"
                  />
                </div>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-4 text-yellow-300 w-5 h-5" />
                  <textarea
                    name="message"
                    placeholder="Your Message"
                    rows={4}
                    value={contactForm.message}
                    onChange={handleContactInputChange}
                    required
                    className="w-full bg-transparent pl-12 pr-4 py-3 rounded-lg border border-gray-300/30 /50 text-yellow-300  focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none placeholder:text-white"
                  ></textarea>
                  <div className="text-right text-sm mt-1">
                    <span className={`${contactForm.message.length < 10 ? 'text-red-400' : 'text-green-400'}`}>
                      {contactForm.message.length}/1000 characters (min: 10)
                    </span>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-transparent border border-gray-300/30 /50  focus:ring-2 focus:ring-blue-500 focus:border-transparent py-3 px-6 rounded-lg font-semibold transition-all duration-200 transform text-[rgb(255,197,60)] hover:bg-[rgb(255,197,60)] hover:text-black hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[#fffff9] ">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-900 ">
          <motion.div
            data-aos="fade-up"
            data-aos-delay="200"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Start Your Career Journey?
            </h2>
            <p className="text-xl mb-8 text-black ">
              Join thousands of students who have found their dream opportunities through our platform
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup" className="w-fit py-1.5 px-3 rounded-md font-semibold transition-all duration-300 flex items-center space-x-1 shadow-lg hover:shadow-xl transform backdrop-blur-md border border-white/20 relative overflow-hidden group bg-gradient-to-r from-indigo-600/90 to-blue-600/90 hover:from-indigo-700 hover:to-blue-700 text-white hover:text-[rgb(244,187,58)]">
                <span className="relative z-10">Create Account</span>
                <ArrowRight className="w-4 h-4 relative z-10 text-white group-hover:text-[rgb(244,187,58)]" />
              </Link>
              <Link to="/login" className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-[rgb(244,187,58)]     font-semibold py-3 px-8 rounded-lg transition-all duration-300">
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <div id="footer">
        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;
