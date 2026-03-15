import { CONSTANTS, state } from './config.js';

export function calculateRequiredVMs(cameraCount, vmUnit) {
    if (cameraCount <= 0) return { requiredVMs: 0, vmName: '', vmSeries: '', capacity: 0 };
    
    let capacity;
    let vmName;
    let vmSeries = 'Dsv3-series'; 

    if (vmUnit === CONSTANTS.SCALING_VM_D16S) {
        capacity = CONSTANTS.CAPACITY_D16S_V3;
        vmName = CONSTANTS.SCALING_VM_D16S;
    } else { 
        capacity = CONSTANTS.CAPACITY_D8S_V3;
        vmName = CONSTANTS.SCALING_VM_D8S;
    }

    const requiredVMs = Math.ceil(cameraCount / capacity);
    
    return { requiredVMs, vmName, vmSeries, capacity };
}

export function calculateElasticIPCost() {
    let monthlyMultiplier = 1;
    if (state.selectedConfig.timeUnit === 'Hours') {
        monthlyMultiplier = state.selectedConfig.timeInput / CONSTANTS.HOURS_PER_MONTH;
    } else if (state.selectedConfig.timeUnit === 'Days') {
        monthlyMultiplier = (state.selectedConfig.timeInput * CONSTANTS.HOURS_PER_DAY) / CONSTANTS.HOURS_PER_MONTH;
    }
    
    return CONSTANTS.ELASTIC_IP_PRICE_PER_MONTH * state.selectedConfig.quantity * monthlyMultiplier;
}

export function calculateVMCost(instance) {
    if (!instance) return 0;

    let priceUSDPerHour = instance.pricePerHour; 

    if (state.selectedConfig.os === 'Windows' && state.selectedConfig.licensing === 'License included') {
        const licensePremiumPerHour = instance.vcpus * CONSTANTS.WINDOWS_LICENSE_PREMIUM_PER_VCPU;
        priceUSDPerHour += licensePremiumPerHour;
    }
    
    return priceUSDPerHour * state.selectedConfig.quantity * state.selectedConfig.hours; 
}

export function calculateDiskCost() {
    const diskSku = state.configData.diskSkus.find(s => s.name === state.selectedConfig.diskSku);
    if (!diskSku || state.selectedConfig.diskQuantity === 0) return 0;

    let cost = diskSku.monthlyPriceUSD * state.selectedConfig.diskQuantity * state.selectedConfig.quantity; 
    
    let monthlyMultiplier = 1;
    if (state.selectedConfig.timeUnit === 'Hours') {
        monthlyMultiplier = state.selectedConfig.timeInput / CONSTANTS.HOURS_PER_MONTH;
    } else if (state.selectedConfig.timeUnit === 'Days') {
        monthlyMultiplier = (state.selectedConfig.timeInput * CONSTANTS.HOURS_PER_DAY) / CONSTANTS.HOURS_PER_MONTH;
    }
    
    cost *= monthlyMultiplier;

    if (state.selectedConfig.addSnapshot) {
        cost += (diskSku.sizeGB * state.configData.snapshotPriceUSD) * state.selectedConfig.quantity * monthlyMultiplier;
    }

    if (state.selectedConfig.enableEncryption) {
        cost += state.configData.encryptionPriceUSD * state.selectedConfig.quantity * monthlyMultiplier; 
    }

    return cost;
}

export function calculateTransactionCost() {
    const units = state.selectedConfig.transactionUnits;
    return units * state.configData.transactionCostPer10k * state.selectedConfig.quantity; 
}

export function calculateBandwidthCost() {
    const type = state.selectedConfig.dataTransferType;
    const gb = state.selectedConfig.outboundDataGB;
    if (gb === 0) return 0;

    const tiers = state.configData.dataTransferCosts['Outbound'];

    if (type === 'Inter Region') {
        const source = state.selectedConfig.sourceRegion;
        const destination = state.selectedConfig.destinationRegion;
        const costMap = state.configData.dataTransferCosts['Inter Region'];
        
        const key1 = `${source}-${destination}`;
        const key2 = `${destination}-${source}`; 

        const pricePerGB = costMap[key1] || costMap[key2] || 0; 
        return pricePerGB * gb;

    } else if (type === 'Outbound') {
        let remainingGB = gb;
        let cost = 0;

        const tier1Consumption = Math.min(remainingGB, tiers.tier1_gb);
        cost += tier1Consumption * tiers.tier1_price;
        remainingGB -= tier1Consumption;

        if (remainingGB > 0) {
            const tier2Consumption = Math.min(remainingGB, tiers.tier2_gb);
            cost += tier2Consumption * tiers.tier2_price;
            remainingGB -= tier2Consumption;
        }

        if (remainingGB > 0) {
            cost += remainingGB * tiers.default_price;
        }
        
        return cost;
    }
    return 0;
}

export function calculateTotalMonthlyCost(currentInstance) {
    if (!currentInstance) {
        return { vmCost: 0, diskCost: 0, transactionCost: 0, ipCost: 0, bandwidthCost: 0, totalUSD: 0 };
    }

    const vmCost = calculateVMCost(currentInstance);
    const diskCost = calculateDiskCost();
    const transactionCost = calculateTransactionCost();
    const ipCost = calculateElasticIPCost();
    const bandwidthCost = calculateBandwidthCost();
    
    const totalUSD = vmCost + diskCost + transactionCost + ipCost + bandwidthCost;

    return { vmCost, diskCost, transactionCost, ipCost, bandwidthCost, totalUSD };
}
