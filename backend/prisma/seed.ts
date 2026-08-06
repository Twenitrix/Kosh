import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data
  await prisma.prosperityHistory.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.mission.deleteMany();
  await prisma.savingsGoal.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing database records.');

  // Create demo user
  const passwordHash = await bcrypt.hash('royalpass123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'chancellor@kosh.com',
      username: 'Chancellor Ayush',
      passwordHash,
      avatarId: 'avatar_wizard',
      kingdomName: 'Nankhatai Realm',
      xp: 1450, // Tier: Builder
      coins: 450,
      streak: 5,
      tier: 'Builder',
      prosperityScore: 82,
      lastLoggedDate: new Date()
    }
  });

  console.log(`👤 Created Demo User: ${user.email}`);

  // Create transactions (Income & Expense)
  const transactionsData = [
    { type: 'INCOME', amount: 30000, category: 'Salary', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), note: 'Monthly stipend from Royal Treasury' },
    { type: 'INCOME', amount: 5000, category: 'Freelance', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), note: 'Potion sales' },
    { type: 'EXPENSE', amount: 1500, category: 'Food_Dining', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), note: 'Royal feast ingredients' },
    { type: 'EXPENSE', amount: 2000, category: 'Shopping', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), note: 'New wizard robes' },
    { type: 'EXPENSE', amount: 800, category: 'Transport', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), note: 'Carriage ride to the capital' },
    { type: 'EXPENSE', amount: 3000, category: 'Bills_Utilities', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), note: 'Tower maintenance fee' }
  ];

  for (const t of transactionsData) {
    await prisma.transaction.create({
      data: {
        userId: user.id,
        type: t.type,
        amount: t.amount,
        category: t.category,
        date: t.date,
        note: t.note
      }
    });
  }
  console.log('💰 Created sample transactions.');

  // Create budgets
  await prisma.budget.create({
    data: {
      userId: user.id,
      category: 'Food_Dining',
      limitAmount: 5000
    }
  });
  await prisma.budget.create({
    data: {
      userId: user.id,
      category: 'Shopping',
      limitAmount: 4000
    }
  });
  await prisma.budget.create({
    data: {
      userId: user.id,
      category: 'Transport',
      limitAmount: 2000
    }
  });
  console.log('🛡️ Created category budgets.');

  // Create savings goals
  await prisma.savingsGoal.create({
    data: {
      userId: user.id,
      name: 'Build Treasury Vault',
      targetAmount: 20000,
      currentAmount: 12500,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE'
    }
  });
  await prisma.savingsGoal.create({
    data: {
      userId: user.id,
      name: 'Acquire Magic Steed',
      targetAmount: 8000,
      currentAmount: 8000,
      deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      status: 'COMPLETED'
    }
  });
  console.log('🏰 Created savings goals quests.');

  // Create default missions
  const missions = [
    { title: 'First Harvest', description: 'Log your first income transaction', targetType: 'SAVINGS', targetValue: 1, rewardXP: 100, rewardCoins: 50, status: 'CLAIMED' },
    { title: 'Gold Hoarder', description: 'Save a total of 10,000 coins in a single savings goal quest', targetType: 'SAVINGS', targetValue: 10000, rewardXP: 300, rewardCoins: 150, status: 'COMPLETED' },
    { title: 'Thrifty Sovereign', description: 'Keep Food & Dining expenses below 5,000 this month', targetType: 'BUDGET_CAP', targetValue: 5000, rewardXP: 250, rewardCoins: 100, status: 'ACTIVE' },
    { title: 'Consistency is King', description: 'Maintain a 5-day transaction logging streak', targetType: 'STREAK', targetValue: 5, rewardXP: 400, rewardCoins: 200, status: 'COMPLETED' },
    { title: 'Grand Expansion', description: 'Start 2 savings goal quests at once', targetType: 'SAVINGS', targetValue: 2, rewardXP: 200, rewardCoins: 80, status: 'ACTIVE' }
  ];

  for (const m of missions) {
    await prisma.mission.create({
      data: {
        userId: user.id,
        title: m.title,
        description: m.description,
        targetType: m.targetType,
        targetValue: m.targetValue,
        rewardXP: m.rewardXP,
        rewardCoins: m.rewardCoins,
        status: m.status as any
      }
    });
  }
  console.log('📜 Created missions scrolls.');

  // Create Achievements
  await prisma.achievement.create({
    data: {
      userId: user.id,
      name: 'Founding Monarch',
      description: 'Named your kingdom and set foot on your land'
    }
  });
  await prisma.achievement.create({
    data: {
      userId: user.id,
      name: 'First Stone Laid',
      description: 'Successfully created a savings goal quest'
    }
  });
  console.log('🏆 Created achievement badges.');

  // Create Prosperity history records
  const historyDays = [10, 8, 6, 4, 2, 0];
  const historyScores = [50, 55, 62, 70, 75, 82];
  for (let i = 0; i < historyDays.length; i++) {
    await prisma.prosperityHistory.create({
      data: {
        userId: user.id,
        score: historyScores[i],
        date: new Date(Date.now() - historyDays[i] * 24 * 60 * 60 * 1000)
      }
    });
  }
  console.log('📈 Created prosperity score history logs.');

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
