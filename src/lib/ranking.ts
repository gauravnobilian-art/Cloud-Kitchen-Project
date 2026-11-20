import { Kitchen, KitchenRankingMetrics } from '@/types';

export interface ScoreBreakdown {
  tenureScore: number;
  fulfillmentScore: number;
  ratingsScore: number;
  popularityScore: number;
  punctualityScore: number;
  overduePenalty: number;
  totalScore: number;
  tier: KitchenRankingMetrics['rankTier'];
  reasons: string[];
}

export function computeKitchenRanking(
  kitchen: Partial<Kitchen>,
  now: Date = new Date()
): { metrics: KitchenRankingMetrics; breakdown: ScoreBreakdown } {
  const tenureMonths = kitchen.ranking?.tenureMonths || 1;
  const ordersFulfilled = kitchen.ranking?.ordersFulfilled || 0;
  const ordersRejected = kitchen.ranking?.ordersRejected || 0;
  const totalOrders = ordersFulfilled + ordersRejected;
  const fulfillmentRate = totalOrders > 0 ? Math.round((ordersFulfilled / totalOrders) * 100) : 100;
  const customerRating = kitchen.rating || 4.5;
  const ratingCount = kitchen.ratingCount || 10;
  const totalOrdersCompleted = kitchen.ranking?.totalOrdersCompleted || ordersFulfilled;

  const dueDateStr = kitchen.subscriptionExpiresAt || new Date(now.getTime() + 15 * 86400000).toISOString();
  const dueDate = new Date(dueDateStr);
  const diffTime = now.getTime() - dueDate.getTime();
  const daysOverdue = diffTime > 0 ? Math.ceil(diffTime / (1000 * 60 * 60 * 24)) : 0;
  const isPaymentOverdue = daysOverdue > 0;

  const reasons: string[] = [];

  // 1. Factor 1: Tenure of Subscription (Max 15 points)
  const tenureScore = Math.min(15, Math.round(tenureMonths * 2.5));
  reasons.push(`Subscription Loyalty (${tenureMonths} mo active): +${tenureScore} pts`);

  // 2. Factor 2: Fulfillment vs Rejections (Max 25 points)
  let fulfillmentScore = 15;
  if (fulfillmentRate >= 98) {
    fulfillmentScore = 25;
    reasons.push(`Flawless Fulfillment (${fulfillmentRate}%): +25 pts`);
  } else if (fulfillmentRate >= 92) {
    fulfillmentScore = 20;
    reasons.push(`High Fulfillment (${fulfillmentRate}%): +20 pts`);
  } else if (fulfillmentRate >= 80) {
    fulfillmentScore = 12;
    reasons.push(`Acceptable Fulfillment (${fulfillmentRate}%): +12 pts`);
  } else {
    fulfillmentScore = 5;
    reasons.push(`Low Fulfillment Rate (${fulfillmentRate}% - High Rejections): +5 pts`);
  }

  // 3. Factor 3: Customer Feedback & Reviews (Max 25 points)
  const ratingBase = Math.max(0, (customerRating - 3.0) / 2.0); // 0 to 1
  const ratingScore = Math.round(ratingBase * 20);
  const reviewVolumeBonus = Math.min(5, Math.round(ratingCount / 50));
  const totalRatingScore = ratingScore + reviewVolumeBonus;
  reasons.push(`Customer Feedback (${customerRating}★ over ${ratingCount} reviews): +${totalRatingScore} pts`);

  // 4. Factor 4: Most Ordered From by Customers (Max 25 points)
  const popularityScore = Math.min(25, Math.round(totalOrdersCompleted * 0.25));
  reasons.push(`Customer Demand (${totalOrdersCompleted} orders served): +${popularityScore} pts`);

  // 5. Factor 5: Online & Prompt Preparation (Max 10 points)
  let punctualityScore = 0;
  if (kitchen.isOpen) {
    punctualityScore += 5;
    reasons.push(`Kitchen Open & Live Taking Orders: +5 pts`);
  }
  if ((kitchen.preparationTimeMinutes || 30) <= 25) {
    punctualityScore += 5;
    reasons.push(`Fast Preparation (~${kitchen.preparationTimeMinutes} min): +5 pts`);
  }

  // 6. Penalty: Overdue Subscription (Severe Demotion)
  let overduePenalty = 0;
  if (isPaymentOverdue) {
    if (daysOverdue <= 3) {
      overduePenalty = 35;
      reasons.push(`PENALTY: ₹201/mo renewal overdue by ${daysOverdue} day(s): -35 pts`);
    } else {
      overduePenalty = 75;
      reasons.push(`CRITICAL PENALTY: ₹201/mo renewal overdue by ${daysOverdue} days (Sunk to bottom): -75 pts`);
    }
  }

  const rawScore = tenureScore + fulfillmentScore + totalRatingScore + popularityScore + punctualityScore - overduePenalty;
  const totalScore = Math.max(5, rawScore);

  let tier: KitchenRankingMetrics['rankTier'] = 'Standard Listing';
  if (isPaymentOverdue && daysOverdue > 2) {
    tier = 'Deprioritized';
  } else if (totalScore >= 80) {
    tier = 'Top Bharat Kitchen';
  } else if (totalScore >= 60) {
    tier = 'Rising Star';
  } else if (totalScore < 40) {
    tier = 'Deprioritized';
  }

  const metrics: KitchenRankingMetrics = {
    tenureMonths,
    ordersFulfilled,
    ordersRejected,
    fulfillmentRate,
    customerRating,
    ratingCount,
    totalOrdersCompleted,
    subscriptionDueDate: dueDateStr,
    isPaymentOverdue,
    daysOverdue,
    visibilityScore: totalScore,
    rankTier: tier,
  };

  const breakdown: ScoreBreakdown = {
    tenureScore,
    fulfillmentScore,
    ratingsScore: totalRatingScore,
    popularityScore,
    punctualityScore,
    overduePenalty,
    totalScore,
    tier,
    reasons,
  };

  return { metrics, breakdown };
}

// Sort kitchens by visibility score descending
export function sortKitchensByVisibility(kitchens: Kitchen[]): Kitchen[] {
  return [...kitchens].sort((a, b) => {
    // Verified kitchens always outrank unverified
    if (a.fssaiStatus === 'verified' && b.fssaiStatus !== 'verified') return -1;
    if (b.fssaiStatus === 'verified' && a.fssaiStatus !== 'verified') return 1;

    // Then by visibility score descending
    const scoreA = a.ranking?.visibilityScore || 0;
    const scoreB = b.ranking?.visibilityScore || 0;
    return scoreB - scoreA;
  });
}
