// PostJob.js – Enhanced Employer Job Posting
import React, { useState } from 'react';

const PostJob = () => {
  const [formData, setFormData] = useState({
    title: '',
    company_name: '',
    location: '',
    min_salary: '',
    max_salary: '',
    description: '',
    work_type: 'FULL_TIME',
    remote_allowed: false,
    industry: '',
    experience: '',
    skills_desc: ''
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newJob = {
      ...formData,
      job_id: Date.now().toString(),
      posted_time: Date.now(),
      formatted_work_type: formData.work_type,
      normalized_salary: formData.max_salary,
      job_posting_url: '',
      application_url: '',
      application_type: 'ComplexOnsiteApply',
      currency: 'USD',
      compensation_type: 'BASE_SALARY'
    };

    try {
      const res = await fetch('http://localhost:5000/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newJob)
      });

      if (res.ok) {
        alert('Job posted successfully!');
        setFormData({
          title: '', company_name: '', location: '', min_salary: '', max_salary: '',
          description: '', work_type: 'FULL_TIME', remote_allowed: false,
          industry: '', experience: '', skills_desc: ''
        });
      } else {
        alert('Failed to post job');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('Error posting job');
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">Post a Job</h1>
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Job Basics */}
        <section>
          <h2 className="text-xl font-semibold mb-2">Job Basics</h2>
          <input name="title" value={formData.title} onChange={handleChange} placeholder="Job Title" className="w-full border p-2 rounded mb-3" required />
          <input name="company_name" value={formData.company_name} onChange={handleChange} placeholder="Company Name" className="w-full border p-2 rounded mb-3" required />
          <input name="location" value={formData.location} onChange={handleChange} placeholder="Location (City, State or Remote)" className="w-full border p-2 rounded mb-3" required />
        </section>

        {/* Compensation */}
        <section>
          <h2 className="text-xl font-semibold mb-2">Work & Compensation</h2>
          <div className="flex gap-4 mb-3">
            <input name="min_salary" value={formData.min_salary} onChange={handleChange} placeholder="Min Salary" className="w-1/2 border p-2 rounded" />
            <input name="max_salary" value={formData.max_salary} onChange={handleChange} placeholder="Max Salary" className="w-1/2 border p-2 rounded" />
          </div>
          <div className="flex gap-4 items-center">
            <select name="work_type" value={formData.work_type} onChange={handleChange} className="border p-2 rounded">
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </select>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="remote_allowed" checked={formData.remote_allowed} onChange={handleChange} /> Remote Allowed
            </label>
          </div>
        </section>

        {/* Description */}
        <section>
          <h2 className="text-xl font-semibold mb-2">Job Description</h2>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Write a compelling job description..."
            className="w-full border p-2 rounded"
            rows="6"
            required
          />
        </section>

        {/* Skills & Info */}
        <section>
          <h2 className="text-xl font-semibold mb-2">Skills & Info</h2>
          <input name="skills_desc" value={formData.skills_desc} onChange={handleChange} placeholder="Required Skills (e.g., JavaScript, AI, Cloud)" className="w-full border p-2 rounded mb-3" />
          <input name="experience" value={formData.experience} onChange={handleChange} placeholder="Experience Level (Entry, Mid, Senior)" className="w-full border p-2 rounded mb-3" />
          <input name="industry" value={formData.industry} onChange={handleChange} placeholder="Industry (e.g., Tech, Finance, Education)" className="w-full border p-2 rounded" />
        </section>

        <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
          Post Job
        </button>
      </form>
    </div>
  );
};

export default PostJob;
