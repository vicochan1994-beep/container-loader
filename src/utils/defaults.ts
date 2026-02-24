
import { SavedContainer, SavedProduct } from './types';

export const DEFAULT_CONTAINERS: SavedContainer[] = [
    {
        id: '20gp',
        name: '20GP 标准柜',
        length: 589,
        width: 235,
        height: 239,
        maxWeight: 28000,
        isCustom: false
    },
    {
        id: '40gp',
        name: '40GP 标准柜',
        length: 1203,
        width: 235,
        height: 239,
        maxWeight: 28000,
        isCustom: false
    },
    {
        id: '40hq',
        name: '40HQ 高柜',
        length: 1203,
        width: 235,
        height: 269,
        maxWeight: 28000,
        isCustom: false
    }
];

export const DEFAULT_PRODUCTS: SavedProduct[] = [
    { id: 'p1', name: '标准纸箱 A (50x40x40)', length: 50, width: 40, height: 40, color: '#FF6B6B' },
    { id: 'p2', name: '标准纸箱 B (40x60x40)', length: 40, width: 60, height: 40, color: '#4ECDC4' },
    { id: 'p3', name: '小件盒 (30x18x22)', length: 30, width: 18, height: 22, color: '#ffe66d' },
    { id: 'p4', name: '长条箱 (53x23x29)', length: 53, width: 23, height: 29, color: '#fab1a0' },
];
