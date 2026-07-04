const Application = require('../models/Application');
const Listing = require('../models/Listing');
const Notification = require('../models/Notification');
const Agreement = require('../models/Agreement');
const { generateAgreementPDF } = require('../utils/pdfGenerator');

exports.applyToListing = async (req, res) => {
  try {
    const { listingId } = req.body;
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.owner.toString() === req.user.id.toString()) return res.status(400).json({ error: 'You cannot apply to your own listing' });
    if (listing.occupiedSlots >= listing.totalSlots) return res.status(400).json({ error: 'No slots available' });
    const existingApp = await Application.findOne({ listing: listingId, applicant: req.user.id, status: { $in: ['pending','selected','otp_sent','confirmed'] } });
    if (existingApp) return res.status(400).json({ error: 'Already applied or confirmed for this listing', application: existingApp });
    const application = await Application.create({ listing: listingId, applicant: req.user.id, owner: listing.owner });
    const targetListing = await Listing.findById(listingId).select('owner title');
    if (targetListing && targetListing.owner.toString() !== req.user.id.toString()) {
      await Notification.create({ user: targetListing.owner, type: 'APPLICATION', message: `New application received for your listing "${targetListing.title}"`, relatedId: application._id });
    }
    await application.populate(['listing','applicant','owner']);
    res.status(201).json({ success: true, application });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

exports.getApplications = async (req, res) => {
  try {
    const { listingId } = req.query;
    let filter = {};
    if (req.query.type === 'owner') {
      const ownerListings = await Listing.find({ owner: req.user.id }).select('_id');
      const ownerListingIds = ownerListings.map(listing => listing._id);
      filter.$or = [{ owner: req.user.id }, { listing: { $in: ownerListingIds } }];
    } else {
      filter.applicant = req.user.id;
    }
    if (listingId) filter.listing = listingId;
    const applications = await Application.find(filter)
      .populate('listing','title rent location').populate('applicant','name age gender phone organization rating ratingCount').populate('owner','name rating ratingCount').sort({ appliedAt: -1 });
    res.json({ success: true, applications });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

exports.selectApplicant = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id).populate('listing applicant owner');
    if (!application) return res.status(404).json({ error: 'Application not found' });
    if (application.owner._id.toString() !== req.user.id.toString()) return res.status(403).json({ error: 'Not authorized' });
    if (!['pending','selected'].includes(application.status)) return res.status(400).json({ error: 'Application cannot be confirmed at this stage' });
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    application.otp = otp;
    application.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    application.status = 'selected';
    await application.save();
    console.log(`🔐 OTP for confirming ${application.applicant.name}: ${otp}`);
    res.json({ success: true, message: 'OTP generated. Verify to confirm tenant.', otp, applicationId: application._id });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

exports.ownerConfirmWithOtp = async (req, res) => {
  try {
    const { id } = req.params;
    const { otp, startDate, durationMonths = 12 } = req.body;
    const application = await Application.findById(id)
      .populate({ path: 'listing', populate: { path: 'owner' } })
      .populate('applicant','name phone email')
      .populate('owner','name phone email');
    if (!application) return res.status(404).json({ error: 'Application not found' });
    if (application.owner._id.toString() !== req.user.id.toString()) return res.status(403).json({ error: 'Not authorized' });
    if (application.status !== 'selected') return res.status(400).json({ error: 'Application not awaiting OTP confirmation' });
    if (application.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
    if (new Date() > application.otpExpiry) return res.status(400).json({ error: 'OTP has expired. Please regenerate.' });

    application.status = 'confirmed';
    application.otp = undefined;
    application.otpExpiry = undefined;
    await application.save();
    await Listing.findByIdAndUpdate(application.listing._id, { $inc: { occupiedSlots: 1 } });

    const agreementStart = startDate ? new Date(startDate) : new Date();
    const agreementEnd = new Date(agreementStart);
    agreementEnd.setMonth(agreementEnd.getMonth() + parseInt(durationMonths));

    const agreement = await Agreement.create({
      listing: application.listing._id, tenant: application.applicant._id, owner: application.owner._id,
      type: application.listing.stayType === 'short' ? 'short-term' : 'long-term',
      terms: { rent: application.listing.rent, deposit: application.listing.rent * 2, duration: `${durationMonths} months`, startDate: agreementStart, endDate: agreementEnd },
      status: 'active'
    });
    await agreement.populate([{ path:'listing', populate:{ path:'owner' } }, { path:'tenant', select:'name phone email' }, { path:'owner', select:'name phone email' }]);

    try {
      await generateAgreementPDF(agreement);
      agreement.documentUrl = `/agreements/${agreement._id}.pdf`;
      await agreement.save();
    } catch (pdfErr) { console.error('PDF error:', pdfErr.message); }

    await Notification.create({ user: application.applicant._id, type: 'APPLICATION', message: `Your application for "${application.listing.title}" has been confirmed! Agreement is ready.`, relatedId: agreement._id });

    res.json({ success: true, message: 'Tenant confirmed. Agreement is ready after PDF payment.', agreement });
  } catch (error) { console.error('Confirm OTP error:', error); res.status(500).json({ error: error.message }); }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { id } = req.params; const { otp } = req.body;
    const application = await Application.findById(id).populate('listing applicant owner');
    if (!application || application.status !== 'selected') return res.status(400).json({ error: 'Invalid application' });
    if (application.applicant._id.toString() !== req.user.id.toString()) return res.status(403).json({ error: 'Not authorized' });
    if (application.otp !== otp || new Date() > application.otpExpiry) return res.status(400).json({ error: 'Invalid or expired OTP' });
    application.status = 'confirmed'; application.otp = undefined; application.otpExpiry = undefined;
    await application.save();
    await Listing.findByIdAndUpdate(application.listing._id, { $inc: { occupiedSlots: 1 } });
    res.json({ success: true, message: 'Application confirmed!', application });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

exports.rejectApplicant = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id);
    if (!application) return res.status(404).json({ error: 'Not found' });
    if (application.owner.toString() !== req.user.id.toString()) return res.status(403).json({ error: 'Not authorized' });
    application.status = 'rejected'; await application.save();
    res.json({ success: true, message: 'Applicant rejected' });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

exports.withdrawApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findOne({ _id: id, applicant: req.user.id, status: { $in: ['pending'] } });
    if (!application) return res.status(404).json({ error: 'Application not found or already processed' });
    application.status = 'withdrawn'; await application.save();
    res.json({ success: true, message: 'Application withdrawn successfully' });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

exports.getOwnerApplications = async (req, res) => {
  try {
    const ownerListings = await Listing.find({ owner: req.user.id }).select('_id');
    const ownerListingIds = ownerListings.map(listing => listing._id);
    const apps = await Application.find({
      $or: [{ owner: req.user.id }, { listing: { $in: ownerListingIds } }]
    })
      .populate('listing','title rent location').populate('applicant','name age gender phone organization rating ratingCount').sort({ appliedAt: -1 });
    res.json({ success: true, applications: apps });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

exports.getTenantApplications = async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user.id }).populate('listing','title rent location').populate('owner','name rating ratingCount').sort({ createdAt: -1 });
    res.json({ success: true, applications: apps });
  } catch (error) { res.status(500).json({ error: error.message }); }
};
