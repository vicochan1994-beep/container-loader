
import { SavedContainer, SavedProduct } from './types';
import { DEFAULT_CONTAINERS, DEFAULT_PRODUCTS } from './defaults';

const KEYS = {
    CONTAINERS: 'smartload_containers',
    PRODUCTS: 'smartload_products'
};

export const storage = {
    // Containers
    getContainers: (): SavedContainer[] => {
        try {
            const stored = localStorage.getItem(KEYS.CONTAINERS);
            if (!stored) return DEFAULT_CONTAINERS;
            return JSON.parse(stored);
        } catch (e) {
            console.error('Failed to load containers', e);
            return DEFAULT_CONTAINERS;
        }
    },

    saveContainer: (container: SavedContainer) => {
        const current = storage.getContainers();
        const updated = [...current, container];
        localStorage.setItem(KEYS.CONTAINERS, JSON.stringify(updated));
        return updated;
    },

    deleteContainer: (id: string) => {
        const current = storage.getContainers();
        // Don't allow deleting default containers
        const updated = current.filter(c => c.id !== id || !c.isCustom);
        localStorage.setItem(KEYS.CONTAINERS, JSON.stringify(updated));
        return updated;
    },

    // Products
    getProducts: (): SavedProduct[] => {
        try {
            const stored = localStorage.getItem(KEYS.PRODUCTS);
            if (!stored) return DEFAULT_PRODUCTS;
            return JSON.parse(stored);
        } catch (e) {
            console.error('Failed to load products', e);
            return DEFAULT_PRODUCTS;
        }
    },

    saveProduct: (product: SavedProduct) => {
        const current = storage.getProducts();
        const updated = [...current, product];
        localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(updated));
        return updated;
    },

    deleteProduct: (id: string) => {
        const current = storage.getProducts();
        const updated = current.filter(p => p.id !== id);
        localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(updated));
        return updated;
    }
};
