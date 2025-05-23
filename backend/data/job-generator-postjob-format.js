// job-generator-postjob-format.js
// Generates jobs in the EXACT PostJob.js format that's working for you

const fs = require('fs');
const path = require('path');

console.log('🚀 Generating jobs in PostJob.js format...\n');

// Data arrays
const jobTitles = [
  "Software Engineer", "Senior Software Engineer", "Staff Software Engineer", "Principal Software Engineer",
  "Frontend Developer", "Backend Developer", "Full Stack Developer", "Senior Full Stack Developer",
  "React Developer", "Angular Developer", "Vue.js Developer", "Node.js Developer",
  "Python Developer", "Java Developer", "C# Developer", "Go Developer", "TypeScript Developer",
  "DevOps Engineer", "Site Reliability Engineer", "Platform Engineer", "Infrastructure Engineer",
  "Cloud Engineer", "AWS Engineer", "Azure Engineer", "GCP Engineer",
  "Mobile Developer", "iOS Developer", "Android Developer", "React Native Developer", "Flutter Developer",
  "Data Engineer", "Data Scientist", "Machine Learning Engineer", "AI Engineer", "Research Scientist",
  "Product Manager", "Senior Product Manager", "Technical Product Manager", "Growth Product Manager",
  "UX Designer", "UI Designer", "UX/UI Designer", "Product Designer", "Visual Designer",
  "QA Engineer", "Test Automation Engineer", "Quality Assurance Analyst",
  "Database Administrator", "System Administrator", "Network Engineer", "Security Engineer",
  "Technical Lead", "Engineering Manager", "CTO", "VP of Engineering",
  "Marketing Manager", "Digital Marketing Specialist", "Content Marketing Manager", "SEO Specialist",
  "Sales Representative", "Account Executive", "Customer Success Manager", "Business Development Manager",
  "Project Manager", "Program Manager", "Scrum Master", "Agile Coach", "Business Analyst",
  "Data Analyst", "Business Intelligence Analyst", "Financial Analyst", "Operations Manager"
];

const companies = [
  "TechFlow Solutions", "DataVision Analytics", "CloudScale Technologies", "InnovateNow Corp",
  "AI Innovations Lab", "MobileFirst Solutions", "DesignCraft Studio", "ScaleApp Technologies",
  "SecureNet Solutions", "TechCorp Industries", "CloudMaster Technologies", "QualityFirst Software",
  "DataVault Systems", "NextGen Technologies", "PixelPerfect Studios", "CodeCraft Inc",
  "AppStream Solutions", "ByteForge Technologies", "CyberShield Systems", "DevHub Technologies",
  "EdgeCompute Corp", "FlexCode Solutions", "GameChanger Tech", "HyperScale Systems",
  "IdeaForge Labs", "JumpStart Technologies", "KodeKraft Solutions", "LaunchPad Tech",
  "MegaByte Systems", "NeuralNet Technologies", "OptiFlow Solutions", "PixelWave Studios",
  "QuantumLeap Tech", "RapidDev Solutions", "SmartCode Systems", "TurboTech Inc",
  "UltraScale Solutions", "VelocityLabs", "WebCraft Technologies", "XenonTech Systems",
  "Maple Financial Services", "Northern Insurance Group", "Pacific Manufacturing",
  "Atlantic Healthcare Systems", "Central Bank of Commerce", "Global Logistics Corp",
  "Premier Consulting Group", "Summit Education Services", "Mountain Energy Solutions"
];

const locations = [
  "Toronto, ON", "Vancouver, BC", "Montreal, QC", "Calgary, AB", "Ottawa, ON",
  "Edmonton, AB", "Mississauga, ON", "Winnipeg, MB", "Quebec City, QC", "Hamilton, ON",
  "Brampton, ON", "Surrey, BC", "Laval, QC", "Halifax, NS", "London, ON",
  "Markham, ON", "Vaughan, ON", "Saskatoon, SK", "Regina, SK", "Richmond, BC",
  "Burnaby, BC", "Oakville, ON", "Burlington, ON", "Barrie, ON", "Guelph, ON",
  "Kingston, ON", "Kelowna, BC", "Waterloo, ON", "Thunder Bay, ON", "Kamloops, BC",
  "Remote", "Remote (Canada)", "Toronto (Remote)", "Vancouver (Remote)"
];

const departments = [
  "Engineering", "Product", "Design", "Data Science", "Marketing", "Sales",
  "Operations", "Security", "Infrastructure", "Platform", "Mobile", "Frontend",
  "Backend", "DevOps", "Quality Assurance", "Research", "Analytics", "Growth",
  "Finance", "Human Resources", "Customer Success", "Business Development"
];

