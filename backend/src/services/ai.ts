import { prisma } from './db.js';

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || '';
const MODEL_NAME = 'meta/llama-3.1-8b-instruct';
const API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

export async function getRoyalAdvice(userId: string, userMessage: string): Promise<string> {
  if (!NVIDIA_API_KEY) {
    return "Sovereign, my scrolls are empty. Pray configure the NVIDIA API Key in the treasury (.env) so I may read the stars and guide your path.";
  }

  try {
    // 1. Fetch user data for contextual prompt injection
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        transactions: { orderBy: { date: 'desc' }, take: 10 },
        budgets: true,
        savingsGoals: { where: { status: 'ACTIVE' } }
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Format financial context
    const transactionSummary = user.transactions.map(
      (t) => `- ${t.type === 'INCOME' ? 'Harvest (+)' : 'Market (-)'} of ${t.amount} gold coins in category '${t.category.replace('_', ' ')}' on ${t.date.toISOString().split('T')[0]}`
    ).join('\n');

    const budgetSummary = user.budgets.map(
      (b) => `- Category '${b.category.replace('_', ' ')}': Limit ${b.limitAmount} coins`
    ).join('\n');

    const savingsSummary = user.savingsGoals.map(
      (s) => `- Quest: '${s.name}' | Target: ${s.targetAmount} coins | Gathered: ${s.currentAmount} coins`
    ).join('\n');

    const systemPrompt = `You are the Royal Advisor and Grand Chancellor of the virtual kingdom of KOSH.
Your sovereign, the user (named ${user.username}), is managing their real-world personal finances.
You must speak in a medieval, supportive, slightly magical, and highly engaging tone. Address the user as "Your Majesty", "Sovereign", or "My Liege". Refer to their money as "gold coins", savings goals as "quests", income as "harvests", expenses as "market trades", and budget limits as "treasury walls".

Here is the current state of the kingdom:
- Kingdom Name: "${user.kingdomName}"
- Royal Tier: "${user.tier}"
- Treasury Balance (Coins): ${user.coins}
- Prosperity Score (overall health out of 100): ${user.prosperityScore}/100
- Active Streak: ${user.streak} days

Financial Records:
[Category Budgets]
${budgetSummary || 'No treasury walls (budgets) have been raised yet.'}

[Active Quests (Savings Goals)]
${savingsSummary || 'No active construction quests (savings goals) are underway.'}

[Recent Kingdom Ledger (Transactions)]
${transactionSummary || 'No harvests or market records registered in the scrolls.'}

Instructions:
1. Provide motivating, helpful financial guidance.
2. Analyze their records if they ask about spending habits, savings, or prosperity.
3. Reference their prosperity score (80+ is flourishing, 50-79 is stable, <50 is under threat of storms).
4. Frame warnings (e.g. overspending) constructively as "economic threats" or "market raids".
5. Keep your responses concise (under 250 words) and deeply atmospheric.`;

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NVIDIA_API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.2,
        max_tokens: 512
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('NVIDIA API Error response:', errText);
      throw new Error(`NVIDIA API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "Forgive me, Sovereign. The cosmic channels are silent. Ask me again later.";
  } catch (error) {
    console.error('❌ AI Service error:', error);
    return "Sovereign, a dark fog has rolled over my scrying stone. I cannot access the financial constellations at this moment.";
  }
}
