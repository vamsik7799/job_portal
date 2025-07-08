// ===============================================
// DASHBOARD ROUTES
// ===============================================
// backend/routes/dashboard.js

const express = require('express');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const Profile = require('../models/Profile');
const Job = require('../models/Job');
const router = express.Router();

// @desc    Get dashboard statistics for user
// @route   GET /api/dashboard/stats
// @access  Public
router.get('/stats', async (req, res, next) => {
  try {
    const { userId } = req.query;
    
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

    // Parallel queries for better performance
    const [
      applicationStats,
      profileData,
      recentApplications,
      interviewStats,
      savedJobsCount
    ] = await Promise.all([
      // Application statistics
      Application.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        {
          $group: {
            _id: null,
            totalApplications: { $sum: 1 },
            statusBreakdown: {
              $push: '$status'
            },
            avgDaysSinceApplication: {
              $avg: { $divide: [{ $subtract: [new Date(), '$appliedDate'] }, 1000 * 60 * 60 * 24] }
            },
            recentApplications24h: {
              $sum: {
                $cond: [
                  { $gte: ['$appliedDate', new Date(Date.now() - 24 * 60 * 60 * 1000)] },
                  1,
                  0
                ]
              }
            },
            recentApplications48h: {
              $sum: {
                $cond: [
                  { $gte: ['$appliedDate', new Date(Date.now() - 48 * 60 * 60 * 1000)] },
                  1,
                  0
                ]
              }
            },
            recentApplications7d: {
              $sum: {
                $cond: [
                  { $gte: ['$appliedDate', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)] },
                  1,
                  0
                ]
              }
            },
            recentApplications30d: {
              $sum: {
                $cond: [
                  { $gte: ['$appliedDate', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]),
      
      // Profile data for analytics
      Profile.findOne({ userId }).select('analytics profileCompletion createdAt'),
      
      // Recent applications for trends
      Application.find({ userId })
        .sort({ appliedDate: -1 })
        .limit(30)
        .select('appliedDate status jobTitle company location'),
        
      // Interview statistics
      Application.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        { $unwind: { path: '$interviews', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: null,
            totalInterviews: {
              $sum: { $cond: [{ $ifNull: ['$interviews', false] }, 1, 0] }
            },
            scheduledInterviews: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ifNull: ['$interviews', false] },
                      { $eq: ['$interviews.status', 'scheduled'] },
                      { $gte: ['$interviews.scheduledDate', new Date()] }
                    ]
                  },
                  1,
                  0
                ]
              }
            },
            completedInterviews: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ifNull: ['$interviews', false] },
                      { $eq: ['$interviews.status', 'completed'] }
                    ]
                  },
                  1,
                  0
                ]
              }
            },
            upcomingInterviews: {
              $push: {
                $cond: [
                  {
                    $and: [
                      { $ifNull: ['$interviews', false] },
                      { $eq: ['$interviews.status', 'scheduled'] },
                      { $gte: ['$interviews.scheduledDate', new Date()] }
                    ]
                  },
                  {
                    date: '$interviews.scheduledDate',
                    type: '$interviews.type',
                    company: '$company',
                    jobTitle: '$jobTitle'
                  },
                  '$$REMOVE'
                ]
              }
            }
          }
        }
      ]),

      // Saved jobs count (placeholder - implement based on your saved jobs model)
      Promise.resolve(Math.floor(Math.random() * 15) + 5) // Mock data for now
    ]);

    // Process application statistics
    const appStats = applicationStats[0] || {
      totalApplications: 0,
      statusBreakdown: [],
      avgDaysSinceApplication: 0,
      recentApplications24h: 0,
      recentApplications48h: 0,
      recentApplications7d: 0,
      recentApplications30d: 0
    };

    // Count status breakdown
    const statusCounts = appStats.statusBreakdown.reduce((acc, status) => {
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    // Process interview statistics
    const intStats = interviewStats[0] || {
      totalInterviews: 0,
      scheduledInterviews: 0,
      completedInterviews: 0,
      upcomingInterviews: []
    };

    // Calculate response rate
    const responseRate = appStats.totalApplications > 0 
      ? Math.round(((statusCounts.under_review || 0) + (statusCounts.interview_scheduled || 0) + (statusCounts.interview_completed || 0)) / appStats.totalApplications * 100)
      : 0;

    // Calculate application velocity (applications per week)
    const applicationVelocity = appStats.recentApplications7d;

    // Generate insights based on data
    const insights = [];
    
    if (appStats.recentApplications7d === 0) {
      insights.push({
        type: 'warning',
        message: 'No applications in the last 7 days',
        suggestion: 'Consider applying to more jobs to increase your chances'
      });
    } else if (appStats.recentApplications7d > 5) {
      insights.push({
        type: 'success',
        message: `Great job! ${appStats.recentApplications7d} applications this week`,
        suggestion: 'Keep up the momentum'
      });
    }

    if (intStats.scheduledInterviews > 0) {
      insights.push({
        type: 'info',
        message: `${intStats.scheduledInterviews} upcoming interview${intStats.scheduledInterviews > 1 ? 's' : ''}`,
        suggestion: 'Prepare well and good luck!'
      });
    }

    if (responseRate > 30) {
      insights.push({
        type: 'success',
        message: `${responseRate}% response rate from employers`,
        suggestion: 'Your profile is attracting attention!'
      });
    } else if (responseRate < 10 && appStats.totalApplications > 5) {
      insights.push({
        type: 'warning',
        message: `${responseRate}% response rate`,
        suggestion: 'Consider updating your resume or profile'
      });
    }

    if ((profileData?.profileCompletion || 0) < 80) {
      insights.push({
        type: 'info',
        message: 'Profile completion below 80%',
        suggestion: 'Complete your profile to get better job matches'
      });
    }

    // Build the comprehensive stats response
    const stats = {
      // Main dashboard numbers (for the stats cards)
      totalApplications: appStats.totalApplications,
      recentApplications: appStats.recentApplications24h, // Default to 24h
      savedJobs: savedJobsCount,
      interviewsScheduled: intStats.scheduledInterviews,

      // Detailed breakdowns
      applicationsByStatus: statusCounts,
      applicationsByTimeframe: {
        last24h: appStats.recentApplications24h,
        last48h: appStats.recentApplications48h,
        last7d: appStats.recentApplications7d,
        last30d: appStats.recentApplications30d
      },

      // Interview details
      interviews: {
        total: intStats.totalInterviews,
        scheduled: intStats.scheduledInterviews,
        completed: intStats.completedInterviews,
        upcoming: intStats.upcomingInterviews.slice(0, 3) // Next 3 interviews
      },

      // Performance metrics
      metrics: {
        responseRate: responseRate,
        averageDaysSinceApplication: Math.round(appStats.avgDaysSinceApplication || 0),
        applicationVelocity: applicationVelocity,
        profileViews: profileData?.analytics?.profileViews || 0,
        profileCompletion: profileData?.profileCompletion || 0
      },

      // Trends and insights
      trends: {
        weeklyApplications: appStats.recentApplications7d,
        monthlyApplications: appStats.recentApplications30d,
        applicationTrend: appStats.recentApplications7d > appStats.recentApplications30d / 4 ? 'increasing' : 'stable',
        busyDays: calculateBusyDays(recentApplications)
      },

      // Actionable insights
      insights: insights,

      // Quick stats for the sidebar
      quickStats: {
        applicationsThisWeek: appStats.recentApplications7d,
        savedForLater: savedJobsCount,
        memberSince: profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString() : 'Recently',
        lastActivity: recentApplications.length > 0 
          ? new Date(recentApplications[0].appliedDate).toLocaleDateString()
          : 'No recent activity'
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get dashboard activity feed
// @route   GET /api/dashboard/activity
// @access  Public
router.get('/activity', async (req, res, next) => {
  try {
    const { userId, limit = 20 } = req.query;
    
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

    const limitNumber = parseInt(limit, 10);

    // Get recent activities
    const applications = await Application.find({ userId })
      .sort({ lastUpdated: -1 })
      .limit(limitNumber)
      .select('jobTitle company status lastUpdated appliedDate interviews followUps')
      .lean();

    // Format activities for timeline
    const activities = [];
    
    applications.forEach(app => {
      // Application submitted
      activities.push({
        id: `app_${app._id}`,
        type: 'application_submitted',
        title: 'Application Submitted',
        description: `Applied for ${app.jobTitle} at ${app.company}`,
        date: app.appliedDate,
        jobTitle: app.jobTitle,
        company: app.company,
        icon: 'briefcase',
        status: 'completed'
      });

      // Status changes
      if (app.status !== 'applied') {
        activities.push({
          id: `status_${app._id}`,
          type: 'status_change',
          title: 'Application Status Updated',
          description: `Status changed to ${app.status.replace('_', ' ')}`,
          date: app.lastUpdated,
          jobTitle: app.jobTitle,
          company: app.company,
          icon: getStatusIcon(app.status),
          status: app.status
        });
      }

      // Interviews
      if (app.interviews && app.interviews.length > 0) {
        app.interviews.forEach(interview => {
          activities.push({
            id: `interview_${app._id}_${interview._id}`,
            type: 'interview_scheduled',
            title: `${interview.type} Interview ${interview.status}`,
            description: `${interview.type} interview for ${app.jobTitle} at ${app.company}`,
            date: interview.scheduledDate,
            jobTitle: app.jobTitle,
            company: app.company,
            icon: 'calendar',
            status: interview.status,
            interviewType: interview.type
          });
        });
      }

      // Follow-ups
      if (app.followUps && app.followUps.length > 0) {
        app.followUps.forEach(followUp => {
          activities.push({
            id: `followup_${app._id}_${followUp._id}`,
            type: 'follow_up',
            title: 'Follow-up Sent',
            description: `${followUp.method} follow-up for ${app.jobTitle}`,
            date: followUp.date,
            jobTitle: app.jobTitle,
            company: app.company,
            icon: 'mail',
            status: 'completed',
            method: followUp.method
          });
        });
      }
    });

    // Sort all activities by date (most recent first)
    const sortedActivities = activities
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limitNumber);

    // Group activities by date for better organization
    const groupedActivities = groupActivitiesByDate(sortedActivities);

    res.json({
      success: true,
      count: sortedActivities.length,
      data: sortedActivities,
      grouped: groupedActivities
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get application trends
// @route   GET /api/dashboard/trends
// @access  Public
router.get('/trends', async (req, res, next) => {
  try {
    const { userId, period = '30d' } = req.query;
    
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

    // Calculate date range based on period
    let startDate;
    let groupBy;
    
    switch (period) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dayOfYear: '$appliedDate' };
        break;
      case '30d':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        groupBy = { $dayOfYear: '$appliedDate' };
        break;
      case '90d':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        groupBy = { $week: '$appliedDate' };
        break;
      case '1y':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        groupBy = { $month: '$appliedDate' };
        break;
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        groupBy = { $dayOfYear: '$appliedDate' };
    }

    // Get application trends
    const applicationTrends = await Application.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(userId),
          appliedDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          applications: { $sum: 1 },
          companies: { $addToSet: '$company' },
          statuses: { $push: '$status' }
        }
      },
      {
        $addFields: {
          uniqueCompanies: { $size: '$companies' },
          responseRate: {
            $multiply: [
              {
                $divide: [
                  {
                    $size: {
                      $filter: {
                        input: '$statuses',
                        cond: { $ne: ['$$this', 'applied'] }
                      }
                    }
                  },
                  { $size: '$statuses' }
                ]
              },
              100
            ]
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get status trends
    const statusTrends = await Application.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(userId),
          appliedDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgDays: {
            $avg: {
              $divide: [
                { $subtract: [new Date(), '$appliedDate'] },
                1000 * 60 * 60 * 24
              ]
            }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get company diversity
    const companyTrends = await Application.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(userId),
          appliedDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$company',
          applications: { $sum: 1 },
          statuses: { $push: '$status' },
          lastApplication: { $max: '$appliedDate' }
        }
      },
      {
        $addFields: {
          responseRate: {
            $multiply: [
              {
                $divide: [
                  {
                    $size: {
                      $filter: {
                        input: '$statuses',
                        cond: { $ne: ['$$this', 'applied'] }
                      }
                    }
                  },
                  { $size: '$statuses' }
                ]
              },
              100
            ]
          }
        }
      },
      { $sort: { applications: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        period,
        applications: applicationTrends,
        statuses: statusTrends,
        companies: companyTrends,
        summary: {
          totalApplications: applicationTrends.reduce((sum, item) => sum + item.applications, 0),
          averagePerPeriod: applicationTrends.length > 0 
            ? Math.round(applicationTrends.reduce((sum, item) => sum + item.applications, 0) / applicationTrends.length)
            : 0,
          uniqueCompanies: companyTrends.length,
          mostActiveStatus: statusTrends.length > 0 ? statusTrends[0]._id : 'applied'
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get personalized dashboard insights
// @route   GET /api/dashboard/insights
// @access  Public
router.get('/insights', async (req, res, next) => {
  try {
    const { userId } = req.query;
    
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

    // Get comprehensive data for insights
    const [applications, profile] = await Promise.all([
      Application.find({ userId }).sort({ appliedDate: -1 }),
      Profile.findOne({ userId })
    ]);

    const insights = [];

    // Profile completion insights
    if (profile && profile.profileCompletion < 80) {
      insights.push({
        type: 'profile',
        priority: 'high',
        title: 'Complete Your Profile',
        message: `Your profile is ${profile.profileCompletion}% complete`,
        action: 'Complete missing sections to improve job matching',
        impact: 'Better job recommendations and higher response rates'
      });
    }

    // Application pattern insights
    if (applications.length > 0) {
      const last7Days = applications.filter(app => 
        app.appliedDate >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      );
      
      const last30Days = applications.filter(app => 
        app.appliedDate >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      );

      // Application frequency insight
      if (last7Days.length === 0 && applications.length > 0) {
        insights.push({
          type: 'activity',
          priority: 'medium',
          title: 'Stay Active',
          message: 'No applications in the last 7 days',
          action: 'Apply to 2-3 jobs this week to maintain momentum',
          impact: 'Consistent activity increases your chances of finding the right role'
        });
      }

      // Response rate insight
      const responsiveApps = applications.filter(app => 
        ['under_review', 'interview_scheduled', 'interview_completed', 'offer_received'].includes(app.status)
      );
      
      const responseRate = (responsiveApps.length / applications.length) * 100;
      
      if (responseRate < 15 && applications.length >= 5) {
        insights.push({
          type: 'performance',
          priority: 'high',
          title: 'Improve Response Rate',
          message: `${Math.round(responseRate)}% of applications receive responses`,
          action: 'Consider updating your resume or targeting more relevant positions',
          impact: 'Higher response rates lead to more interview opportunities'
        });
      } else if (responseRate > 30) {
        insights.push({
          type: 'performance',
          priority: 'positive',
          title: 'Great Response Rate!',
          message: `${Math.round(responseRate)}% response rate is excellent`,
          action: 'Keep applying to similar roles and companies',
          impact: 'Your profile and applications are attracting attention'
        });
      }

      // Interview conversion insight
      const interviewApps = applications.filter(app => 
        ['interview_scheduled', 'interview_completed'].includes(app.status)
      );
      
      if (interviewApps.length > 0) {
        insights.push({
          type: 'progress',
          priority: 'positive',
          title: 'Interview Pipeline',
          message: `${interviewApps.length} application${interviewApps.length > 1 ? 's have' : ' has'} reached interview stage`,
          action: 'Prepare thoroughly and follow up professionally',
          impact: 'Strong interview performance leads to job offers'
        });
      }
    }

    // Job market insights based on profile
    if (profile && profile.skills && profile.skills.length > 0) {
      const primarySkill = profile.skills[0].name;
      insights.push({
        type: 'market',
        priority: 'info',
        title: 'Market Opportunity',
        message: `${primarySkill} is a highly sought-after skill`,
        action: 'Highlight this skill prominently in applications',
        impact: 'Skills-based matching improves job discovery'
      });
    }

    res.json({
      success: true,
      data: {
        insights,
        summary: {
          totalInsights: insights.length,
          highPriority: insights.filter(i => i.priority === 'high').length,
          positiveInsights: insights.filter(i => i.priority === 'positive').length
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// Helper functions
function calculateBusyDays(applications) {
  const dayCount = {};
  applications.forEach(app => {
    const day = new Date(app.appliedDate).getDay();
    dayCount[day] = (dayCount[day] || 0) + 1;
  });
  
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return Object.entries(dayCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
    .map(([day, count]) => ({ day: days[day], applications: count }));
}

function getStatusIcon(status) {
  const icons = {
    'applied': 'send',
    'under_review': 'eye',
    'interview_scheduled': 'calendar',
    'interview_completed': 'check-circle',
    'offer_received': 'gift',
    'offer_accepted': 'thumbs-up',
    'rejected': 'x-circle'
  };
  return icons[status] || 'circle';
}

function groupActivitiesByDate(activities) {
  const grouped = {};
  activities.forEach(activity => {
    const date = new Date(activity.date).toDateString();
    if (!grouped[date]) {
      grouped[date] = [];
    }
    grouped[date].push(activity);
  });
  return grouped;
}

module.exports = router;