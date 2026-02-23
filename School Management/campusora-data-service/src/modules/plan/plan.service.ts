import Plan, { IPlan } from './plan.model';

export const createPlan = async (data: Partial<IPlan>) => {
  const existing = await Plan.findOne({ name: data.name });
  if (existing) throw new Error('Plan with this name already exists');
  return Plan.create(data);
};

export const getPlans = async (activeOnly = true) => {
  const query = activeOnly ? { isActive: true } : {};
  return Plan.find(query).sort({ amount: 1 });
};

export const getPlanById = async (id: string) => {
  const plan = await Plan.findById(id);
  if (!plan) throw new Error('Plan not found');
  return plan;
};
