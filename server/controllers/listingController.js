const Listing = require('../models/Listing');
const User = require('../models/User');
const mongoose = require('mongoose');

// CREATE listing
exports.createListing = async (req, res) => {
  try {
    const owner = await User.findById(req.user.id);
    const planIsActive = owner?.subscriptionPlan !== 'free' &&
      (!owner?.subscriptionExpiresAt || owner.subscriptionExpiresAt > new Date());
    const listingLimit = planIsActive ? owner.listingLimit || 0 : 0;
    const currentListings = await Listing.countDocuments({ owner: req.user.id });

    if (currentListings >= listingLimit) {
      return res.status(402).json({
        success: false,
        error: listingLimit === 0
          ? 'Upgrade required before posting a listing'
          : `Listing limit reached for your ${owner.subscriptionName} plan`
      });
    }

    const listing = await Listing.create({
      ...req.body,
      owner: req.user.id // Force owner to be the logged-in user
    });
    
    await listing.populate('owner', 'name organization activityType rating ratingCount isVerified planBadge priorityDisplay subscriptionName');

    res.status(201).json({ success: true, listing });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// GET filtered listings (REFACTORED FOR SORTING LOGIC)
exports.getListings = async (req, res) => {
  try {
    const {
      maxRent, genderPreference, roomType, stayType, city, page = 1, limit = 12
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // 1. Build Match Stage
    const matchQuery = { isActive: true };
    if (maxRent) matchQuery.rent = { $lte: parseInt(maxRent) };
    if (genderPreference) matchQuery.genderPreference = genderPreference;
    if (roomType) matchQuery.roomType = roomType;
    if (stayType) matchQuery.stayType = stayType;
    if (city) matchQuery['location.city'] = { $regex: city, $options: 'i' };

    // 2. Fetch User Org for Priority
    let userOrg = null;
    const viewerId = req.user?._id || req.user?.id;
    const viewerObjectId = viewerId ? new mongoose.Types.ObjectId(viewerId) : null;
    if (req.user) {
      const userDoc = await User.findById(req.user.id);
      userOrg = userDoc?.organization;
    }

    // 3. Using Aggregation to allow sorting by "Joined" data
    const listings = await Listing.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: 'users', // Must match your MongoDB collection name for Users
          localField: 'owner',
          foreignField: '_id',
          as: 'owner'
        }
      },
      { $unwind: '$owner' },
      {
        $addFields: {
          isFeaturedNow: {
            $cond: [{ $gt: ['$featuredUntil', new Date()] }, 1, 0]
          },
          proPriority: {
            $cond: [{ $eq: ['$owner.priorityDisplay', true] }, 1, 0]
          },
          // Weight: 2 for own, 1 for same org, 0 for others
          priority: {
            $cond: [
              { $eq: ['$owner._id', viewerObjectId] },
              2,
              { $cond: [{ $eq: ['$owner.organization', userOrg] }, 1, 0] }
            ]
          }
        }
      },
      { $sort: { proPriority: -1, isFeaturedNow: -1, priority: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: parseInt(limit) },
      {
        $project: {
          'owner.password': 0, // Security: hide sensitive data
          'owner.email': 0
        }
      }
    ]);

    const total = await Listing.countDocuments(matchQuery);

    res.json({
      success: true,
      listings,
      pagination: {
        page: parseInt(page),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// GET single listing
exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('owner', 'name organization activityType rating ratingCount isVerified planBadge priorityDisplay subscriptionName');
    if (!listing) return res.status(404).json({ success: false, error: 'Listing not found' });
    res.json({ success: true, listing });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// UPDATE listing
exports.updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, error: 'Listing not found' });
    if (listing.owner.toString() !== req.user.id)
      return res.status(403).json({ success: false, error: 'Not authorized' });

    const updated = await Listing.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    }).populate('owner', 'name organization activityType rating ratingCount isVerified planBadge priorityDisplay subscriptionName');

    res.json({ success: true, listing: updated });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// DELETE listing
exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, error: 'Listing not found' });
    if (listing.owner.toString() !== req.user.id)
      return res.status(403).json({ success: false, error: 'Not authorized' });

    await listing.deleteOne();
    res.json({ success: true, message: 'Listing deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// GET my listings
exports.getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user.id })
      .populate('owner', 'name organization activityType rating ratingCount isVerified planBadge priorityDisplay subscriptionName')
      .sort({ createdAt: -1 });
    res.json({ success: true, listings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
