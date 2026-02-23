import Joi from 'joi';

export const createPlanSchema = Joi.object({
  name: Joi.string().required(),
  amount: Joi.number().required(), // 0 for free
  currency: Joi.string().default('INR'),
  duration: Joi.number().required(), // in days
  features: Joi.array().items(Joi.string()),
  isActive: Joi.boolean(),
});
