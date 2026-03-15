import { state, CONSTANTS } from './config.js';
import { formatCurrency, convertToINR } from './utils.js';
import { calculateTotalMonthlyCost } from './calculator.js';
import { getFilteredInstances, populateInstanceSelect, getCurrentInstanceDetails, updateOSDependentUI, toggleVMControls } from '../components/vm-config.js';
import { populateDiskSkus } from '../components/disk-config.js';
import { updateBandwidthDropdowns } from '../components/bandwidth-config.js';
import { updateScalingSummary, processScalingOverride } from '../components/scaling-config.js';

export const elements = {};

export function initElements() {
    Object.assign(elements, {
        totalCameras: document.getElementById('total-cameras'),
        scalingSummary: document.getElementById('scaling-summary'),
        region: document.getElementById('region'),
        os: document.getElementById('os'),
        type: document.getElementById('type'),
        typeDropdown: document.getElementById('type-dropdown'), 
        licensingOptions: document.getElementById('licensing-options'), 
        tier: document.getElementById('tier'),
        category: document.getElementById('category'),
        instanceSeries: document.getElementById('instance-series'),
        instanceSelect: document.getElementById('instance-select'), 
        instanceLabel: document.getElementById('instance-label'),
        vmQuantity: document.getElementById('vm-quantity'), 
        vmHours: document.getElementById('vm-hours'), 
        timeUnit: document.getElementById('time-unit'),
        monthlyPriceUSD: document.getElementById('monthly-price-usd'), 
        monthlyPriceINR: document.getElementById('monthly-price-inr'), 
        configSummary: document.getElementById('config-summary'),
        infoBanner: document.getElementById('info-banner'),
        closeBanner: document.getElementById('close-banner'),
        ipCost: document.getElementById('ip-cost'),
        ipPricePerMonthText: document.getElementById('ip-price-per-month-text'),
        totalIpsDisplay: document.getElementById('total-ips-display'),
        diskTier: document.getElementById('disk-tier'),
        diskSku: document.getElementById('disk-sku'),
        diskQuantity: document.getElementById('disk-quantity'),
        diskCost: document.getElementById('disk-cost'),
        diskPricePerMonth: document.getElementById('disk-price-per-month'),
        addSnapshot: document.getElementById('add-snapshot'),
        enableEncryption: document.getElementById('enable-encryption'),
        transactionUnits: document.getElementById('transaction-units'),
        transactionCost: document.getElementById('transaction-cost'),
        transactionPricePerUnit: document.getElementById('transaction-price-per-unit'),
        dataTransferType: document.getElementById('data-transfer-type'),
        sourceRegion: document.getElementById('source-region'),
        destinationRegion: document.getElementById('destination-region'),
        outboundDataGB: document.getElementById('outbound-data-gb'),
        bandwidthCost: document.getElementById('bandwidth-cost'),
        finalMonthlyCostUSD: document.getElementById('final-monthly-cost-usd'),
        finalMonthlyCostINR: document.getElementById('final-monthly-cost-inr')
    });
}

export function populateSelect(selectElement, dataArray, selectedValue) {
    selectElement.innerHTML = ''; 
    dataArray.forEach(item => {
        const name = item.name || item.value || item; 
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        if (name === selectedValue) {
            option.selected = true;
        }
        selectElement.appendChild(option);
    });
}

