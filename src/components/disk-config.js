import { state } from '../js/config.js';
import { elements, populateSelect } from '../js/ui.js';
import { formatCurrency, convertToINR } from '../js/utils.js';

export function populateDiskSkus() {
    const selectedTier = state.selectedConfig.diskTier;
    const filteredSkus = state.configData.diskSkus.filter(sku => sku.tier === selectedTier);
    
    const currentSkuExists = filteredSkus.some(s => s.name === state.selectedConfig.diskSku);
    if (!currentSkuExists && filteredSkus.length > 0) {
        state.selectedConfig.diskSku = filteredSkus[0].name;
    } else if (filteredSkus.length === 0) {
        state.selectedConfig.diskSku = '';
    }
    
    populateSelect(elements.diskSku, filteredSkus.map(s => s.name), state.selectedConfig.diskSku);

    const currentSku = state.configData.diskSkus.find(s => s.name === state.selectedConfig.diskSku);
    if (currentSku) {
        const priceINR = convertToINR(currentSku.monthlyPriceUSD);
        elements.diskPricePerMonth.textContent = formatCurrency(priceINR, 'INR') + ' per month';
    } else {
        elements.diskPricePerMonth.textContent = formatCurrency(0, 'INR') + ' per month';
    }
}
