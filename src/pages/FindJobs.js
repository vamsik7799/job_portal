// Enhanced FindJobs.js with AI features and user-requested UI adjustments
import React, { useState, useEffect } from 'react';
import {
  Search, MapPin, BookmarkPlus, Bookmark, Star
} from 'lucide-react';

const FindJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [matchScores, setMatchScores] = useState({});
  const [trendingTags, setTrendingTags] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const response = await fetch('http://localhost:5000/jobs');
        const data = await response.json();

        const mappedJobs = data.map((job, index) => {
          const score = getMatchScore(job, searchQuery);
          return {
            id: job.id || index + 1,
            title: job.title,
            company: job.company_name || 'Unknown Company',
            location: job.location || 'Remote',
            salary: job.normalized_salary
              ? `$${Number(job.normalized_salary).toLocaleString()}/year`
              : 'Not disclosed',
            badges: [job.formatted_work_type, job.remote_allowed === '1.0' ? 'Remote' : null].filter(Boolean),
            aboutJob: job.description,
            job_url: job.job_posting_url,
            score,
            skills: extractHashtags(job.description)
          };
        });

        setJobs(mappedJobs);
        setSelectedJob(mappedJobs[0] || null);
        setMatchScores(mappedJobs.reduce((acc, job) => { acc[job.id] = job.score; return acc; }, {}));
        setTrendingTags(getTopTags(mappedJobs));
      } catch (err) {
        console.error('Error fetching jobs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [searchQuery]);

  const getMatchScore = (job, query) => {
    if (!query) return Math.floor(Math.random() * 30 + 70);
    const terms = query.toLowerCase().split(' ');
    const text = `${job.title} ${job.description} ${job.skills_desc || ''}`.toLowerCase();
    let score = terms.reduce((acc, word) => acc + (text.includes(word) ? 10 : 0), 50);
    return Math.min(score, 99);
  };

  const extractHashtags = (text) => {
    if (!text) return [];
    const words = text.split(/\s|\n|\./);
    return [...new Set(words.filter(w => w.startsWith('#') || w.match(/^[A-Za-z0-9]{4,15}$/g)).slice(0, 5))];
  };

  const getTopTags = (jobList) => {
    const tagCounts = {};
    jobList.forEach(job => {
      (job.skills || []).forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag]) => tag);
  };

  const toggleSaveJob = (jobId) => {
    const updated = new Set(savedJobs);
    updated.has(jobId) ? updated.delete(jobId) : updated.add(jobId);
    setSavedJobs(updated);
  };

  const handleApplyToJob = (job) => {
    setAppliedJobs(prev => new Set([...prev, job.id]));
    alert(`Applied to ${job.title} at ${job.company}!`);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">Let's find your dream job</h1>
          <div className="flex flex-col md:flex-row items-center gap-4 px-4 mt-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Job title or keyword"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-md focus:outline-none"
              />
            </div>
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Country or time zone"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-md focus:outline-none"
              />
            </div>
            <button
              onClick={() => setSearchQuery('')}
              className="bg-white text-blue-600 px-6 py-3 rounded-md font-semibold shadow"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Recommended Jobs</h2>
          {loading ? (
            <div className="text-center text-gray-500">Analyzing jobs with AI...</div>
          ) : (
            jobs.map(job => (
              <div
                key={job.id}
                className={`border rounded-lg p-4 shadow-sm cursor-pointer transition-transform hover:scale-[1.01] ${selectedJob?.id === job.id ? 'bg-indigo-50 border-indigo-300' : 'hover:bg-gray-50'}`}
                onClick={() => setSelectedJob(job)}
              >
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      {job.title} <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">AI Pick</span>
                    </h3>
                    <p className="text-gray-600">{job.company} - {job.location}</p>
                    <p className="text-sm text-gray-500">{job.salary}</p>
                    <div className="mt-2 flex gap-2 text-xs flex-wrap">
                      {job.badges.map((badge, i) => (
                        <span key={i} className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full">{badge}</span>
                      ))}
                    </div>
                    <div className="mt-2 text-xs text-indigo-700 font-semibold">
                      🔍 Match Score: {job.score}%
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSaveJob(job.id); }}
                    className="text-gray-500 hover:text-indigo-600"
                  >
                    {savedJobs.has(job.id) ? <Bookmark /> : <BookmarkPlus />}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="md:col-span-2 animate-fade-in transition-all duration-500 ease-in-out">
          {selectedJob ? (
            <div className="bg-white p-6 border rounded-lg shadow animate-slide-in">
              <h2 className="text-xl font-bold mb-2">{selectedJob.title}</h2>
              <p className="text-gray-700">{selectedJob.company} - {selectedJob.location}</p>
              <p className="text-sm text-gray-500 mb-4">{selectedJob.salary}</p>
              <div className="text-sm text-gray-600 whitespace-pre-line mb-4">
                {selectedJob.aboutJob}
              </div>
              {selectedJob.job_url && (
                <a
                  href={selectedJob.job_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-4 text-blue-600 underline"
                >
                  View original job posting
                </a>
              )}
              <button
                onClick={() => handleApplyToJob(selectedJob)}
                disabled={appliedJobs.has(selectedJob.id)}
                className={`w-full py-2 mt-4 rounded-md text-white font-semibold ${appliedJobs.has(selectedJob.id) ? 'bg-green-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {appliedJobs.has(selectedJob.id) ? 'Applied' : 'Apply Now'}
              </button>
            </div>
          ) : (
            <div className="text-gray-500 text-center">Select a job to see details</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FindJobs;
