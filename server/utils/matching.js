const getMatchingScore = (user, listingOwner, listing) => {
  let score = 0;
  const maxScore = 100;

  // 1. SAME ORGANIZATION (40 points - HIGH PRIORITY)
  if (user.organization === listingOwner.organization) {
    score += 40;
  }

  // 2. GENDER PREFERENCE (25 points)
  if (listing.genderPreference === 'any' || 
      listing.genderPreference === user.gender) {
    score += 25;
  }

  // 3. BUDGET MATCH (20 points)
  if (listing.rent <= (user.maxBudget || 20000)) {
    score += 20;
  }

  // 4. STAY TYPE PREFERENCE (10 points)
  if (listing.stayType === user.preferredStayType) {
    score += 10;
  }

  // 5. LOCATION PROXIMITY (5 points - simplified)
  if (listing.location?.city === user.city) {
    score += 5;
  }

  return Math.min(score, maxScore);
};

// Get top roommate matches
exports.getRoommateMatches = (currentUser, listings) => {
  const matches = listings.map(listing => {
    const score = getMatchingScore(
      currentUser,
      listing.owner,
      listing
    );
    
    return {
      ...listing.toObject(),
      matchScore: score,
      matchReason: getMatchReason(score, currentUser, listing)
    };
  });

  return matches
    .filter(match => match.matchScore >= 70)
    .sort((a, b) => b.matchScore - a.matchScore);
};

const getMatchReason = (score, user, listing) => {
  const reasons = [];
  
  if (user.organization === listing.owner.organization) {
    reasons.push('✅ Same college/company');
  }
  if (listing.genderPreference === user.gender) {
    reasons.push('✅ Gender preference match');
  }
  if (listing.rent <= (user.maxBudget || 20000)) {
    reasons.push('💰 Budget friendly');
  }
  
  return reasons.slice(0, 2).join(' • ') || 'Good overall match';
};