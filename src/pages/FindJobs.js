import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  DollarSign,
  Clock,
  Star,
  BookmarkPlus,
  Bookmark,
  Brain,
  Building,
  ChevronDown,
  X,
  Briefcase,
  Eye,
  ExternalLink,
  Send,
  Share,
  AlertCircle,
  CheckCircle,
  Filter,
  MoreVertical,
  Users,
  TrendingUp
} from 'lucide-react';

const FindJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    experienceLevel: '',
    company: '',
    jobTypes: '',
    salary: '',
    markets: '',
    benefits: ''
  });
  const [sortBy, setSortBy] = useState('Last updated');
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [selectedJob, setSelectedJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  // Mock job data matching the design
  const mockJobs = [
    {
      id: 1,
      title: "Senior Product Manager",
      company: "Slack Technologies, LLC",
      location: "New York (Remote)",
      salary: "$120,000 - $178,000 / Yearly",
      type: "Full-time",
      level: "Senior level",
      posted: "1 hour ago",
      applicants: "796 applicants",
      skills: ["User Interface Design", "E-Commerce", "+8 more"],
      logo: "/api/placeholder/40/40",
      companySize: "1-10 employees",
      department: "Staffing and Recruiting",
      description: "At Snaphunt, we believe that the future of work is remote. We specialize in helping our highly-skilled, global specialist talent community around the world, connect with innovative companies looking scale their global teams quickly and cost-effectively.",
      matchPercentage: 96,
      badges: ["Full Time", "Remote", "Senior Level"],
      aboutJob: `At Snaphunt, we believe that the future of work is remote. We specialize in helping our highly-skilled, global specialist talent community around the world, connect with innovative companies looking scale their global teams quickly and cost-effectively.

The Role

We are currently hiring a passionate, user-centered UI/UX Designer to join a team of talented and motivated developers. You will be responsible for creating and delivering innovative digital experiences that meet user needs and business goals.

Key Responsibilities:
• Design and prototype user interfaces for web and mobile applications
• Conduct user research and usability testing
• Collaborate with product managers and developers
• Create wireframes, mockups, and interactive prototypes
• Maintain design systems and style guides

Requirements:
• 5+ years of UI/UX design experience
• Proficiency in Figma, Sketch, or similar design tools
• Strong understanding of user-centered design principles
• Experience with responsive and mobile-first design
• Excellent communication and collaboration skills`
    },
    {
      id: 2,
      title: "Product Manager",
      company: "Figma, Inc.",
      location: "San Francisco, CA",
      salary: "$100,000 - $140,000 / Yearly",
      type: "Full-time",
      level: "Junior Level",
      posted: "2 hours ago",
      applicants: "342 applicants",
      skills: ["Product Strategy", "Analytics", "Roadmapping"],
      logo: "/api/placeholder/40/40",
      companySize: "100-500 employees",
      department: "Product",
      description: "Join Figma's product team to help shape the future of design collaboration. Work on features used by millions of designers worldwide.",
      matchPercentage: 92,
      badges: ["Full Time", "Remote", "Junior Level"],
      aboutJob: `Join Figma as a Product Manager and help shape the future of design collaboration tools. You'll work on features that impact millions of designers and developers worldwide.

The Role

As a Product Manager at Figma, you'll drive product strategy and execution for key product areas, working closely with design, engineering, and data science teams.

Key Responsibilities:
• Define product strategy and roadmap
• Gather and prioritize customer requirements
• Work with engineering teams to deliver features
• Analyze metrics to drive product decisions
• Collaborate with design teams on user experience

Requirements:
• 3+ years of product management experience
• Strong analytical and problem-solving skills
• Experience with design tools or developer products
• Excellent communication skills
• Data-driven approach to decision making`
    },
    {
      id: 3,
      title: "UI Designer",
      company: "Telegram FZ LLC Telegram Messenger Inc.",
      location: "Remote",
      salary: "$80,000 - $110,000 / Yearly",
      type: "Contract",
      level: "Mid Level",
      posted: "5 hours ago",
      applicants: "156 applicants",
      skills: ["UI Design", "Prototyping", "Design Systems"],
      logo: "/api/placeholder/40/40",
      companySize: "500+ employees",
      department: "Design",
      description: "Create beautiful and intuitive user interfaces for Telegram's messaging platform used by hundreds of millions of users worldwide.",
      matchPercentage: 88,
      badges: ["Contract", "Remote", "Mid Level"],
      aboutJob: `Join Telegram's design team to create beautiful and intuitive user interfaces for one of the world's most popular messaging platforms.

The Role

We are looking for a talented UI Designer to help us create exceptional user experiences for Telegram's diverse user base across multiple platforms.

Key Responsibilities:
• Design user interfaces for mobile and desktop applications
• Create and maintain design systems
• Collaborate with product and engineering teams
• Conduct user research and testing
• Iterate on designs based on user feedback

Requirements:
• 3-5 years of UI design experience
• Strong portfolio showcasing mobile and web design
• Proficiency in design tools (Figma, Sketch, Adobe Creative Suite)
• Understanding of design systems and component libraries
• Experience with mobile-first design principles`
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setJobs(mockJobs);
      setSelectedJob(mockJobs[0]); // Set first job as selected by default
      setLoading(false);
    }, 1000);
  }, []);

  const handleSearch = () => {
    setLoading(true);
    setTimeout(() => {
      // Filter jobs based on search query
      const filteredJobs = mockJobs.filter(job => 
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setJobs(filteredJobs);
      if (filteredJobs.length > 0) {
        setSelectedJob(filteredJobs[0]);
      }
      setLoading(false);
    }, 500);
  };

  const toggleSaveJob = (jobId) => {
    const newSavedJobs = new Set(savedJobs);
    if (newSavedJobs.has(jobId)) {
      newSavedJobs.delete(jobId);
    } else {
      newSavedJobs.add(jobId);
    }
    setSavedJobs(newSavedJobs);
  };

  const handleApplyToJob = (job) => {
    setAppliedJobs(prev => new Set([...prev, job.id]));
    alert(`Applied to ${job.title} at ${job.company}!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Search Section */}
      <div className="bg-gradient-to-r from-blue-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Let's find your dream job</h1>
       { /*    <p className="text-blue-100 text-lg">
             Discover the best remote and work from home jobs at top remote companies.
            </p>*/}
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-lg p-2 flex flex-col md:flex-row gap-2 shadow-lg">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Job title or keyword"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-md focus:outline-none focus:ring-0 border-0"
              />
            </div>
            <div className="flex-1 relative">
              <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Country or time zone"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-md focus:outline-none focus:ring-0 border-0"
              />
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                Clear
              </button>
              <button 
                onClick={handleSearch}
                className="px-8 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-medium"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white shadow border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap gap-4">
            <div className="relative">
              <select 
                value={selectedFilters.experienceLevel}
                onChange={(e) => setSelectedFilters({...selectedFilters, experienceLevel: e.target.value})}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Experience Level</option>
                <option value="Junior">Junior Level</option>
                <option value="Mid">Mid Level</option>
                <option value="Senior">Senior Level</option>
              </select>
              <ChevronDown className="absolute right-2 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select 
                value={selectedFilters.company}
                onChange={(e) => setSelectedFilters({...selectedFilters, company: e.target.value})}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Company</option>
                <option value="slack">Slack Technologies</option>
                <option value="figma">Figma</option>
                <option value="telegram">Telegram</option>
              </select>
              <ChevronDown className="absolute right-2 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select 
                value={selectedFilters.jobTypes}
                onChange={(e) => setSelectedFilters({...selectedFilters, jobTypes: e.target.value})}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Job types</option>
                <option value="full-time">Full-time</option>
                <option value="contract">Contract</option>
                <option value="part-time">Part-time</option>
              </select>
              <ChevronDown className="absolute right-2 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select 
                value={selectedFilters.salary}
                onChange={(e) => setSelectedFilters({...selectedFilters, salary: e.target.value})}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Salary</option>
                <option value="0-80k">$0 - $80k</option>
                <option value="80k-120k">$80k - $120k</option>
                <option value="120k+">$120k+</option>
              </select>
              <ChevronDown className="absolute right-2 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select 
                value={selectedFilters.markets}
                onChange={(e) => setSelectedFilters({...selectedFilters, markets: e.target.value})}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Markets</option>
                <option value="technology">Technology</option>
                <option value="design">Design</option>
                <option value="product">Product</option>
              </select>
              <ChevronDown className="absolute right-2 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select 
                value={selectedFilters.benefits}
                onChange={(e) => setSelectedFilters({...selectedFilters, benefits: e.target.value})}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Benefits</option>
                <option value="health">Health Insurance</option>
                <option value="remote">Remote Work</option>
                <option value="equity">Equity</option>
              </select>
              <ChevronDown className="absolute right-2 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs List */}
          <div className="lg:col-span-2">
            {/* Jobs Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Recommended jobs <span className="text-gray-500 font-normal">61,643</span>
                  </h2>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Sort by:</span>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-sm border-0 focus:ring-0 text-primary-600 font-medium"
                  >
                    <option value="Last updated">Last updated</option>
                    <option value="Relevance">Relevance</option>
                    <option value="Salary">Salary</option>
                    <option value="Date">Date Posted</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Job Cards */}
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                  <p className="text-gray-600 mt-4">Loading jobs...</p>
                </div>
              ) : (
                jobs.map(job => (
                  <div
                    key={job.id}
                    className={`bg-white border rounded-lg p-6 cursor-pointer transition-colors ${
                      selectedJob?.id === job.id ? 'border-primary-300 bg-primary-50' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedJob(job)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex space-x-4 flex-1">
                        <div className="flex-shrink-0">
                          <img
                            src={job.logo}
                            alt={job.company}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900 hover:text-primary-600">
                              {job.title}
                            </h3>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSaveJob(job.id);
                              }}
                              className="text-gray-400 hover:text-primary-600"
                            >
                              {savedJobs.has(job.id) ? (
                                <Bookmark className="h-5 w-5 fill-current text-primary-600" />
                              ) : (
                                <BookmarkPlus className="h-5 w-5" />
                              )}
                            </button>
                          </div>
                          <p className="text-gray-600 font-medium">{job.company}</p>
                          
                          {/* Profile Match */}
                          <div className="flex items-center space-x-2 mt-2">
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                                <span className="text-xs">👤</span>
                              </div>
                              <span className="ml-2 text-sm text-gray-600">Your profile matches this job</span>
                            </div>
                            <span className="text-sm text-gray-500">{job.posted}</span>
                          </div>

                          {/* Job Tags */}
                          <div className="flex flex-wrap gap-2 mt-3">
                            {job.badges.map((badge, index) => (
                              <span
                                key={index}
                                className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  badge === 'Full Time' ? 'bg-orange-100 text-orange-800' :
                                  badge === 'Remote' ? 'bg-green-100 text-green-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Job Details Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              {selectedJob ? (
                <div className="bg-white border rounded-lg overflow-hidden">
                  {/* Job Header */}
                  <div className="p-6 border-b">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold text-gray-900">{selectedJob.title}</h2>
                      <MoreVertical className="h-5 w-5 text-gray-400" />
                    </div>
                    <p className="text-gray-600 font-medium">{selectedJob.company} • {selectedJob.location}</p>
                    <p className="text-sm text-gray-500">{selectedJob.posted} • {selectedJob.applicants}</p>

                    {/* Job Info */}
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center text-sm">
                        <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{selectedJob.type} • {selectedJob.level}</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <Users className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{selectedJob.companySize} • {selectedJob.department}</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <DollarSign className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{selectedJob.salary}</span>
                      </div>
                    </div>

                    {/* Skills */}
                    <div className="mt-4">
                      <div className="flex items-center">
                        <span className="text-sm text-gray-600">Skills:</span>
                        <div className="ml-2 flex flex-wrap gap-1">
                          {selectedJob.skills.map((skill, index) => (
                            <span key={index} className="text-sm text-gray-700">
                              {skill}{index < selectedJob.skills.length - 1 ? ',' : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 flex gap-3">
                      {appliedJobs.has(selectedJob.id) ? (
                        <div className="flex-1 flex items-center justify-center py-3 bg-green-50 text-green-700 rounded-lg">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          <span className="font-medium">Applied</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleApplyToJob(selectedJob)}
                          className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                        >
                          <span>Apply now</span>
                          <Send className="h-4 w-4 ml-2" />
                        </button>
                      )}
                      <button
                        onClick={() => toggleSaveJob(selectedJob.id)}
                        className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        {savedJobs.has(selectedJob.id) ? (
                          <Bookmark className="h-5 w-5 text-primary-600 fill-current" />
                        ) : (
                          <BookmarkPlus className="h-5 w-5 text-gray-600" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* About the Job */}
                  <div className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-3">About the job</h3>
                    <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                      {selectedJob.aboutJob}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white border rounded-lg p-8 text-center">
                  <Eye className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a job to view details</h3>
                  <p className="text-gray-600">Click on any job from the list to see more information</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FindJobs;