// Updated FindJobs.js using theme.colors from ColorPalette.js
import React, { useState, useEffect } from 'react';
import {
  Search, MapPin, BookmarkPlus, Bookmark
} from 'lucide-react';
import { useTheme } from '../components/common/ColorPalette';
import { motion } from 'framer-motion';

const FindJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  
  const [selectedJob, setSelectedJob] = useState(null);
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [matchScores, setMatchScores] = useState({});
  const [trendingTags, setTrendingTags] = useState([]);

  const { theme } = useTheme();
  const colors = theme?.colors ?? {};

  

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch('http://localhost:5000/jobs');
        const data = await response.json();

        const mappedJobs = data.map((job, index) => {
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
            skills: extractHashtags(job.description)
          };
        });

        setJobs(mappedJobs);
        setFilteredJobs(mappedJobs);
        setSelectedJob(mappedJobs[0] || null);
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
    <div className="min-h-screen" style={{ backgroundColor: colors.background, color: colors.text }}>
      
      <div className="pt-12 pb-10" style={{ backgroundColor: colors.primary, color: colors.primaryText }}>
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">Let's find your dream job</h1>
          <div className="flex flex-col md:flex-row items-center gap-4 px-4 mt-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
              <input
                type="text"
                placeholder="Job title,skills or keyword"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-md focus:outline-none"
                style={{ color: 'black' }}
              />
              {searchQuery && (
                <span onClick={() => setSearchQuery('')} className="absolute right-3 top-3 text-gray-500 cursor-pointer">×</span>
              )}
            </div>
            <div className="relative flex-1">
  <MapPin className="absolute left-3 top-3 h-5 w-5" style={{ color: colors.gray400 }} />
  <input
    type="text"
    placeholder='City, province, or "remote"'
    value={locationQuery}
    onChange={async (e) => {
      const query = e.target.value;
      setLocationQuery(query);
      if (query.length > 2) {
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/search?country=Canada&format=json&q=${query}`);
          const data = await response.json();
          setLocationSuggestions(data.slice(0, 10)); // limit suggestions
        } catch (err) {
          console.error('Location fetch error:', err);
        }
      } else {
        setLocationSuggestions([]);
      }
    }}
    className="w-full pl-10 pr-10 py-3 rounded-md focus:outline-none"
    style={{ color: 'black' }}
  />
  {locationQuery && (
    <span
      onClick={() => setLocationQuery('')}
      className="absolute right-3 top-3 text-gray-500 cursor-pointer"
    >
      ×
    </span>
  )}
  {locationSuggestions.length > 0 && (
    <ul className="absolute left-0 right-0 top-14 bg-white shadow-lg rounded-md z-50 max-h-60 overflow-y-auto border">
      {locationSuggestions.map((loc, idx) => (
        <li
          key={idx}
          className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
          onClick={() => {
            setLocationQuery(loc.display_name);
            setLocationSuggestions([]);
          }}
        >
          <MapPin className="h-4 w-4 text-gray-500" />
          <span>{loc.display_name}</span>
        </li>
      ))}
    </ul>
  )}
</div>

            <button
              className="px-6 py-3 rounded-md font-semibold shadow"
              style={{ backgroundColor: colors.surface, color: colors.primary }}
              onClick={() => {
                const search = searchQuery.toLowerCase();
                const location = locationQuery.toLowerCase();
                const filtered = jobs.filter(job =>
                  job.title.toLowerCase().includes(search) &&
                  job.location.toLowerCase().includes(location)
                );
                setFilteredJobs(filtered);
                setSelectedJob(filtered[0] || null);
              }}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Recommended Jobs</h2>
          {loading ? (
            <div className="text-center text-sm">Analyzing jobs with AI...</div>
          ) : (
            filteredJobs.map(job => (
              <motion.div
                key={job.id}
                className="rounded-lg p-4 shadow-sm cursor-pointer"
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300 }} style={{ border: `1px solid ${colors.border}`, backgroundColor: selectedJob?.id === job.id ? colors.surface : colors.background }}
                onClick={() => setSelectedJob(job)}
              >
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      {job.title} <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: colors.accent, color: colors.accentText }}>AI Pick</span>
                    </h3>
                    <p className="text-sm">{job.company} - {job.location}</p>
                    <p className="text-sm italic">{job.salary}</p>
                    <div className="mt-2 flex gap-2 text-xs flex-wrap">
                      {job.badges.map((badge, i) => (
                        <span key={i} className="px-2 py-1 rounded-full" style={{ backgroundColor: colors.badge }}>{badge}</span>
                      ))}
                    </div>
                    <div className="mt-2 text-xs font-semibold">
                      🔍 Match Score: {job.score}%
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSaveJob(job.id); }}
                    className="text-sm"
                    style={{ color: colors.text }}
                  >
                    {savedJobs.has(job.id) ? <Bookmark /> : <BookmarkPlus />}
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div className="md:col-span-2 transition-all duration-500 ease-in-out">
          {selectedJob ? (
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
              <h2 className="text-xl font-bold mb-2">{selectedJob.title}</h2>
              <p className="text-sm">{selectedJob.company} - {selectedJob.location}</p>
              <p className="text-sm italic mb-4">{selectedJob.salary}</p>
              <div className="text-sm whitespace-pre-line mb-4">
                {selectedJob.aboutJob}
              </div>
              {selectedJob.job_url && (
                <a
                  href={selectedJob.job_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-4 underline"
                  style={{ color: colors.primary }}
                >
                  View original job posting
                </a>
              )}
              <button
                onClick={() => handleApplyToJob(selectedJob)}
                disabled={appliedJobs.has(selectedJob.id)}
                className={`w-full py-2 mt-4 rounded-md font-semibold ${appliedJobs.has(selectedJob.id) ? 'cursor-not-allowed' : ''}`}
                style={{ backgroundColor: appliedJobs.has(selectedJob.id) ? colors.success : colors.primary, color: colors.primaryText }}
              >
                {appliedJobs.has(selectedJob.id) ? 'Applied' : 'Apply Now'}
              </button>
            </div>
          ) : (
            <div className="text-sm text-center">Select a job to see details</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FindJobs;
