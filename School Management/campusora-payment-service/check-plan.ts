import 'dotenv/config';
import mongoose from 'mongoose';
import Plan from './src/modules/plan/plan.model';
import { connectDB } from './src/config/db';

const checkPlan = async () => {
  await connectDB();
  const planId = '6996c03fa0b445b3fd690443';
  console.log(`Checking for plan: ${planId}`);
  
  try {
    const plan = await Plan.findById(planId);
    if (plan) {
      console.log('✅ Plan FOUND:', JSON.stringify(plan, null, 2));
    } else {
      console.log('❌ Plan NOT FOUND');
      const allPlans = await Plan.find({});
      console.log(`Found ${allPlans.length} other plans:`, allPlans.map(p => p._id));
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.connection.close();
  }
};

checkPlan();
