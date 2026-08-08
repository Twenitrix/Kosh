import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export function startGuidedTour(onComplete?: () => void) {
  const driverObj = driver({
    showProgress: true,
    animate: true,
    allowClose: false,
    doneBtnText: 'Start Ruling 👑',
    nextBtnText: 'Next ⚔️',
    prevBtnText: 'Back 🛡️',
    steps: [
      {
        element: '#tour-castle',
        popover: {
          title: '🏰 The Keep (Prosperity Keep)',
          description: 'Here reigns your Prosperity Score. As your Level increases, your Keep upgrades visually through 5 tiers: Apprentice Village 🏡 -> Builder Keep 🏰 -> Knight Castle 🏰 -> Ruler Kingdom 👑 -> Emperor Empire 🌟! Watch your kingdom grow.',
          side: 'bottom',
          align: 'start'
        }
      },
      {
        element: '#tour-farms',
        popover: {
          title: '🌾 The Farms (Income)',
          description: 'Your monthly harvest income. Log stipends, allowances, or wages to sow crops and fund your vaults.',
          side: 'bottom',
          align: 'start'
        }
      },
      {
        element: '#tour-marketplace',
        popover: {
          title: '⚖️ The Market (Expenses)',
          description: 'Tracks market trades (expenses). Keep category spending within limits to ward off enemy raids and economic storms.',
          side: 'top',
          align: 'start'
        }
      },
      {
        element: '#tour-treasury',
        popover: {
          title: '🗝️ The Treasury (Savings Quests)',
          description: 'Embark on construction quests to build vaults (savings goals). Log gold deposits to fill up chests and secure your future.',
          side: 'right',
          align: 'start'
        }
      },
      {
        element: '#tour-scrolls',
        popover: {
          title: '📜 Royal Missions (Scrolls)',
          description: 'Fulfill challenges like saving gold or maintaining logging streaks to earn XP rewards and coin chests.',
          side: 'left',
          align: 'start'
        }
      },
      {
        element: '#tour-advisor',
        popover: {
          title: '🧙‍♂️ Grand Chancellor (Royal Advisor)',
          description: 'Query your Grand Chancellor for budget strategies, ledger analytics, and spending forecasts (powered by LLM Llama 3.1).',
          side: 'left',
          align: 'start'
        }
      },
      {
        element: '#tour-analytics',
        popover: {
          title: '📊 Scrying Mirrors (Analytics)',
          description: 'Behold scrolls mapping out spending trends, category splits, and monthly ledger balance sheets.',
          side: 'top',
          align: 'center'
        }
      }
    ],
    onDestroyed: () => {
      if (onComplete) onComplete();
    }
  });

  driverObj.drive();
}