const industries = [
  "Technology", "Finance", "Healthcare", "Education", "E-commerce", "Gaming",
  "Fintech", "SaaS", "Enterprise Software", "Consumer Technology", "Cybersecurity",
  "AI/ML", "Blockchain", "Cloud Computing", "Mobile Apps", "Web Development",
  "Data Analytics", "Digital Marketing", "Consulting", "Manufacturing", "Retail"
];

const workTypes = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"];
const experienceLevels = ["ENTRY", "MID", "SENIOR", "LEAD", "EXECUTIVE"];
const salaryPeriods = ["YEARLY", "MONTHLY", "HOURLY"];

const skills = [
  "JavaScript", "Python", "Java", "TypeScript", "C#", "Go", "Rust", "C++", "PHP", "Ruby",
  "React", "Vue.js", "Angular", "Svelte", "Next.js", "HTML", "CSS", "SASS", "Tailwind CSS",
  "Node.js", "Express.js", "Django", "Flask", "Spring Boot", "ASP.NET", "Laravel",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "SQLite", "Oracle",
  "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Terraform", "Ansible",
  "Git", "GitHub", "GitLab", "Jenkins", "CI/CD", "DevOps", "Linux", "Bash",
  "Machine Learning", "Data Science", "TensorFlow", "PyTorch", "Pandas", "NumPy",
  "Figma", "Sketch", "Adobe Creative Suite", "UI/UX Design", "Prototyping",
  "Agile", "Scrum", "Kanban", "Project Management", "Jira", "Confluence"
];

const benefits = [
  "Health Insurance", "Dental Insurance", "Vision Insurance", "Life Insurance",
  "401(k) Matching", "Stock Options", "Flexible Hours", "Remote Work", "Hybrid Work",
  "Paid Time Off", "Sick Leave", "Parental Leave", "Professional Development",
  "Learning Budget", "Conference Attendance", "Gym Membership", "Wellness Program",
  "Mental Health Support", "Free Lunch", "Home Office Stipend", "Transportation Allowance"
];

// Utility functions
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomElements(arr, count) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateId() {
  return Math.random().toString(16).substr(2, 4);
}

function generateJobId() {
  return Date.now().toString() + Math.random().toString().substr(2, 3);
}

function generateSalary(experience, location) {
  const baseSalaries = {
    ENTRY: { min: 45000, max: 70000 },
    MID: { min: 65000, max: 95000 },
    SENIOR: { min: 85000, max: 130000 },
    LEAD: { min: 120000, max: 180000 },
    EXECUTIVE: { min: 150000, max: 250000 }
  };
  
  let base = baseSalaries[experience];
  
  // Adjust for location
  if (location.includes("Toronto") || location.includes("Vancouver")) {
    base.min *= 1.1;
    base.max *= 1.1;
  } else if (location.includes("Remote")) {
    base.min *= 0.95;
    base.max *= 0.95;
  }
  
  return {
    min: Math.round(base.min / 1000) * 1000,
    max: Math.round(base.max / 1000) * 1000
  };
}

function generateDescription(title, company) {
  const descriptions = [
    `Join ${company} as a ${title} to build innovative solutions that impact millions of users. You'll work with cutting-edge technologies and collaborate with talented teams to deliver exceptional products. This role offers opportunities to work on challenging problems and grow your career in a dynamic environment.`,
    
    `We're seeking a talented ${title} to help scale our platform and drive technical excellence at ${company}. You'll be responsible for designing and implementing solutions that solve real-world problems while working alongside experienced professionals who are passionate about technology and innovation.`,
    
    `${company} is looking for a skilled ${title} to contribute to our mission of transforming the industry through technology. You'll work on high-impact projects with modern tools and methodologies, while enjoying a collaborative culture that values creativity, learning, and professional growth.`,
    
    `As a ${title} at ${company}, you'll design and develop solutions that make a real difference in users' lives. You'll have the opportunity to work with the latest technologies, contribute to architectural decisions, and mentor other team members in a supportive and inclusive environment.`,
    
    `Help us build the next generation of products as a ${title} at ${company}. You'll work with diverse teams, learn new technologies, and contribute to projects that matter. We offer competitive compensation, comprehensive benefits, and a culture that encourages innovation and continuous learning.`
  ];
  
  return getRandomElement(descriptions);
}

