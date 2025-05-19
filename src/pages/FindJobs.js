// Enhanced FindJobs.js with real job data from Job_postings.json
import React, { useState, useEffect } from 'react';
import {
  Search, MapPin, BookmarkPlus, Bookmark
} from 'lucide-react';

const FindJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    experienceLevel: '', company: '', jobTypes: '', salary: '', markets: '', benefits: ''
  });
  const [sortBy, setSortBy] = useState('Last updated');
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [selectedJob, setSelectedJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  //const response = await fetch('http://localhost:5000/jobs');


  useEffect(() => {
  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/jobs');
      const data = await response.json();

      const mappedJobs = data.map((job, index) => ({
        id: job.id || index + 1,
        title: job.title,
        company: job.company_name || 'Unknown Company',
        location: job.location || 'Remote',
        salary: job.normalized_salary
          ? `$${Number(job.normalized_salary).toLocaleString()}/year`
          : 'Not disclosed',
        badges: [job.formatted_work_type, job.remote_allowed === '1.0' ? 'Remote' : null].filter(Boolean),
        aboutJob: job.description,
        job_url: job.job_posting_url
      }));

      setJobs(mappedJobs);
      setSelectedJob(mappedJobs[0] || null);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  fetchJobs();
}, []);


  const handleSearch = () => {
    setLoading(true);
    setTimeout(() => {
      const filteredJobs = jobs.filter(job =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setJobs(filteredJobs);
      setSelectedJob(filteredJobs[0] || null);
      setLoading(false);
    }, 500);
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
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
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
              onClick={handleSearch}
              className="bg-white text-blue-600 px-6 py-3 rounded-md font-semibold shadow"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Recommended Jobs</h2>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option>Last updated</option>
              <option>Relevance</option>
              <option>Salary</option>
              <option>Date</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center text-gray-500">Loading jobs...</div>
          ) : (
            jobs.map(job => (
              <div
                key={job.id}
                className={`border rounded-lg p-4 shadow-sm cursor-pointer ${selectedJob?.id === job.id ? 'bg-indigo-50 border-indigo-300' : 'hover:bg-gray-50'}`}
                onClick={() => setSelectedJob(job)}
              >
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{job.title}</h3>
                    <p className="text-gray-600">{job.company} - {job.location}</p>
                    <p className="text-sm text-gray-500">{job.salary}</p>
                    <div className="mt-2 flex gap-2 text-xs">
                      {job.badges.map((badge, i) => (
                        <span key={i} className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full">{badge}</span>
                      ))}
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

        <div>
          {selectedJob ? (
            <div className="bg-white p-6 border rounded-lg shadow">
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
