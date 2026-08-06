import { prisma } from './db.js';

/**
 * Recalculates user's streak, active missions, achievements, and Prosperity Score.
 */
export async function triggerKingdomUpdates(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        transactions: true,
        budgets: true,
        savingsGoals: true,
        missions: true
      }
    });

    if (!user) return;

    // 1. Streak updates
    let newStreak = user.streak;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    if (user.lastLoggedDate) {
      const lastLoggedStr = user.lastLoggedDate.toISOString().split('T')[0];
      if (todayStr !== lastLoggedStr) {
        const lastLoggedTime = new Date(lastLoggedStr).getTime();
        const todayTime = new Date(todayStr).getTime();
        const diffDays = (todayTime - lastLoggedTime) / (1000 * 60 * 60 * 24);

        if (diffDays === 1) {
          // Logged yesterday, increment streak
          newStreak += 1;
        } else if (diffDays > 1) {
          // Broke streak, reset to 1
          newStreak = 1;
        }
      }
    } else {
      // First transaction ever logged
      newStreak = 1;
    }

    // 2. Compute Prosperity Score components
    // Component A: Budget Adherence (40%)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyExpenses = user.transactions.filter(
      (t) => t.type === 'EXPENSE' && new Date(t.date) >= startOfMonth
    );

    const expenseTotals: Record<string, number> = {};
    for (const exp of monthlyExpenses) {
      expenseTotals[exp.category] = (expenseTotals[exp.category] || 0) + exp.amount;
    }

    let budgetAdherenceTotal = 100;
    if (user.budgets.length > 0) {
      let totalScore = 0;
      for (const b of user.budgets) {
        const spent = expenseTotals[b.category] || 0;
        if (spent <= b.limitAmount) {
          totalScore += 100;
        } else {
          const overspendRatio = (spent - b.limitAmount) / b.limitAmount;
          totalScore += Math.max(0, 100 - overspendRatio * 100);
        }
      }
      budgetAdherenceTotal = totalScore / user.budgets.length;
    }

    // Component B: Savings Goal Progress (35%)
    let savingsProgressTotal = 50; // Default when no savings goals exist
    const activeGoals = user.savingsGoals.filter((g) => g.status === 'ACTIVE' || g.status === 'COMPLETED');
    if (activeGoals.length > 0) {
      let totalProgress = 0;
      for (const g of activeGoals) {
        const progress = (g.currentAmount / g.targetAmount) * 100;
        totalProgress += Math.min(100, progress);
      }
      savingsProgressTotal = totalProgress / activeGoals.length;
    }

    // Component C: Streak Score (25%)
    // A streak of 7 days maximizes the streak component score (100 points)
    const streakScore = Math.min(100, (newStreak / 7) * 100);

    // Calculate composite Prosperity Score
    const newProsperityScore = Math.round(
      budgetAdherenceTotal * 0.40 +
      savingsProgressTotal * 0.35 +
      streakScore * 0.25
    );

    // 3. XP Progression & Tiers check
    // Check if new XP crosses thresholds
    const currentXP = user.xp;
    let newTier = user.tier;
    if (currentXP >= 10000) {
      newTier = 'Emperor';
    } else if (currentXP >= 6000) {
      newTier = 'Ruler';
    } else if (currentXP >= 3000) {
      newTier = 'Knight';
    } else if (currentXP >= 1000) {
      newTier = 'Builder';
    }

    // Update User main fields
    await prisma.user.update({
      where: { id: userId },
      data: {
        streak: newStreak,
        lastLoggedDate: now,
        prosperityScore: newProsperityScore,
        tier: newTier
      }
    });

    // 4. Update Prosperity History (Limit to one entry per day)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const existingHistory = await prisma.prosperityHistory.findFirst({
      where: {
        userId,
        date: { gte: startOfToday }
      }
    });

    if (existingHistory) {
      await prisma.prosperityHistory.update({
        where: { id: existingHistory.id },
        data: { score: newProsperityScore }
      });
    } else {
      await prisma.prosperityHistory.create({
        data: {
          userId,
          score: newProsperityScore,
          date: startOfToday
        }
      });
    }

    // 5. Evaluate Missions Progress
    const activeMissions = user.missions.filter((m) => m.status === 'ACTIVE');
    for (const mission of activeMissions) {
      let isCompleted = false;

      if (mission.targetType === 'STREAK') {
        if (newStreak >= mission.targetValue) {
          isCompleted = true;
        }
      } else if (mission.targetType === 'SAVINGS') {
        // e.g., "Save a total of 10,000" - check if any savings goal currentAmount is >= targetValue
        const matchingGoal = user.savingsGoals.some((g) => g.currentAmount >= mission.targetValue);
        if (matchingGoal) {
          isCompleted = true;
        }
      } else if (mission.targetType === 'BUDGET_CAP') {
        // e.g. check if a category is under budget or overall adherence is high
        if (budgetAdherenceTotal >= 100) {
          isCompleted = true;
        }
      }

      if (isCompleted) {
        await prisma.mission.update({
          where: { id: mission.id },
          data: { status: 'COMPLETED' }
        });
      }
    }

    // 6. Check for Achievements Unlocks
    const achievements = await prisma.achievement.findMany({ where: { userId } });
    const unlockedNames = achievements.map((a) => a.name);

    // Achievement A: Builder's Ascent (reach Builder Tier)
    if (newTier !== 'Apprentice' && !unlockedNames.includes("Builder's Ascent")) {
      await prisma.achievement.create({
        data: {
          userId,
          name: "Builder's Ascent",
          description: 'Unlock the Builder tier by earning 1,000 XP points'
        }
      });
    }

    // Achievement B: Golden Treasury (accumulate 500 coins)
    if (user.coins >= 500 && !unlockedNames.includes('Golden Treasury')) {
      await prisma.achievement.create({
        data: {
          userId,
          name: 'Golden Treasury',
          description: 'Amass 500 royal gold coins'
        }
      });
    }

    // Achievement C: Unbreakable Will (attain a 7-day streak)
    if (newStreak >= 7 && !unlockedNames.includes('Unbreakable Will')) {
      await prisma.achievement.create({
        data: {
          userId,
          name: 'Unbreakable Will',
          description: 'Maintain a 7-day budget tracking streak'
        }
      });
    }
  } catch (error) {
    console.error(`❌ Error updating kingdom state for ${userId}:`, error);
  }
}

