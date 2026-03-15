export const CONSTANTS = {
    HOURS_PER_MONTH: 730,
    HOURS_PER_DAY: 24,
    INR_EXCHANGE_RATE: 83.00,
    ELASTIC_IP_PRICE_PER_MONTH: 3.65,
    CAPACITY_D8S_V3: 500,
    CAPACITY_D16S_V3: 1000,
    SCALING_VM_D8S: 'D8s v3',
    SCALING_VM_D16S: 'D16s v3',
    WINDOWS_LICENSE_PREMIUM_PER_VCPU: 0.0105
};

export const state = {
    configData: {},
    originalTypesData: [],
    selectedConfig: {
        totalCameras: 0,
        vmUnit: CONSTANTS.SCALING_VM_D8S,
        
        region: 'Central India', 
        os: 'Linux',
        type: 'Ubuntu',
        tier: 'Standard',
        instanceSeries: 'Dsv3-series', 
        instance: 'D4s v3', 
        
        quantity: 1, 
        timeInput: 1,
        timeUnit: 'Months',
        hours: CONSTANTS.HOURS_PER_MONTH,
        licensing: 'License included',
        
        diskTier: 'Standard HDD',
        diskSku: 'S4-32 GiB',
        diskQuantity: 1,
        addSnapshot: false,
        enableEncryption: false,
        
        transactionUnits: 0,
        
        dataTransferType: 'Inter Region',
        sourceRegion: 'Central India',
        destinationRegion: 'East Asia',
        outboundDataGB: 5
    }
};
