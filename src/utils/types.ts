export interface Dimensions {
    length: number;
    width: number;
    height: number;
}

export interface ContainerSpec extends Dimensions {
    id: string;
    name: string;
    maxWeight?: number;
}

export interface CargoItem extends Dimensions {
    id: string;
    name: string;
    quantity: number;
    weight?: number;
    color: string;
    allowRotate?: boolean;
    allowFlip?: boolean;
    maxStackWeight?: number;
}

export interface PlacedItem {
    id: string; // Refers to CargoItem type
    position: [number, number, number]; // x, y, z coordinates of bottom-left-front corner
    rotation: [number, number, number]; // Rotation in radians (usually 0 or PI/2)
    dimensions: Dimensions; // Dimensions might be swapped if rotated
    cargoId: string;
}

export interface PackingResult {
    containerId: string;
    placedItems: PlacedItem[];
    unplacedItems: CargoItem[]; // Items that didn't fit (with quantity remaining)
    utilization: {
        volume: number; // Percentage 0-100
        weight: number; // Percentage 0-100
    };
    packedVolume: number; // Total volume of placed items
    totalWeight: number; // Total weight of placed items
    totalContainers?: number; // Estimated total containers needed for all items
}

export interface SavedContainer extends ContainerSpec {
    isCustom: boolean;
}

export interface SavedProduct extends Dimensions {
    id: string;
    name: string;
    color: string;
    weight?: number;           // 货物重量 (公斤)
    // Advanced Stacking Rules
    allowRotate?: boolean;     // 允许旋转 (水平旋转)
    allowFlip?: boolean;       // 允许翻转 (倒置)
    maxStackWeight?: number;   // 最大堆叠重量 (0=不限)
}
