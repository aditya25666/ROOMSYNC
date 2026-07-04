const crypto = require('crypto');

// Generate 6-digit OTP
exports.generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Verify OTP
exports.verifyOTP = (storedOTP, providedOTP, expiryTime) => {
  const now = new Date();
  if (!storedOTP || !providedOTP || now > expiryTime) {
    return false;
  }
  return storedOTP === providedOTP;
};

// Send SMS OTP (Twilio - Production ready)
exports.sendSMSOTP = async (phone, otp) => {
  try {
    // Twilio setup (add to .env)
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken) {
      console.log(`📱 SMS OTP: ${otp} (Twilio not configured)`);
      return { success: true, message: 'Demo mode' };
    }

    const client = require('twilio')(accountSid, authToken);
    
    await client.messages.create({
      body: `RoomSync OTP: ${otp}. Valid for 15 minutes. Do not share.`,
      from: twilioNumber,
      to: phone
    });

    return { success: true, message: 'OTP sent via SMS' };
  } catch (error) {
    console.error('SMS Error:', error);
    return { success: false, error: 'Failed to send SMS' };
  }
};