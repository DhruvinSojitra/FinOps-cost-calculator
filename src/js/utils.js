import { CONSTANTS } from './config.js';

export const formatCurrency = (amount, currencyCode = 'USD') => {
    if (currencyCode === 'INR') {
        return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else {
        return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
};

export function convertToINR(usdAmount) {
    return usdAmount * CONSTANTS.INR_EXCHANGE_RATE;
}
