import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../services/db.js';
import { AuthenticatedRequest } from '../types/index.js';
import { triggerKingdomUpdates } from '../services/kingdom.js';

// Validation Schemas
const CreateTransactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  date: z.string().datetime('Invalid ISO date format'),
  note: z.string().optional().nullable()
});

// 1. Get Transactions
export const getTransactions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user.id },
      orderBy: { date: 'desc' }
    });

    res.json({
      success: true,
      data: transactions,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

// 2. Add Transaction
export const createTransaction = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const validatedData = CreateTransactionSchema.parse(req.body);

    const transaction = await prisma.transaction.create({
      data: {
        userId: req.user.id,
        type: validatedData.type,
        amount: validatedData.amount,
        category: validatedData.category,
        date: new Date(validatedData.date),
        note: validatedData.note
      }
    });

    // Trigger gamification adjustments and prosperity re-calculations asynchronously
    await triggerKingdomUpdates(req.user.id);

    res.status(201).json({
      success: true,
      message: `${validatedData.type === 'INCOME' ? 'Harvest' : 'Market transaction'} logged successfully!`,
      data: transaction,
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

// 3. Update Transaction
export const updateTransaction = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  const { id } = req.params;

  try {
    const validatedData = CreateTransactionSchema.partial().parse(req.body);

    // Verify ownership
    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        type: validatedData.type,
        amount: validatedData.amount,
        category: validatedData.category,
        date: validatedData.date ? new Date(validatedData.date) : undefined,
        note: validatedData.note
      }
    });

    await triggerKingdomUpdates(req.user.id);

    res.json({
      success: true,
      message: 'Transaction updated successfully!',
      data: updated,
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

// 4. Delete Transaction
export const deleteTransaction = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  const { id } = req.params;

  try {
    // Verify ownership
    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    await prisma.transaction.delete({ where: { id } });

    await triggerKingdomUpdates(req.user.id);

    res.json({
      success: true,
      message: 'Transaction deleted successfully!',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};
