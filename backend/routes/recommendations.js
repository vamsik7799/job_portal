// ===============================================
// JOB RECOMMENDATIONS ROUTES
// ===============================================
// backend/routes/recommendations.js

const express = require('express');
const mongoose = require('mongoose');
const Job = require('../models/Job');
const Profile = require('../models/Profile');
const Application = require('../models/Application');
const router = express.Router();

// @desc    Get personalized job recommendations for user
// @route   GET /api/recommendations
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { 
      userId, 
      limit = 10, 
      page = 1,
      excludeApplied = 'true',
      minMatchScore = 0,
      sortBy = 'matchScore' // matchScore, postedDate, salary
    } = req.query;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    // Get user profile for personalization
    const profile = await Profile.findOne({ userId });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'User profile not found. Please create a profile first.'
      });
    }

    // Get user's applied job IDs to exclude
    let excludeJobIds = [];
    if (excludeApplied === 'true') {
      const applications = await Application.find({ userId }).select('jobId');
      excludeJobIds = applications.map(app => app.jobId);
    }

    // Build base match query
    let matchQuery = {
      isActive: true,
      status: 'active',
      _id: { $nin: excludeJobIds }
    };

    // Add expiration filter - only show jobs not past deadline
    matchQuery.$or = [
      { applicationDeadline: { $exists: false } },
      { applicationDeadline: { $gte: new Date() } }
    ];

    // Location preference matching
    if (profile.jobPreferences?.workLocation && profile.jobPreferences.workLocation !== 'any') {
      if (profile.jobPreferences.workLocation === 'remote') {
        matchQuery.workLocation = 'remote';
      } else if (profile.location?.city) {
        matchQuery.$or = [
          { 'location.city': { $regex: profile.location.city, $options: 'i' } },
          { workLocation: 'remote' },
          { workLocation: 'hybrid' }
        ];
      }
    }

    // Work type preference
    if (profile.jobPreferences?.workType && profile.jobPreferences.workType !== 'any') {
      matchQuery.jobType = profile.jobPreferences.workType;
    }

    // Salary range matching
    if (profile.jobPreferences?.salaryRange?.min) {
      matchQuery.$and = [
        {
          $or: [
            { 'salary.max': { $gte: profile.jobPreferences.salaryRange.min } },
            { 'salary.max': { $exists: false } },
            { 'salary.min': { $exists: false } }
          ]
        }
      ];
    }

    const limitNumber = parseInt(limit, 10);
    const pageNumber = parseInt(page, 10);
    const skip = (pageNumber - 1) * limitNumber;

    // Aggregation pipeline for scoring and ranking
    const pipeline = [
      { $match: matchQuery },
      {
        $addFields: {
          matchScore: {
            $round: [
              {
                $add: [
                  // Skills matching score (0-40 points)
                  {
                    $cond: {
                      if: { $gt: [{ $size: '$skills' }, 0] },
                      then: {
                        $multiply: [
                          {
                            $divide: [
                              {
                                $size: {
                                  $filter: {
                                    input: '$skills',
                                    cond: {
                                      $in: [
                                        '$$this.name',
                                        profile.skills?.map(s => s.name) || []
                                      ]
                                    }
                                  }
                                }
                              },
                              { $size: '$skills' }
                            ]
                          },
                          40
                        ]
                      },
                      else: 0
                    }
                  },
                  
                  // Job title matching (0-25 points)
                  {
                    $cond: {
                      if: {
                        $and: [
                          { $ne: [profile.jobPreferences?.desiredRoles, null] },
                          { $gt: [{ $size: profile.jobPreferences?.desiredRoles || [] }, 0] }
                        ]
                      },
                      then: {
                        $cond: {
                          if: {
                            $anyElementTrue: {
                              $map: {
                                input: profile.jobPreferences.desiredRoles || [],
                                as: 'role',
                                in: {
                                  $regexMatch: {
                                    input: '$title',
                                    regex: '$$role',
                                    options: 'i'
                                  }
                                }
                              }
                            }
                          },
                          then: 25,
                          else: 0
                        }
                      },
                      else: 0
                    }
                  },
                  
                  // Experience level matching (0-15 points)
                  {
                    $cond: {
                      if: {
                        $or: [
                          { $eq: ['$experienceLevel', 'entry'] },
                          {
                            $and: [
                              { $eq: ['$experienceLevel', 'mid'] },
                              { $gte: [profile.totalExperience || 0, 2] },
                              { $lte: [profile.totalExperience || 0, 7] }
                            ]
                          },
                          {
                            $and: [
                              { $eq: ['$experienceLevel', 'senior'] },
                              { $gte: [profile.totalExperience || 0, 5] }
                            ]
                          },
                          {
                            $and: [
                              { $eq: ['$experienceLevel', 'lead'] },
                              { $gte: [profile.totalExperience || 0, 8] }
                            ]
                          }
                        ]
                      },
                      then: 15,
                      else: 0
                    }
                  },
                  
                  // Location preference (0-10 points)
                  {
                    $cond: {
                      if: {
                        $or: [
                          { $eq: ['$workLocation', 'remote'] },
                          {
                            $and: [
                              { $ne: [profile.location?.city, null] },
                              {
                                $regexMatch: {
                                  input: '$location.city',
                                  regex: profile.location?.city || '',
                                  options: 'i'
                                }
                              }
                            ]
                          }
                        ]
                      },
                      then: 10,
                      else: 0
                    }
                  },
                  
                  // Recent posting bonus (0-5 points)
                  {
                    $cond: {
                      if: {
                        $gte: [
                          '$postedDate',
                          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                        ]
                      },
                      then: 5,
                      else: 0
                    }
                  },
                  
                  // Company size preference (0-5 points)
                  {
                    $cond: {
                      if: {
                        $in: ['$companyDetails.size', ['startup', 'small', 'medium']]
                      },
                      then: 5,
                      else: 0
                    }
                  }
                ]
              },
              0
            ]
          }
        }
      },
      
      // Filter by minimum match score
      { $match: { matchScore: { $gte: parseInt(minMatchScore) } } },
      
      // Sort based on preference
      {
        $sort: sortBy === 'postedDate' 
          ? { postedDate: -1 }
          : sortBy === 'salary'
          ? { 'salary.max': -1, matchScore: -1 }
          : { matchScore: -1, postedDate: -1 }
      },
      
      // Pagination
      { $skip: skip },
      { $limit: limitNumber },
      
      // Project fields for response
      {
        $project: {
          title: 1,
          company: 1,
          description: 1,
          location: 1,
          workLocation: 1,
          jobType: 1,
          salary: 1,
          skills: 1,
          experienceLevel: 1,
          postedDate: 1,
          applicationDeadline: 1,
          matchScore: 1,
          'companyDetails.industry': 1,
          'companyDetails.size': 1,
          'metrics.views': 1,
          'metrics.applications': 1,
          isActive: 1,
          isFeatured: 1
        }
      }
    ];

    const recommendations = await Job.aggregate(pipeline);

    // Get total count for pagination
    const totalPipeline = [
      { $match: matchQuery },
      {
        $addFields: {
          matchScore: {
            $add: [
              // Simplified scoring for count (same logic but without $round for performance)
              {
                $cond: {
                  if: { $gt: [{ $size: '$skills' }, 0] },
                  then: {
                    $multiply: [
                      {
                        $divide: [
                          {
                            $size: {
                              $filter: {
                                input: '$skills',
                                cond: {
                                  $in: [
                                    '$$this.name',
                                    profile.skills?.map(s => s.name) || []
                                  ]
                                }
                              }
                            }
                          },
                          { $size: '$skills' }
                        ]
                      },
                      40
                    ]
                  },
                  else: 0
                }
              }
            ]
          }
        }
      },
      { $match: { matchScore: { $gte: parseInt(minMatchScore) } } },
      { $count: 'total' }
    ];

    const totalResult = await Job.aggregate(totalPipeline);
    const total = totalResult.length > 0 ? totalResult[0].total : 0;

    // Calculate recommendation insights
    const insights = {
      averageMatchScore: recommendations.length > 0 
        ? Math.round(recommendations.reduce((sum, job) => sum + job.matchScore, 0) / recommendations.length)
        : 0,
      topMatchingSkills: getTopMatchingSkills(recommendations, profile.skills || []),
      recommendationFactors: {
        skillsMatched: profile.skills?.length || 0,
        locationPreference: profile.location?.city || 'Any',
        workType: profile.jobPreferences?.workType || 'Any',
        workLocation: profile.jobPreferences?.workLocation || 'Any',
        salaryRange: profile.jobPreferences?.salaryRange || null
      }
    };

    res.json({
      success: true,
      count: recommendations.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: recommendations,
      insights,
      personalization: {
        basedOn: {
          skills: profile.skills?.length || 0,
          experience: profile.totalExperience || 0,
          location: profile.location?.city || null,
          desiredRoles: profile.jobPreferences?.desiredRoles?.length || 0,
          preferences: {
            workType: profile.jobPreferences?.workType || null,
            workLocation: profile.jobPreferences?.workLocation || null,
            salaryRange: profile.jobPreferences?.salaryRange || null
          }
        },
        excludedApplications: excludeJobIds.length
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get similar jobs to a specific job
// @route   GET /api/recommendations/similar/:jobId
// @access  Public
router.get('/similar/:jobId', async (req, res, next) => {
  try {
    const { limit = 5, userId } = req.query;
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid job ID format'
      });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    const limitNumber = parseInt(limit, 10);

    // Get user's applied jobs to exclude if userId provided
    let excludeJobIds = [job._id];
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      const applications = await Application.find({ userId }).select('jobId');
      excludeJobIds = [...excludeJobIds, ...applications.map(app => app.jobId)];
    }

    // Find similar jobs based on skills, company, industry, and title
    const similarJobs = await Job.aggregate([
      {
        $match: {
          _id: { $nin: excludeJobIds },
          isActive: true,
          status: 'active'
        }
      },
      {
        $addFields: {
          similarityScore: {
            $round: [
              {
                $add: [
                  // Skills similarity (0-50 points)
                  {
                    $cond: {
                      if: {
                        $and: [
                          { $gt: [{ $size: '$skills' }, 0] },
                          { $gt: [{ $size: job.skills || [] }, 0] }
                        ]
                      },
                      then: {
                        $multiply: [
                          {
                            $divide: [
                              {
                                $size: {
                                  $setIntersection: [
                                    { $map: { input: '$skills', as: 's', in: '$$s.name' } },
                                    { $map: { input: job.skills || [], as: 's', in: '$$s.name' } }
                                  ]
                                }
                              },
                              { $max: [{ $size: '$skills' }, { $size: job.skills || [] }] }
                            ]
                          },
                          50
                        ]
                      },
                      else: 0
                    }
                  },
                  
                  // Same company (25 points)
                  {
                    $cond: {
                      if: { $eq: ['$company', job.company] },
                      then: 25,
                      else: 0
                    }
                  },
                  
                  // Same industry (15 points)
                  {
                    $cond: {
                      if: { $eq: ['$companyDetails.industry', job.companyDetails?.industry] },
                      then: 15,
                      else: 0
                    }
                  },
                  
                  // Similar job title (10 points)
                  {
                    $cond: {
                      if: {
                        $regexMatch: {
                          input: '$title',
                          regex: job.title.split(' ').slice(0, 2).join('|'),
                          options: 'i'
                        }
                      },
                      then: 10,
                      else: 0
                    }
                  },
                  
                  // Same experience level (5 points)
                  {
                    $cond: {
                      if: { $eq: ['$experienceLevel', job.experienceLevel] },
                      then: 5,
                      else: 0
                    }
                  },
                  
                  // Same work location type (5 points)
                  {
                    $cond: {
                      if: { $eq: ['$workLocation', job.workLocation] },
                      then: 5,
                      else: 0
                    }
                  }
                ]
              },
              0
            ]
          }
        }
      },
      { $match: { similarityScore: { $gt: 0 } } },
      { $sort: { similarityScore: -1, postedDate: -1 } },
      { $limit: limitNumber },
      {
        $project: {
          title: 1,
          company: 1,
          description: 1,
          location: 1,
          workLocation: 1,
          jobType: 1,
          salary: 1,
          skills: 1,
          experienceLevel: 1,
          postedDate: 1,
          similarityScore: 1,
          'companyDetails.industry': 1,
          'companyDetails.size': 1
        }
      }
    ]);

    res.json({
      success: true,
      count: similarJobs.length,
      data: similarJobs,
      basedOn: {
        jobId: job._id,
        title: job.title,
        company: job.company,
        skills: job.skills?.map(s => s.name) || [],
        industry: job.companyDetails?.industry
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get trending jobs (most viewed/applied)
// @route   GET /api/recommendations/trending
// @access  Public
router.get('/trending', async (req, res, next) => {
  try {
    const { limit = 10, timeframe = '7d' } = req.query;
    
    const limitNumber = parseInt(limit, 10);
    
    // Calculate date filter based on timeframe
    let dateFilter;
    switch (timeframe) {
      case '1d':
        dateFilter = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);
        break;
      case '3d':
        dateFilter = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
        break;
      case '7d':
        dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }

    const trendingJobs = await Job.aggregate([
      {
        $match: {
          isActive: true,
          status: 'active',
          postedDate: { $gte: dateFilter }
        }
      },
      {
        $addFields: {
          trendingScore: {
            $add: [
              { $multiply: ['$metrics.views', 1] },
              { $multiply: ['$metrics.applications', 10] },
              {
                $cond: {
                  if: { $eq: ['$isFeatured', true] },
                  then: 50,
                  else: 0
                }
              }
            ]
          }
        }
      },
      { $sort: { trendingScore: -1, postedDate: -1 } },
      { $limit: limitNumber },
      {
        $project: {
          title: 1,
          company: 1,
          description: 1,
          location: 1,
          workLocation: 1,
          jobType: 1,
          salary: 1,
          skills: 1,
          experienceLevel: 1,
          postedDate: 1,
          trendingScore: 1,
          'metrics.views': 1,
          'metrics.applications': 1,
          'companyDetails.industry': 1,
          isFeatured: 1
        }
      }
    ]);

    res.json({
      success: true,
      count: trendingJobs.length,
      data: trendingJobs,
      timeframe,
      period: `Last ${timeframe}`
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get recommendations by skill
// @route   GET /api/recommendations/by-skill/:skillName
// @access  Public
router.get('/by-skill/:skillName', async (req, res, next) => {
  try {
    const { limit = 10, page = 1, userId } = req.query;
    const { skillName } = req.params;
    
    const limitNumber = parseInt(limit, 10);
    const pageNumber = parseInt(page, 10);
    const skip = (pageNumber - 1) * limitNumber;

    // Get user's applied jobs to exclude if userId provided
    let excludeJobIds = [];
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      const applications = await Application.find({ userId }).select('jobId');
      excludeJobIds = applications.map(app => app.jobId);
    }

    const skillJobs = await Job.aggregate([
      {
        $match: {
          'skills.name': { $regex: skillName, $options: 'i' },
          isActive: true,
          status: 'active',
          _id: { $nin: excludeJobIds }
        }
      },
      {
        $addFields: {
          skillRelevance: {
            $size: {
              $filter: {
                input: '$skills',
                cond: {
                  $regexMatch: {
                    input: '$$this.name',
                    regex: skillName,
                    options: 'i'
                  }
                }
              }
            }
          }
        }
      },
      { $sort: { skillRelevance: -1, postedDate: -1 } },
      { $skip: skip },
      { $limit: limitNumber },
      {
        $project: {
          title: 1,
          company: 1,
          description: 1,
          location: 1,
          workLocation: 1,
          jobType: 1,
          salary: 1,
          skills: 1,
          experienceLevel: 1,
          postedDate: 1,
          skillRelevance: 1,
          'companyDetails.industry': 1
        }
      }
    ]);

    // Get total count
    const total = await Job.countDocuments({
      'skills.name': { $regex: skillName, $options: 'i' },
      isActive: true,
      status: 'active',
      _id: { $nin: excludeJobIds }
    });

    res.json({
      success: true,
      count: skillJobs.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: skillJobs,
      skill: skillName
    });
  } catch (error) {
    next(error);
  }
});

// Helper function to get top matching skills
function getTopMatchingSkills(jobs, userSkills) {
  const skillMatches = {};
  
  jobs.forEach(job => {
    if (job.skills) {
      job.skills.forEach(jobSkill => {
        const matchingUserSkill = userSkills.find(
          userSkill => userSkill.name.toLowerCase() === jobSkill.name.toLowerCase()
        );
        if (matchingUserSkill) {
          skillMatches[jobSkill.name] = (skillMatches[jobSkill.name] || 0) + 1;
        }
      });
    }
  });

  return Object.entries(skillMatches)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([skill, count]) => ({ skill, matchCount: count }));
}

module.exports = router;