function generateResponsibilities(title) {
  const commonResponsibilities = [
    "Collaborate with cross-functional teams to deliver high-quality solutions",
    "Write clean, maintainable, and well-tested code",
    "Participate in code reviews and technical discussions",
    "Contribute to architectural decisions and technical planning",
    "Stay current with industry trends and best practices",
    "Mentor junior team members and share knowledge",
    "Participate in agile development processes and ceremonies"
  ];
  
  const engineeringResponsibilities = [
    "Design and develop scalable software applications",
    "Implement new features and optimize existing functionality",
    "Debug and resolve technical issues efficiently",
    "Ensure code quality through testing and documentation",
    "Build and maintain CI/CD pipelines",
    "Optimize application performance and user experience"
  ];
  
  const managementResponsibilities = [
    "Lead and mentor development teams",
    "Define technical strategy and roadmaps",
    "Coordinate with stakeholders on project requirements",
    "Drive adoption of engineering best practices",
    "Manage project timelines and deliverables",
    "Conduct performance reviews and career development"
  ];
  
  const designResponsibilities = [
    "Create user-centered designs through research and testing",
    "Design intuitive interfaces for web and mobile applications",
    "Conduct user research and usability testing",
    "Collaborate with developers to ensure design implementation",
    "Maintain and evolve design systems",
    "Present design concepts to stakeholders"
  ];
  
  let responsibilities = [...getRandomElements(commonResponsibilities, 3)];
  
  if (title.toLowerCase().includes("lead") || title.toLowerCase().includes("manager")) {
    responsibilities.push(...getRandomElements(managementResponsibilities, 2));
  } else if (title.toLowerCase().includes("designer")) {
    responsibilities.push(...getRandomElements(designResponsibilities, 2));
  } else {
    responsibilities.push(...getRandomElements(engineeringResponsibilities, 2));
  }
  
  return responsibilities.slice(0, getRandomInt(4, 6));
}

function generateRequirements(experience, title) {
  const baseRequirements = [
    "Strong problem-solving and analytical skills",
    "Excellent communication and teamwork abilities",
    "Experience with version control systems (Git)",
    "Understanding of software development best practices"
  ];
  
  const experienceRequirements = {
    ENTRY: "0-2 years of relevant experience or equivalent education",
    MID: "2-5 years of professional experience in related field",
    SENIOR: "5+ years of experience with proven track record of success",
    LEAD: "8+ years of experience with 3+ years in leadership roles",
    EXECUTIVE: "10+ years of experience with extensive leadership background"
  };
  
  const technicalRequirements = [
    "Bachelor's degree in Computer Science or related field",
    "Experience with modern development frameworks and tools",
    "Knowledge of database design and optimization",
    "Understanding of cloud platforms and services",
    "Familiarity with agile development methodologies"
  ];
  
  let requirements = [experienceRequirements[experience], ...getRandomElements(baseRequirements, 2)];
  
  if (title.toLowerCase().includes("engineer") || title.toLowerCase().includes("developer")) {
    requirements.push(...getRandomElements(technicalRequirements, 2));
  }
  
  return requirements.slice(0, getRandomInt(3, 5));
}

function generateNiceToHave() {
  const niceToHaveItems = [
    "Experience with microservices architecture",
    "Knowledge of containerization technologies (Docker, Kubernetes)",
    "Familiarity with cloud-native development",
    "Understanding of DevOps practices and tools",
    "Experience with automated testing frameworks",
    "Knowledge of security best practices",
    "Contributions to open source projects",
    "Experience with data analysis and visualization",
    "Understanding of machine learning concepts",
    "Previous startup or fast-paced environment experience"
  ];
  
  return getRandomElements(niceToHaveItems, getRandomInt(0, 3));
}

function generateApplicationDeadline() {
  const daysFromNow = getRandomInt(14, 60);
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + daysFromNow);
  return deadline.toISOString().split('T')[0];
}

function generateJob(index) {
  const title = getRandomElement(jobTitles);
  const company = getRandomElement(companies);
  const location = getRandomElement(locations);
  const department = getRandomElement(departments);
  const industry = getRandomElement(industries);
  const workType = getRandomElement(workTypes);
  const experience = getRandomElement(experienceLevels);
  const remoteAllowed = location.includes("Remote") || Math.random() > 0.5;
  
  // Generate salary
  const salary = generateSalary(experience, location);
  const salaryPeriod = getRandomElement(salaryPeriods);
  
  // Generate skills
  const requiredSkills = getRandomElements(skills, getRandomInt(3, 6));
  const preferredSkills = getRandomElements(skills.filter(s => !requiredSkills.includes(s)), getRandomInt(2, 4));
  const allSkills = [...requiredSkills, ...preferredSkills];
  
  // Generate other data
  const responsibilities = generateResponsibilities(title);
  const requirements = generateRequirements(experience, title);
  const niceToHave = generateNiceToHave();
  const jobBenefits = getRandomElements(benefits, getRandomInt(4, 8));
  
  // Generate timestamps
  const daysAgo = getRandomInt(1, 30);
  const postedTime = Date.now() - (daysAgo * 24 * 60 * 60 * 1000);
  const postedDate = new Date(postedTime);
  
  return {
    "id": generateId(),
    "title": title,
    "company_name": company,
    "location": location,
    "department": department,
    "min_salary": salary.min.toString(),
    "max_salary": salary.max.toString(),
    "currency": "CAD",
    "salary_period": salaryPeriod,
    "work_type": workType,
    "remote_allowed": remoteAllowed,
    "experience_level": experience,
    "industry": industry,
    "description": generateDescription(title, company),
    "responsibilities": responsibilities,
    "requirements": requirements,
    "nice_to_have": niceToHave,
    "required_skills": requiredSkills,
    "preferred_skills": preferredSkills,
    "benefits": jobBenefits,
    "application_deadline": generateApplicationDeadline(),
    "contact_email": `careers@${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
    "application_instructions": "Please include your resume and a brief cover letter explaining your interest in this role.",
    "job_id": generateJobId(),
    "posted_time": postedTime,
    "formatted_work_type": workType,
    "normalized_salary": salary.max.toString(),
    "salary_display": `$${salary.min.toLocaleString()} - $${salary.max.toLocaleString()}/${salaryPeriod.toLowerCase()}`,
    "skills": allSkills,
    "job_posting_url": `https://${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com/careers/${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    "application_url": "",
    "application_type": "ComplexOnsiteApply",
    "compensation_type": "BASE_SALARY",
    "posted_date": postedDate.toISOString()
  };
}

