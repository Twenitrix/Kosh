import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../services/db.js';
import { AuthenticatedRequest } from '../types/index.js';

// Validation Schema
const UpsertBudgetSchema = z.object({
  category: z.string().min(1, 'Category name is required'),
  limitAmount: z.number().positive('Limit must be a positive number')
});

// 1. Get Budgets with Current Spent calculations
export const getBudgets = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const userId = req.user.id;

    // Get all user budgets
    const budgets = await prisma.budget.findMany({
      where: { userId }
    });

    // Calculate current month's start
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    // Fetch all monthly expenses for calculating utilization
    const currentMonthExpenses = await prisma.transaction.findMany({
      where: {
        userId,
        type: 'EXPENSE',
        date: { gte: startOfMonth }
      }
    });

    // Sum expenses per category
    const categoryTotals: Record<string, number> = {};
    for (const exp of currentMonthExpenses) {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    }

    // Map currentSpent to budgets
    const budgetsWithSpent = budgets.map((b) => ({
      ...b,
      currentSpent: categoryTotals[b.category] || 0
    }));

    res.json({
      success: true,
      data: budgetsWithSpent,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

// 2. Set or Update Budget (Upsert)
export const upsertBudget = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const validatedData = UpsertBudgetSchema.parse(req.body);
    const userId = req.user.id;

    const budget = await prisma.budget.upsert({
      where: {
        userId_category: {
          userId,
          category: validatedData.category
        }
      },
      update: {
        limitAmount: validatedData.limitAmount
      },
      create: {
        userId,
        category: validatedData.category,
        limitAmount: validatedData.limitAmount
      }
    });

    res.status(200).json({
      success: true,
      message: `Budget for ${validatedData.category.replace('_', ' ')} updated.`,
      data: budget,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.errors,
        timestamp: new Date().toISOString()
      });
    }
    next(error);
  }
};
