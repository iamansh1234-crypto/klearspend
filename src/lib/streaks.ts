import UserStreak from '@/models/UserStreak';
import Transaction from '@/models/Transaction';
import SpendWiseAlert from '@/models/SpendWiseAlert';
import { Types } from 'mongoose';

/**
 * Check if user made a smart decision today (avoided waste or invested)
 */
async function didUserMakeSmart Decision(userId: string): Promise<boolean> {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check 1: Did user invest today?
    const investmentToday = await Transaction.findOne({
      userId: new Types.ObjectId(userId),
      category: 'Invest',
      date: { $gte: today },
    });

    if (investmentToday) return true;

    // Check 2: Did user dismiss/act on wasteful spending alert?
    const alertAct = await SpendWiseAlert.findOne({
      userId: new Types.ObjectId(userId),
      dismissed_at: { $gte: today },
    });

    if (alertAct) return true;

    // Check 3: Did user avoid impulsive spending (less than usual)?
    const thisWeek = await Transaction.find({
      userId: new Types.ObjectId(userId),
      date: { $gte: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000) },
      category: { $in: ['Food', 'Entertainment', 'Shopping'] },
    });

    const lastWeek = await Transaction.find({
      userId: new Types.ObjectId(userId),
      date: {
        $gte: new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000),
        $lt: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
      },
      category: { $in: ['Food', 'Entertainment', 'Shopping'] },
    });

    const thisWeekAmount = thisWeek.reduce((sum, t) => sum + t.amount, 0);
    const lastWeekAmount = lastWeek.reduce((sum, t) => sum + t.amount, 0);

    // If this week is less than last week, it's a smart decision
    if (thisWeekAmount < lastWeekAmount) return true;

    return false;
  } catch (error) {
    console.error('Error checking smart decision:', error);
    return false;
  }
}

/**
 * Update user streaks - called daily
 */
export async function updateUserStreaks(userId: string) {
  try {
    const userIdObj = new Types.ObjectId(userId);
    const today = new Date().toDateString();

    // Get or create streaks for this user
    let smartSaverStreak = await UserStreak.findOne({ userId: userIdObj, type: 'smart-saver' });
    let investorStreak = await UserStreak.findOne({ userId: userIdObj, type: 'investor' });
    let learnerStreak = await UserStreak.findOne({ userId: userIdObj, type: 'learner' });

    if (!smartSaverStreak) {
      smartSaverStreak = await UserStreak.create({
        userId: userIdObj,
        type: 'smart-saver',
        currentCount: 0,
        badges: [],
      });
    }

    if (!investorStreak) {
      investorStreak = await UserStreak.create({
        userId: userIdObj,
        type: 'investor',
        currentCount: 0,
        badges: [],
      });
    }

    if (!learnerStreak) {
      learnerStreak = await UserStreak.create({
        userId: userIdObj,
        type: 'learner',
        currentCount: 0,
        badges: [],
      });
    }

    // Check if already updated today
    const lastUpdateDate = smartSaverStreak.lastUpdated?.toDateString();
    if (lastUpdateDate === today) {
      return { success: true, message: 'Already updated today' };
    }

    // Update smart-saver streak
    const didMakeSmart = await didUserMakeSmart Decision(userId);
    if (didMakeSmart) {
      smartSaverStreak.currentCount += 1;
    } else {
      smartSaverStreak.currentCount = 0; // Reset if no smart decision
    }
    smartSaverStreak.lastUpdated = new Date();

    // Update investor streak (if invested today)
    const investedToday = await Transaction.findOne({
      userId: userIdObj,
      category: 'Invest',
      date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });

    if (investedToday) {
      investorStreak.currentCount += 1;
    } else {
      investorStreak.currentCount = 0;
    }
    investorStreak.lastUpdated = new Date();

    // Update learner streak (would need learning module completion tracking)
    learnerStreak.currentCount += 0; // Placeholder
    learnerStreak.lastUpdated = new Date();

    // Award badges
    awardBadges(smartSaverStreak);
    awardBadges(investorStreak);
    awardBadges(learnerStreak);

    // Save all
    await smartSaverStreak.save();
    await investorStreak.save();
    await learnerStreak.save();

    return {
      success: true,
      streaks: {
        smartSaver: smartSaverStreak.currentCount,
        investor: investorStreak.currentCount,
        learner: learnerStreak.currentCount,
      },
    };
  } catch (error) {
    console.error('Error updating streaks:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Award badges based on streak milestones
 */
function awardBadges(streak: any) {
  const milestones = [
    { level: 'bronze', days: 3 },
    { level: 'silver', days: 7 },
    { level: 'gold', days: 30 },
    { level: 'platinum', days: 100 },
  ];

  for (const milestone of milestones) {
    const alreadyEarned = streak.badges.some((b: any) => b.level === milestone.level);

    if (streak.currentCount >= milestone.days && !alreadyEarned) {
      streak.badges.push({
        level: milestone.level,
        earnedAt: new Date(),
        daysRequired: milestone.days,
      });
    }
  }
}

/**
 * Get user streaks
 */
export async function getUserStreaks(userId: string) {
  try {
    const streaks = await UserStreak.find({ userId: new Types.ObjectId(userId) });

    return { success: true, streaks };
  } catch (error) {
    console.error('Error fetching streaks:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Get next milestone for a streak
 */
export function getNextMilestone(currentDays: number): { level: string; days: number; daysUntil: number } | null {
  const milestones = [
    { level: 'bronze', days: 3 },
    { level: 'silver', days: 7 },
    { level: 'gold', days: 30 },
    { level: 'platinum', days: 100 },
  ];

  for (const milestone of milestones) {
    if (currentDays < milestone.days) {
      return {
        level: milestone.level,
        days: milestone.days,
        daysUntil: milestone.days - currentDays,
      };
    }
  }

  return null;
}

export default {
  updateUserStreaks,
  getUserStreaks,
  getNextMilestone,
};
