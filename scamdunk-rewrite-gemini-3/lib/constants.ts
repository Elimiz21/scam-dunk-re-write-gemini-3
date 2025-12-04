export const FREE_CHECKS_PER_MONTH = 5;
export const PAID_CHECKS_PER_MONTH = 200;

export const PLANS = {
  FREE: {
    name: 'Free Tier',
    price: 0,
    limit: FREE_CHECKS_PER_MONTH,
  },
  PAID: {
    name: 'ScamDunk Pro',
    price: 29,
    limit: PAID_CHECKS_PER_MONTH,
  }
};