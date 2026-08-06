import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../services/db.js';
import { AuthenticatedRequest } from '../types/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-royal-token-key-change-in-production';
const JWT_EXPIRES_IN = '1d';

// Generate JWT Token helper
const generateToken = (userId: string, email: string, username: string) => {
  return jwt.sign({ id: userId, email, username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// 1. Register User
export const register = async (req: Request, res: Response, next: NextFunction) => {
  const { email, password, username, avatarId, kingdomName } = req.body;

  if (!email || !password || !username) {
    return res.status(400).json({
      success: false,
      message: 'Email, password, and username are required.',
      timestamp: new Date().toISOString()
    });
  }

  try {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
        timestamp: new Date().toISOString()
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user and initialize default missions in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          username,
          avatarId: avatarId || 'avatar_king',
          kingdomName: kingdomName || `${username}'s Kingdom`,
          xp: 0,
          coins: 100,
          streak: 0,
          tier: 'Apprentice',
          prosperityScore: 50
        }
      });

      // Default Missions to seed for the new user
      const defaultMissions = [
        {
          title: 'First Harvest',
          description: 'Log your first income transaction',
          targetType: 'SAVINGS', // Placeholder type
          targetValue: 1,
          rewardXP: 100,
          rewardCoins: 50,
          status: 'ACTIVE'
        },
        {
          title: 'Gold Hoarder',
          description: 'Save a total of 10,000 coins in a single savings goal quest',
          targetType: 'SAVINGS',
          targetValue: 10000,
          rewardXP: 300,
          rewardCoins: 150,
          status: 'ACTIVE'
        },
        {
          title: 'Thrifty Sovereign',
          description: 'Keep Food & Dining expenses below 5,000 this month',
          targetType: 'BUDGET_CAP',
          targetValue: 5000,
          rewardXP: 250,
          rewardCoins: 100,
          status: 'ACTIVE'
        },
        {
          title: 'Consistency is King',
          description: 'Maintain a 5-day transaction logging streak',
          targetType: 'STREAK',
          targetValue: 5,
          rewardXP: 400,
          rewardCoins: 200,
          status: 'ACTIVE'
        }
      ];

      await tx.mission.createMany({
        data: defaultMissions.map((m) => ({
          userId: newUser.id,
          title: m.title,
          description: m.description,
          targetType: m.targetType,
          targetValue: m.targetValue,
          rewardXP: m.rewardXP,
          rewardCoins: m.rewardCoins,
          status: m.status as any
        }))
      });

      // Seed first achievement
      await tx.achievement.create({
        data: {
          userId: newUser.id,
          name: 'Founding Monarch',
          description: 'Named your kingdom and set foot on your land'
        }
      });

      // Seed initial prosperity history
      await tx.prosperityHistory.create({
        data: {
          userId: newUser.id,
          score: 50
        }
      });

      return newUser;
    });

    const token = generateToken(result.id, result.email, result.username);

    // Remove password hash from response
    const { passwordHash: _, ...userWithoutPassword } = result;

    res.status(201).json({
      success: true,
      message: 'Kingdom founded successfully!',
      data: {
        user: userWithoutPassword,
        accessToken: token,
        refreshToken: token // In mock/simple setup, we return token for both
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

// 2. Login User
export const login = async (req: Request, res: Response, next: NextFunction) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
      timestamp: new Date().toISOString()
    });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
        timestamp: new Date().toISOString()
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
        timestamp: new Date().toISOString()
      });
    }

    const token = generateToken(user.id, user.email, user.username);
    const { passwordHash: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Welcome back to your Kingdom!',
      data: {
        user: userWithoutPassword,
        accessToken: token,
        refreshToken: token
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get Me / Profile
export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized.',
      timestamp: new Date().toISOString()
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
        timestamp: new Date().toISOString()
      });
    }

    const { passwordHash: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: userWithoutPassword,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};
