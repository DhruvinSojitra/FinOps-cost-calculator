import { state, CONSTANTS } from '../js/config.js';
import { elements } from '../js/ui.js';
import { formatCurrency, convertToINR } from '../js/utils.js';

export function getFilteredInstances() {
    const selectedSeries = state.selectedConfig.instanceSeries;
    const filtered = state.configData.instances.filter(i => selectedSeries === 'All' || i.series === selectedSeries);
    
    if (state.selectedConfig.totalCameras > 0 && !filtered.some(i => i.name === state.selectedConfig.instance)) {
        const calculatedInstance = state.configData.instances.find(i => i.name === state.selectedConfig.instance);
        if (calculatedInstance) {
            filtered.push(calculatedInstance);
        }
    }
    return filtered;
}

export function populateInstanceSelect(filteredInstances) {
    const selectElement = elements.instanceSelect;
    selectElement.innerHTML = '';
    
    const isScalingActive = state.selectedConfig.totalCameras > 0;
    const calculatedVmName = state.selectedConfig.instance;

    if (filteredInstances.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No instances available';
        selectElement.appendChild(option);
        state.selectedConfig.instance = '';
        return;
    }

    filteredInstances.forEach(instance => {
        const option = document.createElement('option');
        let effectivePricePerHour = instance.pricePerHour;
        let licenseSuffix = '';
        
        if (state.selectedConfig.os === 'Windows') {
            if (state.selectedConfig.licensing === 'License included') {
                effectivePricePerHour += instance.vcpus * CONSTANTS.WINDOWS_LICENSE_PREMIUM_PER_VCPU;
                licenseSuffix = ' (Incl. License)';
            } else if (state.selectedConfig.licensing === 'Azure Hybrid Benefit') {
                licenseSuffix = ' (AHB Applied)';
            }
        }

        const pricePerHourINR = convertToINR(effectivePricePerHour);
        const priceText = `~${formatCurrency(pricePerHourINR, 'INR')}/hr${licenseSuffix}`; 
        option.textContent = `${instance.name} – ${instance.vcpus} vCPUs • ${instance.ram} GB RAM • ${instance.storage} GB temp • ${priceText}`;
        option.value = instance.name;
        
        if (isScalingActive && instance.name === calculatedVmName) {
            option.selected = true;
        } else if (!isScalingActive && instance.name === state.selectedConfig.instance) {
            option.selected = true;
        }
        
        selectElement.appendChild(option);
    });
    
    state.selectedConfig.instance = elements.instanceSelect.value;
}

export function getCurrentInstanceDetails() {
    return state.configData.instances.find(i => i.name === state.selectedConfig.instance);
}

export function updateOSDependentUI(populateSelect) {
    const isWindows = state.selectedConfig.os === 'Windows';
    const isLinuxOrRedHat = state.selectedConfig.os === 'Linux' || state.selectedConfig.os === 'Red Hat';

    elements.licensingOptions.classList.toggle('hidden', !isWindows);
    elements.typeDropdown.classList.toggle('hidden', !isLinuxOrRedHat);

    if (isLinuxOrRedHat) {
        if (elements.type.options.length === 0 || elements.type.options[0].value === 'None' || elements.type.value === 'None') {
            populateSelect(elements.type, state.originalTypesData, state.originalTypesData[0].name);
            state.selectedConfig.type = elements.type.value; 
        }
    } else {
        elements.type.innerHTML = '<option value="None">N/A for Windows</option>';
        state.selectedConfig.type = 'None';
    }
}

export function toggleVMControls(disable) {
    const fields = [elements.vmQuantity, elements.instanceSeries, elements.instanceSelect];
    fields.forEach(field => {
        if (disable) {
            field.classList.add('overridden-field');
            field.setAttribute('disabled', 'true');
        } else {
            field.classList.remove('overridden-field');
            field.removeAttribute('disabled');
        }
    });
}
