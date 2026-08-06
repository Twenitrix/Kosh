import { Response, NextFunction } from 'express';
import { prisma } from '../services/db.js';
import { claimMissionReward, triggerKingdomUpdates } from '../services/kingdom.js';
import { AuthenticatedRequest } from '../types/index.js';

// 1. Get Kingdom status
export const getKingdomStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        xp: true,
        coins: true,
        streak: true,
        tier: true,
        prosperityScore: true,
        kingdomName: true,
        avatarId: true,
        prosperityHistory: {
          orderBy: { date: 'asc' },
          take: 30
        }
      }
    });

    res.json({
      success: true,
      data: user,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get Missions list
export const getMissions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const missions = await prisma.mission.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: missions,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

// 3. Claim Mission Reward
export const claimMission = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  const { id } = req.params;

  try {
    const rewards = await claimMissionReward(req.user.id, id);

    // After updating, check if new achievements unlock due to coins or tier increase
    await triggerKingdomUpdates(req.user.id);

    res.json({
      success: true,
      message: 'Mission reward claimed! Your Kingdom prospers.',
      data: rewards,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to claim reward',
      timestamp: new Date().toISOString()
    });
  }
};

// 4. Get Achievements
export const getAchievements = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const achievements = await prisma.achievement.findMany({
      where: { userId: req.user.id },
      orderBy: { unlockedAt: 'desc' }
    });

    res.json({
      success: true,
      data: achievements,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

// 5. Get Combined Dashboard Data (Single round-trip optimization)
export const getDashboardData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  const userId = req.user.id;

  try {
    // Make sure values are calculated
    await triggerKingdomUpdates(userId);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Fetch transactions
    const recentTransactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 10
    });

    // Fetch budgets
    const budgets = await prisma.budget.findMany({ where: { userId } });

    // Compute monthly spending for budgets
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const currentMonthExpenses = await prisma.transaction.findMany({
      where: {
        userId,
        type: 'EXPENSE',
        date: { gte: startOfMonth }
      }
    });

    const categoryTotals: Record<string, number> = {};
    let totalMonthlyIncome = 0;
    let totalMonthlyExpense = 0;

    for (const transaction of recentTransactions) {
      // Also derive general monthly aggregates (from currentMonthExpenses and currentMonthIncome)
      // Wait, let's use all transactions of the month to compute monthly totals below
    }

    const allMonthTransactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: startOfMonth }
      }
    });

    for (const t of allMonthTransactions) {
      if (t.type === 'INCOME') totalMonthlyIncome += t.amount;
      if (t.type === 'EXPENSE') {
        totalMonthlyExpense += t.amount;
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    }

    const budgetsWithSpent = budgets.map((b) => ({
      ...b,
      currentSpent: categoryTotals[b.category] || 0
    }));

    // Fetch goals
    const savingsGoals = await prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    // Fetch missions
    const activeMissions = await prisma.mission.findMany({
      where: {
        userId,
        status: { in: ['ACTIVE', 'COMPLETED'] }
      },
      orderBy: { status: 'desc' }
    });

    // Fetch achievements
    const achievements = await prisma.achievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: 'desc' }
    });

    // Strip password hash
    const { passwordHash: _, ...userWithoutPassword } = user as any;

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
        recentTransactions,
        budgets: budgetsWithSpent,
        savingsGoals,
        activeMissions,
        achievements,
        monthlySummary: {
          income: totalMonthlyIncome,
          expenses: totalMonthlyExpense,
          balance: totalMonthlyIncome - totalMonthlyExpense
        }
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};
