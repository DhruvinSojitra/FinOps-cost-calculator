import { state, CONSTANTS } from '../js/config.js';
import { elements } from '../js/ui.js';
import { calculateRequiredVMs } from '../js/calculator.js';

export function updateScalingSummary() {
    const isScalingActive = state.selectedConfig.totalCameras > 0;
    if (isScalingActive) {
        const vmCapacity = state.selectedConfig.vmUnit === CONSTANTS.SCALING_VM_D8S ? CONSTANTS.CAPACITY_D8S_V3 : CONSTANTS.CAPACITY_D16S_V3;
        elements.scalingSummary.textContent = `${state.selectedConfig.totalCameras} cameras require ${state.selectedConfig.quantity} x ${state.selectedConfig.vmUnit} VMs (${vmCapacity} capacity)`;
    } else {
        elements.scalingSummary.textContent = '--';
    }
}

export function processScalingOverride() {
    const cameraCount = parseInt(elements.totalCameras.value) || 0;
    const selectedVMUnit = document.querySelector('input[name="vm-unit"]:checked').value;
    
    state.selectedConfig.totalCameras = cameraCount;
    state.selectedConfig.vmUnit = selectedVMUnit;

    let isOverrideActive = false;
    
    if (cameraCount > 0) {
        isOverrideActive = true;
        const scalingResult = calculateRequiredVMs(cameraCount, selectedVMUnit);
        
        state.selectedConfig.quantity = scalingResult.requiredVMs;
        state.selectedConfig.instance = scalingResult.vmName;
        state.selectedConfig.instanceSeries = scalingResult.vmSeries;
    }
    
    return isOverrideActive;
}
