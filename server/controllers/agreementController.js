const Agreement = require('../models/Agreement');
const Listing = require('../models/Listing');
const path = require('path');
const fs = require('fs');
const { generateAgreementPDF } = require('../utils/pdfGenerator');

const canAccessAgreement = (agreement, userId) => {
  const tenantId = agreement.tenant?._id || agreement.tenant;
  const ownerId = agreement.owner?._id || agreement.owner;
  return tenantId?.toString() === userId || ownerId?.toString() === userId;
};

// CREATE agreement
exports.createAgreement = async (req, res) => {
  try {
    const { listingId, startDate, durationMonths = 12 } = req.body;

    const listing = await Listing.findById(listingId).populate('owner');
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + parseInt(durationMonths));

    const agreement = await Agreement.create({
      listing: listingId,
      tenant: req.user.id,
      owner: listing.owner._id,
      type: listing.stayType === 'short' ? 'short-term' : 'long-term',
      terms: {
        rent: listing.rent,
        deposit: listing.rent * 2,
        duration: `${durationMonths} months`,
        startDate: new Date(startDate),
        endDate: endDate
      }
    });

    await agreement.populate(['listing', 'tenant', 'owner']);
    await generateAgreementPDF(agreement);
    agreement.documentUrl = `/agreements/${agreement._id}.pdf`;
    await agreement.save();

    res.status(201).json({
      success: true,
      agreement
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// GET all agreements
exports.getAgreements = async (req, res) => {
  try {
    const agreements = await Agreement.find({
      $or: [{ tenant: req.user.id }, { owner: req.user.id }]
    })
    .populate('listing', 'title rent')
    .populate('tenant', 'name')
    .populate('owner', 'name')
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      agreements
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET user's agreements
exports.getMyAgreements = async (req, res) => {
  try {
    const { type } = req.query; // 'tenant' or 'owner'
    
    const filter = type === 'tenant'
      ? { tenant: req.user.id }
      : type === 'owner'
        ? { owner: req.user.id }
        : { $or: [{ tenant: req.user.id }, { owner: req.user.id }] };

    const agreements = await Agreement.find(filter)
      .populate('listing', 'title rent location')
      .populate('tenant', 'name')
      .populate('owner', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      agreements
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET single agreement
exports.getAgreement = async (req, res) => {
  try {
    const agreement = await Agreement.findById(req.params.id)
      .populate('listing', 'title rent location')
      .populate('tenant', 'name phone')
      .populate('owner', 'name phone');

    if (!agreement) {
      return res.status(404).json({ error: 'Agreement not found' });
    }

    if (!canAccessAgreement(agreement, req.user.id)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json({
      success: true,
      agreement
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// SIGN agreement (OTP or digital signature)
exports.signAgreement = async (req, res) => {
  try {
    const { id } = req.params;
    const { otp } = req.body; // Optional OTP verification

    const agreement = await Agreement.findById(id)
      .populate('tenant owner');

    if (!agreement) {
      return res.status(404).json({ error: 'Agreement not found' });
    }

    // Verify user is part of agreement
    const isTenant = agreement.tenant._id.toString() === req.user.id;
    const isOwner = agreement.owner._id.toString() === req.user.id;

    if (!isTenant && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to sign' });
    }

    // OTP verification for tenant
    if (isTenant && otp) {
      // TODO: Verify OTP against stored tenant OTP
      // For demo, accept any 6-digit OTP
      if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({ error: 'Invalid OTP format' });
      }
    }

    // Update status
    if (isTenant) {
      agreement.status = 'tenant_signed';
    } else if (isOwner) {
      agreement.status = 'owner_signed';
    }

    // Both signed = active
    if (agreement.status === 'tenant_signed' && isOwner) {
      agreement.status = 'active';
    }

    await agreement.save();

    res.json({
      success: true,
      message: `${isTenant ? 'Tenant' : 'Owner'} signed agreement`,
      agreement
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DOWNLOAD agreement PDF
exports.downloadAgreement = async (req, res) => {
  try {
    const agreement = await Agreement.findById(req.params.id)
      .populate({ path: 'listing', populate: { path: 'owner' } })
      .populate('tenant', 'name phone email')
      .populate('owner', 'name phone email');

    if (!agreement) {
      return res.status(404).json({ error: 'Agreement not found' });
    }

    if (!canAccessAgreement(agreement, req.user.id)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (agreement.paymentStatus !== 'paid') {
      return res.status(402).json({
        error: `PDF payment required. Pay Rs ${agreement.documentFeeAmount || 49} to download this agreement.`
      });
    }

    let filePath = path.join(__dirname, `../agreements/${agreement._id}.pdf`);
    if (!fs.existsSync(filePath)) {
      filePath = await generateAgreementPDF(agreement);
      agreement.documentUrl = `/agreements/${agreement._id}.pdf`;
      await agreement.save();
    }

    res.download(filePath, `roomsync-agreement-${agreement._id}.pdf`);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
