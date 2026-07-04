const Application = require('../models/Application');
const Rating = require('../models/Rating');
const User = require('../models/User');

const refreshUserRating = async (userId) => {
  const stats = await Rating.aggregate([
    { $match: { reviewee: userId } },
    {
      $group: {
        _id: '$reviewee',
        rating: { $avg: '$score' },
        ratingCount: { $sum: 1 }
      }
    }
  ]);

  const rating = stats[0]?.rating ? Math.round(stats[0].rating * 10) / 10 : 0;
  const ratingCount = stats[0]?.ratingCount || 0;
  await User.findByIdAndUpdate(userId, { rating, ratingCount });
  return { rating, ratingCount };
};

exports.createOrUpdateRating = async (req, res) => {
  try {
    const { applicationId, revieweeId, score, comment = '' } = req.body;
    const numericScore = Number(score);

    if (!applicationId || !revieweeId || !numericScore) {
      return res.status(400).json({ success: false, error: 'Application, user, and rating are required' });
    }
    if (numericScore < 1 || numericScore > 5) {
      return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5' });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }
    if (application.status !== 'confirmed') {
      return res.status(400).json({ success: false, error: 'You can rate only after confirmation' });
    }

    const reviewerId = req.user.id.toString();
    const applicantId = application.applicant.toString();
    const ownerId = application.owner.toString();
    const isApplicant = applicantId === reviewerId;
    const isOwner = ownerId === reviewerId;

    if (!isApplicant && !isOwner) {
      return res.status(403).json({ success: false, error: 'Not authorized to rate this application' });
    }

    const expectedReviewee = isApplicant ? ownerId : applicantId;
    if (revieweeId.toString() !== expectedReviewee) {
      return res.status(400).json({ success: false, error: 'You can only rate the other person in this application' });
    }

    const rating = await Rating.findOneAndUpdate(
      { reviewer: req.user.id, application: application._id },
      {
        reviewer: req.user.id,
        reviewee: revieweeId,
        application: application._id,
        listing: application.listing,
        score: numericScore,
        comment,
        updatedAt: new Date()
      },
      { new: true, upsert: true, runValidators: true }
    );

    const summary = await refreshUserRating(rating.reviewee);
    res.json({ success: true, rating, summary });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getUserRatings = async (req, res) => {
  try {
    const ratings = await Rating.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name')
      .populate('listing', 'title')
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(20);

    res.json({ success: true, ratings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
