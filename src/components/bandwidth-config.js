import { state } from '../js/config.js';
import { elements, populateSelect } from '../js/ui.js';

export function updateBandwidthDropdowns() {
    const regions = state.configData.regions.map(r => r.name);
    populateSelect(elements.sourceRegion, regions, state.selectedConfig.sourceRegion);
    populateSelect(elements.destinationRegion, regions, state.selectedConfig.destinationRegion);

    const isInterRegion = state.selectedConfig.dataTransferType === 'Inter Region';
    const sourceDiv = elements.sourceRegion.closest('div');
    const destDiv = elements.destinationRegion.closest('div');
    
    if (sourceDiv) sourceDiv.classList.toggle('hidden', !isInterRegion);
    if (destDiv) destDiv.classList.toggle('hidden', !isInterRegion);
}
