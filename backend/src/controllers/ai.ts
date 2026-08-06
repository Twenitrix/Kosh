import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { getRoyalAdvice } from '../services/ai.js';
import { AuthenticatedRequest } from '../types/index.js';

const AdviceRequestSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty')
});

export const getAdvice = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const validatedData = AdviceRequestSchema.parse(req.body);
    const userId = req.user.id;

    const advice = await getRoyalAdvice(userId, validatedData.message);

    res.json({
      success: true,
      data: {
        advice
      },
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
