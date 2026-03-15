export async function fetchConfigurationData() {
    try {
        // Simulate network delay for realistic SaaS feel
        await new Promise(resolve => setTimeout(resolve, 500)); 
        const response = await fetch('/src/data/mockData.json');
        if (!response.ok) {
            throw new Error('Failed to fetch configuration data');
        }
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}