// Generate jobs
function generateJobs(count = 1200) {
  console.log(`📊 Generating ${count} job postings in PostJob.js format...`);
  const jobs = [];
  
  for (let i = 1; i <= count; i++) {
    jobs.push(generateJob(i));
    if (i % 100 === 0) {
      console.log(`   ✓ Generated ${i} jobs...`);
    }
  }
  
  return jobs;
}

// Main execution
try {
  console.log('🎯 Target: 1200 job postings');
  console.log('📋 Format: PostJob.js format (with skills arrays, responsibilities, etc.)');
  console.log('📍 Location: Canadian cities + Remote options');
  console.log('💼 Industries: Technology, Finance, Healthcare, etc.\n');
  
  const jobs = generateJobs(1200);
  
  // Create the exact same format as your working PostJob.js output
  const finalData = {
    "jobs": jobs
  };
  
  // Create output filename
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `job_postings_postjob_format_${timestamp}.json`;
  const filepath = path.join(__dirname, filename);
  
  // Save to file
  fs.writeFileSync(filepath, JSON.stringify(finalData, null, 2));
  
  console.log('\n🎉 SUCCESS! Job postings generated in PostJob.js format!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📄 File saved: ${filename}`);
  console.log(`📂 Location: ${filepath}`);
  console.log(`📊 Total jobs: ${jobs.length.toLocaleString()}`);
  console.log('📋 Format: EXACTLY like your PostJob.js output!');
  
  console.log('\n📈 Dataset Statistics:');
  console.log(`   • Unique companies: ${new Set(jobs.map(j => j.company_name)).size}`);
  console.log(`   • Unique locations: ${new Set(jobs.map(j => j.location)).size}`);
  console.log(`   • Unique skills: ${new Set(jobs.flatMap(j => j.skills)).size}`);
  console.log(`   • Work types: ${new Set(jobs.map(j => j.work_type)).size} types`);
  console.log(`   • Experience levels: ${new Set(jobs.map(j => j.experience_level)).size} levels`);
  console.log(`   • Salary range: $${Math.min(...jobs.map(j => parseInt(j.min_salary))).toLocaleString()} - $${Math.max(...jobs.map(j => parseInt(j.max_salary))).toLocaleString()}`);
  console.log(`   • Remote-friendly: ${jobs.filter(j => j.remote_allowed).length} jobs (${Math.round(jobs.filter(j => j.remote_allowed).length / jobs.length * 100)}%)`);
  console.log(`   • Average skills per job: ${Math.round(jobs.reduce((acc, j) => acc + j.skills.length, 0) / jobs.length)}`);
  console.log(`   • Average responsibilities: ${Math.round(jobs.reduce((acc, j) => acc + j.responsibilities.length, 0) / jobs.length)}`);
  
  console.log('\n🚀 Ready to use!');
  console.log('📝 To use this file:');
  console.log(`   1. Rename to: job_postings100.json`);
  console.log(`   2. Replace your current file`);
  console.log(`   3. Your FindJobs.js will work perfectly!`);
  console.log('\n🔍 Rich features included:');
  console.log('   • Skills arrays (required_skills, preferred_skills)');
  console.log('   • Responsibilities arrays');
  console.log('   • Requirements arrays');
  console.log('   • Benefits arrays');
  console.log('   • Realistic salaries and locations');
  console.log('   • All fields from your PostJob.js form');
  
} catch (error) {
  console.error('❌ Error generating jobs:', error.message);
  process.exit(1);
}