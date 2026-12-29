const User = require('../models/User');
const Job = require('../models/Job');
const Competition = require('../models/Competition');
const Certification = require('../models/Certification');
const Event = require('../models/Event');
const ProblemStatement = require('../models/ProblemStatement');

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
const dateStringDaysFromNow = (days) => daysFromNow(days).toISOString().split('T')[0];

async function getOrCreateSeedAdmin() {
  let admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    admin = await User.findOne({ email: 'placement.admin@jobmaster.edu' });
  }
  if (!admin) {
    admin = await User.create({
      name: 'Placement Cell Admin',
      email: 'placement.admin@jobmaster.edu',
      password: 'AdminSeed@2026',
      role: 'admin',
      department: 'Computer Science',
      facultyId: 'FAC-SEED-001',
      emailVerified: true,
      isActive: true,
    });
  }
  return admin;
}

async function seedInitialData() {
  try {
    const admin = await getOrCreateSeedAdmin();

    // 1. Seed 10 realistic Jobs (idempotent by title + company, works even if user already added 1 job)
    const sampleJobs = [
      {
        title: 'Cloud & DevOps Engineer Intern',
        company: 'FinacPlus Technologies',
        location: 'Bangalore, India',
        type: 'Internship',
        remote: false,
        skills: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'Linux', 'CI/CD'],
        deadline: daysFromNow(30),
        applyLink: 'https://careers.finacplus.com/devops-intern',
        description:
          'Work with our SRE and Cloud Infrastructure team to automate AWS deployments using Terraform, containerize microservices with Docker and Kubernetes, and build observability dashboards with Prometheus and Grafana.',
        requirements: 'Final-year B.Tech/M.Tech student with hands-on Linux, Git, Docker, and cloud fundamentals.',
        benefits: 'Stipend INR 50,000/month, PPO opportunity, mentorship from senior SREs.',
        salary: { min: 50000, max: 50000, currency: 'INR', period: 'monthly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Software Development Engineer (Full-Stack)',
        company: 'Atlassian India',
        location: 'Bengaluru / Hybrid',
        type: 'Full-time',
        remote: true,
        skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'REST APIs', 'AWS'],
        deadline: daysFromNow(40),
        applyLink: 'https://www.atlassian.com/company/careers',
        description:
          'Design and build scalable web applications used by millions of developers worldwide. Collaborate across product, design, and platform teams to deliver high-reliability React and Node.js services.',
        requirements: 'B.E./B.Tech in CS/IT, strong DSA, React/TypeScript, and backend API design.',
        benefits: 'Competitive CTC, hybrid flexibility, learning budget, health insurance.',
        salary: { min: 1800000, max: 2400000, currency: 'INR', period: 'yearly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'AI / Machine Learning Engineer',
        company: 'Sarvam AI',
        location: 'Bengaluru, India',
        type: 'Full-time',
        remote: false,
        skills: ['Python', 'FastAPI', 'scikit-learn', 'PyTorch', 'NLP', 'MLOps'],
        deadline: daysFromNow(25),
        applyLink: 'https://www.sarvam.ai/careers',
        description:
          'Build production NLP and Gen AI inference pipelines, evaluate model calibration and latency, and deploy Python FastAPI microservices on cloud infrastructure.',
        requirements: 'Strong Python, ML evaluation metrics (ROC-AUC, F1, calibration), and REST API experience.',
        benefits: 'Equity, high-impact AI research & production engineering.',
        salary: { min: 1600000, max: 2200000, currency: 'INR', period: 'yearly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Data Science & Analytics Intern',
        company: 'Razorpay',
        location: 'Remote',
        type: 'Internship',
        remote: true,
        skills: ['Python', 'SQL', 'Pandas', 'Power BI', 'Statistics', 'Machine Learning'],
        deadline: daysFromNow(20),
        applyLink: 'https://razorpay.com/jobs/',
        description:
          'Analyze payment fraud patterns, build predictive scoring models, and create executive KPI dashboards to improve transaction conversion rates.',
        requirements: 'Strong SQL, Python (pandas, numpy), and data visualization skills.',
        benefits: 'Stipend INR 45,000/month, remote-friendly, pre-placement interview.',
        salary: { min: 45000, max: 45000, currency: 'INR', period: 'monthly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Backend Engineer (Node.js & MongoDB)',
        company: 'Zoho Corporation',
        location: 'Chennai, India',
        type: 'Full-time',
        remote: false,
        skills: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Microservices', 'JWT'],
        deadline: daysFromNow(35),
        applyLink: 'https://www.zoho.com/careers/',
        description:
          'Architect secure multi-tenant REST APIs, optimize MongoDB aggregation queries and indexing, and maintain zero-downtime deployments.',
        requirements: 'Proficiency in Node.js, Express, MongoDB, authentication, and system design basics.',
        benefits: 'Comprehensive health coverage, campus facilities, annual bonus.',
        salary: { min: 1000000, max: 1400000, currency: 'INR', period: 'yearly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Cybersecurity & Cloud Security Analyst',
        company: 'CrowdStrike',
        location: 'Pune / Remote',
        type: 'Full-time',
        remote: true,
        skills: ['Cloud Security', 'AWS IAM', 'Python', 'SIEM', 'OWASP', 'Networking'],
        deadline: daysFromNow(45),
        applyLink: 'https://www.crowdstrike.com/careers/',
        description:
          'Monitor cloud workloads, detect phishing and malicious URLs, perform API security assessments, and automate threat response playbooks.',
        requirements: 'Knowledge of OWASP Top 10, AWS security groups, IAM, and Python scripting.',
        benefits: 'Remote work stipend, certification reimbursement, stock options.',
        salary: { min: 1400000, max: 1900000, currency: 'INR', period: 'yearly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Frontend Developer (React & Tailwind)',
        company: 'Swiggy',
        location: 'Bengaluru, India',
        type: 'Full-time',
        remote: true,
        skills: ['React', 'JavaScript', 'Tailwind CSS', 'Vite', 'Redux', 'Web Performance'],
        deadline: daysFromNow(27),
        applyLink: 'https://careers.swiggy.com/',
        description:
          'Craft lightning-fast consumer web experiences with React, TypeScript, and modern CSS. Optimize Core Web Vitals and collaborate closely with UX designers.',
        requirements: 'Strong React hooks, state management, responsive design, and REST integration.',
        benefits: 'Remote-first policy, wellness benefits, meal credits.',
        salary: { min: 1300000, max: 1800000, currency: 'INR', period: 'yearly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Site Reliability Engineer (SRE)',
        company: 'Postman',
        location: 'Bengaluru / Hybrid',
        type: 'Full-time',
        remote: true,
        skills: ['AWS', 'Kubernetes', 'Terraform', 'Prometheus', 'Grafana', 'Go'],
        deadline: daysFromNow(33),
        applyLink: 'https://www.postman.com/company/careers/',
        description:
          'Ensure 99.99% uptime for globally distributed API infrastructure. Build Infrastructure-as-Code modules, automate incident recovery, and tune container scaling.',
        requirements: 'Experience with Linux, AWS ECS/EKS, Terraform, and observability tools.',
        benefits: 'Global team culture, home office setup grant, equity.',
        salary: { min: 1700000, max: 2300000, currency: 'INR', period: 'yearly' },
        experience: 'Mid Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Generative AI & Prompt Engineering Intern',
        company: 'Krutrim AI',
        location: 'Hyderabad, India',
        type: 'Internship',
        remote: false,
        skills: ['Python', 'Gemini API', 'Prompt Engineering', 'RAG', 'FastAPI', 'Evaluation'],
        deadline: daysFromNow(24),
        applyLink: 'https://www.olakrutrim.com/careers',
        description:
          'Design grounded prompt templates, build LLM evaluation benchmarks to minimize hallucinations, and integrate Gen AI assistants into production apps.',
        requirements: 'Hands-on experience with LLM APIs, structured JSON prompting, and Python.',
        benefits: 'Stipend INR 40,000/month, GPU compute access, PPO track.',
        salary: { min: 40000, max: 40000, currency: 'INR', period: 'monthly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'QA Automation & API Test Engineer',
        company: 'Freshworks',
        location: 'Chennai / Hybrid',
        type: 'Part-time',
        remote: true,
        skills: ['Playwright', 'Pytest', 'Postman', 'CI/CD', 'JavaScript', 'API Testing'],
        deadline: daysFromNow(29),
        applyLink: 'https://www.freshworks.com/company/careers/',
        description:
          'Write automated end-to-end frontend tests, REST API contract tests, and security regression suites integrated into CI/CD pipelines.',
        requirements: 'Familiarity with API testing, test case design, and JavaScript/Python automation.',
        benefits: 'Flexible hours, mentorship, conversion to full-time SDET.',
        salary: { min: 35000, max: 50000, currency: 'INR', period: 'monthly' },
        experience: 'Entry Level',
        postedBy: admin._id,
        isVerified: true,
      },
    ];

    let jobsAdded = 0;
    for (const job of sampleJobs) {
      const exists = await Job.exists({ title: job.title, company: job.company });
      if (!exists) {
        await Job.create(job);
        jobsAdded++;
      }
    }
    if (jobsAdded > 0) console.log(`✅ Seeded ${jobsAdded} sample Jobs`);

    // 2. Seed 4 Competitions / Hackathons
    const sampleCompetitions = [
      {
        title: 'Smart India Hackathon 2026',
        type: 'hackathon',
        organizingBy: 'Ministry of Education & AICTE',
        deadline: daysFromNow(28),
        maxParticipants: '6 per team',
        prizePool: 'INR 1,00,000 per problem statement',
        description:
          "India's premier 36-hour national hackathon solving real-world governance, AI, cybersecurity, and smart education problem statements.",
        registrationLink: 'https://www.sih.gov.in/',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'AWS Cloud & Gen AI Builders Hackathon',
        type: 'hackathon',
        organizingBy: 'AWS Student Community India',
        deadline: daysFromNow(22),
        maxParticipants: '4 per team',
        prizePool: 'INR 2,50,000 + AWS Credits',
        description:
          'Build and deploy a production-ready Gen AI or MLOps application on AWS ECS, Lambda, or Bedrock with Infrastructure as Code (Terraform).',
        registrationLink: 'https://aws.amazon.com/events/',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'FinTech & Fraud Prevention Ideathon',
        type: 'ideathon',
        organizingBy: 'NASSCOM FutureSkills',
        deadline: daysFromNow(18),
        maxParticipants: '3 per team',
        prizePool: 'INR 75,000 + Incubation Support',
        description:
          'Pitch innovative AI/ML solutions for detecting recruitment scams, phishing URLs, and digital payment fraud.',
        registrationLink: 'https://futureskillsprime.in/',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'National Full-Stack Coding Championship',
        type: 'competition',
        organizingBy: 'HackerEarth & Campus Partners',
        deadline: daysFromNow(32),
        maxParticipants: 'Individual',
        prizePool: 'INR 1,50,000 + Fast-Track Interviews',
        description:
          'Three-round algorithmic and full-stack engineering contest testing DSA, REST API design, and SQL/NoSQL optimization.',
        registrationLink: 'https://www.hackerearth.com/challenges/',
        postedBy: admin._id,
        isVerified: true,
      },
    ];

    let compsAdded = 0;
    for (const comp of sampleCompetitions) {
      const exists = await Competition.exists({ title: comp.title });
      if (!exists) {
        await Competition.create(comp);
        compsAdded++;
      }
    }
    if (compsAdded > 0) console.log(`✅ Seeded ${compsAdded} sample Competitions`);

    // 3. Seed 4 Certifications
    const sampleCertifications = [
      {
        title: 'AWS Certified Cloud Practitioner (CLF-C02)',
        provider: 'Amazon Web Services (AWS)',
        type: 'industry',
        duration: '6 Weeks',
        cost: '$100 (50% Student Voucher Available)',
        description:
          'Validate foundational AWS cloud concepts, core services (EC2, ECS, S3, RDS, CloudFront, IAM), security, and cloud economics.',
        applicationLink: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Google Data Analytics Professional Certificate',
        provider: 'Google / Coursera',
        type: 'professional',
        duration: '3 Months (Self-Paced)',
        cost: 'Free Financial Aid Available',
        description:
          'Master data cleaning, SQL, Python/R analysis, Tableau dashboards, and end-to-end capstone analytics projects.',
        applicationLink: 'https://www.coursera.org/professional-certificates/google-data-analytics',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'HashiCorp Certified: Terraform Associate',
        provider: 'HashiCorp',
        type: 'technical',
        duration: '4 Weeks',
        cost: '$70.50',
        description:
          'Demonstrate practical Infrastructure-as-Code proficiency: Terraform state, modules, providers, variables, and AWS provisioning.',
        applicationLink: 'https://www.hashicorp.com/certification/terraform-associate',
        postedBy: admin._id,
        isVerified: true,
      },
      {
        title: 'Microsoft Certified: Azure AI Fundamentals (AI-900)',
        provider: 'Microsoft Learn',
        type: 'skill-based',
        duration: '3 Weeks',
        cost: 'Free with Student Academic Verification',
        description:
          'Covers machine learning fundamentals, NLP, computer vision, and responsible Generative AI engineering practices.',
        applicationLink: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/',
        postedBy: admin._id,
        isVerified: true,
      },
    ];

    let certsAdded = 0;
    for (const cert of sampleCertifications) {
      const exists = await Certification.exists({ title: cert.title });
      if (!exists) {
        await Certification.create(cert);
        certsAdded++;
      }
    }
    if (certsAdded > 0) console.log(`✅ Seeded ${certsAdded} sample Certifications`);

    // 4. Seed 4 Events (with custom generated banner images in frontend/public/events/)
    const sampleEvents = [
      {
        title: 'Hands-On AWS + Terraform DevOps Bootcamp',
        description:
          'Live walkthrough of deploying a full-stack React, Node.js, FastAPI, MongoDB, and RDS PostgreSQL platform 100% on AWS using Terraform and CodeBuild.',
        image: '/events/aws-terraform-bootcamp.svg',
        date: dateStringDaysFromNow(10),
        time: '11:00 AM IST',
        location: 'Auditorium Hall A & Online',
        organizer: 'Cloud & DevOps Student Club',
        category: 'workshop',
        postedBy: admin._id,
      },
      {
        title: 'Resume ATS Optimization & Placement Prep Clinic',
        description:
          'Learn how modern recruiters and ATS systems parse resumes, avoid formatting traps, quantify impact bullets, and tailor resumes truthfully for each JD.',
        image: '/events/resume-ats-clinic.svg',
        date: dateStringDaysFromNow(14),
        time: '04:00 PM IST',
        location: 'Online (Zoom / Google Meet)',
        organizer: 'University Training & Placement Cell',
        category: 'webinar',
        postedBy: admin._id,
      },
      {
        title: 'Applied Gen AI & Prompt Engineering Summit',
        description:
          'Industry engineers share best practices for Gemini API integration, anti-hallucination guardrails, structured JSON outputs, and token optimization.',
        image: '/events/genai-summit.svg',
        date: dateStringDaysFromNow(21),
        time: '10:30 AM IST',
        location: 'Innovation Center, Block B',
        organizer: 'AI/ML Research Society',
        category: 'conference',
        postedBy: admin._id,
      },
      {
        title: 'Spotting Fake Job Scams & Safe Career Networking',
        description:
          'Interactive seminar on identifying phishing career portals, fraudulent internship offers, and verifying employer authenticity before sharing personal data.',
        image: '/events/fake-job-seminar.svg',
        date: dateStringDaysFromNow(17),
        time: '03:00 PM IST',
        location: 'Seminar Hall 2',
        organizer: 'Cybersecurity Awareness Chapter',
        category: 'seminar',
        postedBy: admin._id,
      },
    ];

    let eventsAdded = 0;
    for (const ev of sampleEvents) {
      const existing = await Event.findOne({ title: ev.title });
      if (!existing) {
        await Event.create(ev);
        eventsAdded++;
      } else if (!existing.image || existing.image.endsWith('.png')) {
        existing.image = ev.image;
        await existing.save();
      }
    }
    if (eventsAdded > 0) console.log(`✅ Seeded ${eventsAdded} sample Events`);

    // 5. Seed 4 Problem Statements
    const sampleProblemStatements = [
      {
        title: 'Real-Time Fake Job & Phishing Link Detection System',
        description:
          'Students frequently encounter fraudulent internship and placement links on social media. Build a dual-model ML system that evaluates both URL lexical structure and extracted job posting language to flag high-risk links.',
        objectives:
          'Achieve >95% ROC-AUC on fake job text detection, calibrate risk probabilities, and extract structured role metadata safely without SSRF vulnerabilities.',
        requirements:
          'Python FastAPI backend, scikit-learn calibrated models, React dashboard visualization, and automated API tests.',
        deadline: daysFromNow(35),
        status: 'active',
        createdBy: admin._id,
      },
      {
        title: 'Evidence-Based AI Resume ATS Analyzer & Truthful Optimizer',
        description:
          'Many online resume checkers give opaque scores or hallucinate fake skills. Design an explainable hybrid ML + NLP resume analyzer that evaluates parseability and job match with calibrated confidence bands.',
        objectives:
          'Provide component-level skill evidence, prevent train/test resume leakage using grouped splits, and export truthful revised resumes in LaTeX, DOCX, and PDF.',
        requirements:
          'FastAPI, PostgreSQL/SQLAlchemy, O*NET/ESCO skill taxonomy, PyMuPDF/python-docx/ReportLab, and Gemini AI bullet optimization.',
        deadline: daysFromNow(40),
        status: 'active',
        createdBy: admin._id,
      },
      {
        title: 'Zero-Downtime Multi-Service Cloud Deployment with IaC',
        description:
          'Deploying polyglot apps (React + Node.js + Python ML + MongoDB + PostgreSQL) manually is error-prone. Design a reproducible 100% AWS Terraform architecture with single-origin HTTPS routing.',
        objectives:
          'Automate VPC, ALB, ECS Fargate, RDS, EFS, CodeBuild, S3, and CloudFront provisioning with one-command deploy and destroy.',
        requirements:
          'Terraform v1.5+, Dockerfiles for all services, AWS Secrets Manager for credentials, and CloudWatch health monitoring.',
        deadline: daysFromNow(30),
        status: 'active',
        createdBy: admin._id,
      },
      {
        title: 'Smart Campus Opportunity Aggregator & Notification Engine',
        description:
          'Students miss out on jobs, hackathons, and certifications scattered across portals. Create a role-based portal that matches opportunities to student skill preferences and sends timely notifications.',
        objectives:
          'Support Admin CRUD workflows, Student saved/applied tracking, Gmail OTP verification, and skill-matched alerts.',
        requirements:
          'MERN stack with TypeScript frontend, JWT + RBAC authorization, and responsive mobile-friendly design.',
        deadline: daysFromNow(45),
        status: 'active',
        createdBy: admin._id,
      },
    ];

    let psAdded = 0;
    for (const ps of sampleProblemStatements) {
      const exists = await ProblemStatement.exists({ title: ps.title });
      if (!exists) {
        await ProblemStatement.create(ps);
        psAdded++;
      }
    }
    if (psAdded > 0) console.log(`✅ Seeded ${psAdded} sample Problem Statements`);
  } catch (err) {
    console.error('⚠️ Seed data error (non-fatal):', err.message);
  }
}

module.exports = { seedInitialData };
