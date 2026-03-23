import { seedTradecs2SampleData } from '@/db/seeds/tradecs2';
import 'dotenv/config';

const main = async () => {
  try {
    await seedTradecs2SampleData();

    console.log('Seed TradeCS2 sample data completed.');
  } catch (error) {
    console.error('Failed to seed TradeCS2 sample data:', error);
    process.exit(1);
  }
};

void main();
