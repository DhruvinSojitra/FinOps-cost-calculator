import { fetchConfigurationData } from './api.js';
import { state } from './config.js';
import { elements, initElements, populateSelect, handleSelectionChange } from './ui.js';
import { updateBandwidthDropdowns } from '../components/bandwidth-config.js';

async function init() {
    initElements();

    // Attach event listeners to all inputs
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('change', handleSelectionChange);
        input.addEventListener('input', handleSelectionChange);
    });

    try {
        document.getElementById('loading-state').classList.remove('hidden');
        document.getElementById('main-content-wrapper').classList.add('hidden');
        
        state.configData = await fetchConfigurationData();
        state.originalTypesData = state.configData.types; 

        const seriesNames = ['All', ...new Set(state.configData.instances.map(i => i.series))];
        const seriesOptions = seriesNames.map(name => ({ name: name, code: name }));
        
        populateSelect(elements.instanceSeries, seriesOptions, state.selectedConfig.instanceSeries); 
        populateSelect(elements.region, state.configData.regions, state.selectedConfig.region);
        populateSelect(elements.os, state.configData.operatingSystems, state.selectedConfig.os);
        
        populateSelect(elements.diskTier, state.configData.diskTiers, state.selectedConfig.diskTier);
        
        updateBandwidthDropdowns();
        
        elements.vmHours.value = state.selectedConfig.timeInput;
        elements.timeUnit.value = state.selectedConfig.timeUnit;
        
        handleSelectionChange(); 
        
    } catch (error) {
        console.error("Error initializing configuration:", error);
        elements.monthlyPriceUSD.textContent = 'Error';
        elements.monthlyPriceINR.textContent = 'Error';
    } finally {
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('main-content-wrapper').classList.remove('hidden');
    }

    elements.closeBanner.addEventListener('click', () => {
        elements.infoBanner.classList.add('hidden');
    });

    document.querySelectorAll('details').forEach(detail => {
        const summary = detail.querySelector('summary');
        const chevron = summary ? summary.querySelector('.chevron') : null;
        
        if (chevron) {
            if (!detail.open) {
                chevron.classList.add('rotated');
            }
            detail.addEventListener('toggle', () => {
                chevron.classList.toggle('rotated', !detail.open);
            });
        }
    });
}

window.onload = init;