/**
 * Claims reward for a completed mission.
 */
export async function claimMissionReward(userId: string, missionId: string) {
  return await prisma.$transaction(async (tx) => {
    const mission = await tx.mission.findUnique({
      where: { id: missionId }
    });

    if (!mission || mission.userId !== userId) {
      throw new Error('Mission not found or not owned by user');
    }

    if (mission.status !== 'COMPLETED') {
      throw new Error('Mission is not completed yet or has already been claimed');
    }

    // Update mission status to CLAIMED
    await tx.mission.update({
      where: { id: missionId },
      data: { status: 'CLAIMED' }
    });

    // Update user stats
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        xp: user.xp + mission.rewardXP,
        coins: user.coins + mission.rewardCoins
      }
    });

    // Recalculate tier
    let newTier = updatedUser.tier;
    if (updatedUser.xp >= 10000) {
      newTier = 'Emperor';
    } else if (updatedUser.xp >= 6000) {
      newTier = 'Ruler';
    } else if (updatedUser.xp >= 3000) {
      newTier = 'Knight';
    } else if (updatedUser.xp >= 1000) {
      newTier = 'Builder';
    }

    if (newTier !== updatedUser.tier) {
      await tx.user.update({
        where: { id: userId },
        data: { tier: newTier }
      });
    }

    return {
      xpEarned: mission.rewardXP,
      coinsEarned: mission.rewardCoins,
      totalXP: updatedUser.xp + mission.rewardXP,
      totalCoins: updatedUser.coins + mission.rewardCoins,
      tier: newTier
    };
  });
}