export function updateUI() {
    const currentInstance = getCurrentInstanceDetails();
    const filteredInstances = getFilteredInstances();
    const prices = calculateTotalMonthlyCost(currentInstance); 

    const totalUSD = prices.totalUSD;
    const totalINR = convertToINR(totalUSD);

    const isScalingActive = state.selectedConfig.totalCameras > 0;
    toggleVMControls(isScalingActive);

    updateOSDependentUI(populateSelect);

    elements.vmQuantity.value = state.selectedConfig.quantity; 
    elements.vmHours.value = state.selectedConfig.timeInput;
    elements.timeUnit.value = state.selectedConfig.timeUnit;

    populateInstanceSelect(filteredInstances);
    
    if (currentInstance) {
        elements.instanceLabel.textContent = `INSTANCE (${filteredInstances.length} Available)`;
        
        let licensingStr = '';
        if (state.selectedConfig.os === 'Windows') {
            licensingStr = (state.selectedConfig.licensing === 'Azure Hybrid Benefit') ? ' (AHB)' : ' (Incl. License)';
        }

        const summaryText = `${state.selectedConfig.quantity} ${currentInstance.name} (${currentInstance.vcpus} vCPUs, ${currentInstance.ram} GB RAM) x ${state.selectedConfig.timeInput} ${state.selectedConfig.timeUnit}${licensingStr}`;
        elements.configSummary.textContent = summaryText;
    } else {
        elements.instanceLabel.textContent = `INSTANCE (0 Available)`;
        elements.configSummary.textContent = `Configuration selection incomplete or invalid.`;
    }

    populateDiskSkus();
    updateBandwidthDropdowns();
    
    const ipCostINR = convertToINR(prices.ipCost);
    const diskCostINR = convertToINR(prices.diskCost);
    const transactionCostINR = convertToINR(prices.transactionCost);
    const bandwidthCostINR = convertToINR(prices.bandwidthCost);

    elements.totalIpsDisplay.textContent = state.selectedConfig.quantity;
    elements.ipCost.textContent = formatCurrency(ipCostINR, 'INR');
    elements.ipPricePerMonthText.textContent = formatCurrency(convertToINR(CONSTANTS.ELASTIC_IP_PRICE_PER_MONTH), 'INR');
    
    updateScalingSummary();
    
    elements.diskCost.textContent = formatCurrency(diskCostINR, 'INR');
    elements.transactionCost.textContent = formatCurrency(transactionCostINR, 'INR');
    elements.transactionPricePerUnit.textContent = `${formatCurrency(convertToINR(state.configData.transactionCostPer10k), 'INR')} per unit`;
    elements.bandwidthCost.textContent = formatCurrency(bandwidthCostINR, 'INR');
    
    elements.monthlyPriceINR.textContent = formatCurrency(totalINR, 'INR');
    elements.monthlyPriceUSD.textContent = formatCurrency(totalUSD, 'USD');
    
    elements.finalMonthlyCostINR.textContent = formatCurrency(totalINR, 'INR');
    elements.finalMonthlyCostUSD.textContent = formatCurrency(totalUSD, 'USD');
}

export function handleSelectionChange() {
    const inputTimeValue = parseFloat(elements.vmHours.value) || 0;
    const inputTimeUnit = elements.timeUnit.value;
    
    state.selectedConfig.timeInput = inputTimeValue;
    state.selectedConfig.timeUnit = inputTimeUnit;

    let effectiveHours = 0;
    if (inputTimeUnit === 'Hours') {
        effectiveHours = inputTimeValue;
    } else if (inputTimeUnit === 'Days') {
        effectiveHours = inputTimeValue * CONSTANTS.HOURS_PER_DAY; 
    } else if (inputTimeUnit === 'Months') {
        effectiveHours = inputTimeValue * CONSTANTS.HOURS_PER_MONTH; 
    }
    state.selectedConfig.hours = effectiveHours; 

    const isOverrideActive = processScalingOverride();
    
    if (!isOverrideActive) {
        state.selectedConfig.quantity = parseInt(elements.vmQuantity.value) || 0;
        state.selectedConfig.instanceSeries = elements.instanceSeries.value;
        state.selectedConfig.instance = elements.instanceSelect.value;
    } 
    
    state.selectedConfig.region = elements.region.value;
    state.selectedConfig.os = elements.os.value;
    state.selectedConfig.tier = elements.tier.value;
    
    const selectedLicenseEl = document.querySelector('input[name="licensing"]:checked');
    state.selectedConfig.licensing = state.selectedConfig.os === 'Windows' && selectedLicenseEl 
                                ? selectedLicenseEl.value 
                                : 'License included'; 
    
    if (state.selectedConfig.os !== 'Windows') {
        state.selectedConfig.type = elements.type.value;
    }

    const oldDiskTier = state.selectedConfig.diskTier;
    state.selectedConfig.diskTier = elements.diskTier.value;

    if (oldDiskTier !== state.selectedConfig.diskTier) {
        const newSku = state.configData.diskSkus.find(s => s.tier === state.selectedConfig.diskTier);
        state.selectedConfig.diskSku = newSku ? newSku.name : ''; 
    } else {
        state.selectedConfig.diskSku = elements.diskSku.value;
    }
    state.selectedConfig.diskQuantity = parseInt(elements.diskQuantity.value) || 0;
    state.selectedConfig.addSnapshot = elements.addSnapshot.checked;
    state.selectedConfig.enableEncryption = elements.enableEncryption.checked;
    
    state.selectedConfig.transactionUnits = parseInt(elements.transactionUnits.value) || 0;
    
    state.selectedConfig.dataTransferType = elements.dataTransferType.value;
    state.selectedConfig.sourceRegion = elements.sourceRegion.value;
    state.selectedConfig.destinationRegion = elements.destinationRegion.value;
    state.selectedConfig.outboundDataGB = parseInt(elements.outboundDataGB.value) || 0;

    updateUI();
}
