import { CargoItem, ContainerSpec, PackingResult, PlacedItem } from './types';
import { v4 as uuidv4 } from 'uuid';

// Simple types for internal logic
interface Space {
    x: number;
    y: number;
    z: number;
    length: number;
    width: number;
    height: number;
}

// Basic heuristic packer
export class Packer {
    pack(bin: ContainerSpec, items: CargoItem[]): PackingResult[] {
        const container = {
            ...bin,
            length: Number(bin.length),
            width: Number(bin.width),
            height: Number(bin.height)
        };
        // Flatten items list based on quantity
        let itemsToPack: { item: CargoItem, id: string }[] = [];
        items.forEach(cargo => {
            for (let i = 0; i < cargo.quantity; i++) {
                itemsToPack.push({ item: cargo, id: uuidv4() });
            }
        });

        // Sort by volume descending (simple heuristic)
        itemsToPack.sort((a, b) => {
            const volA = a.item.length * a.item.width * a.item.height;
            const volB = b.item.length * b.item.width * b.item.height;
            return volB - volA;
        });

        const results: PackingResult[] = [];

        while (itemsToPack.length > 0) {
            const placedItems: PlacedItem[] = [];
            const spaces: Space[] = [{
                x: 0,
                y: 0,
                z: 0,
                length: container.length,
                width: container.width,
                height: container.height
            }];

            const remainingItems: { item: CargoItem, id: string }[] = [];

            for (let i = 0; i < itemsToPack.length; i++) {
                const { item, id } = itemsToPack[i];
                let bestSpaceIndex = -1;
                let placement: PlacedItem | null = null;

                // Try to find a space that fits
                for (let s = 0; s < spaces.length; s++) {
                    const space = spaces[s];

                    // Define orientations to try
                    const orientations: { dims: [number, number, number], rot: [number, number, number] }[] = [];

                    // 1. Standard (L, W, H)
                    orientations.push({ dims: [item.length, item.width, item.height], rot: [0, 0, 0] });

                    // 2. Rotate Z (W, L, H)
                    if (item.allowRotate !== false) {
                        orientations.push({ dims: [item.width, item.length, item.height], rot: [0, 0, Math.PI / 2] });
                    }

                    // 3. Flip logic (swapping Height with L/W)
                    if (item.allowFlip) {
                        orientations.push({ dims: [item.length, item.height, item.width], rot: [Math.PI / 2, 0, 0] });
                        orientations.push({ dims: [item.height, item.width, item.length], rot: [0, Math.PI / 2, 0] });
                        if (item.allowRotate !== false) {
                            orientations.push({ dims: [item.height, item.length, item.width], rot: [Math.PI / 2, Math.PI / 2, 0] });
                            orientations.push({ dims: [item.width, item.height, item.length], rot: [0, Math.PI / 2, Math.PI / 2] });
                        }
                    }

                    let bestOrientation = null;
                    for (const orient of orientations) {
                        if (orient.dims[0] <= space.length && orient.dims[1] <= space.width && orient.dims[2] <= space.height) {
                            bestOrientation = orient;
                            break;
                        }
                    }

                    if (bestOrientation) {
                        bestSpaceIndex = s;
                        placement = {
                            id: id,
                            cargoId: item.id,
                            position: [space.x, space.y, space.z],
                            rotation: bestOrientation.rot,
                            dimensions: {
                                length: bestOrientation.dims[0],
                                width: bestOrientation.dims[1],
                                height: bestOrientation.dims[2]
                            }
                        };
                        break;
                    }
                }

                if (bestSpaceIndex !== -1 && placement) {
                    placedItems.push(placement);

                    const usedSpace = spaces[bestSpaceIndex];
                    const itemL = placement.dimensions.length;
                    const itemW = placement.dimensions.width;
                    const itemH = placement.dimensions.height;

                    const newSpaceRight: Space = { x: usedSpace.x + itemL, y: usedSpace.y, z: usedSpace.z, length: usedSpace.length - itemL, width: usedSpace.width, height: usedSpace.height };
                    const newSpaceTop: Space = { x: usedSpace.x, y: usedSpace.y + itemH, z: usedSpace.z, length: itemL, height: usedSpace.height - itemH, width: usedSpace.width };
                    const newSpaceFront: Space = { x: usedSpace.x, y: usedSpace.y, z: usedSpace.z + itemW, length: itemL, height: itemH, width: usedSpace.width - itemW };

                    spaces.splice(bestSpaceIndex, 1);

                    if (newSpaceRight.length > 0 && newSpaceRight.height > 0 && newSpaceRight.width > 0) spaces.push(newSpaceRight);
                    if (newSpaceTop.length > 0 && newSpaceTop.height > 0 && newSpaceTop.width > 0) spaces.push(newSpaceTop);
                    if (newSpaceFront.length > 0 && newSpaceFront.height > 0 && newSpaceFront.width > 0) spaces.push(newSpaceFront);

                    spaces.sort((a, b) => {
                        if (a.y !== b.y) return a.y - b.y;
                        if (a.z !== b.z) return a.z - b.z;
                        return a.x - b.x;
                    });
                } else {
                    remainingItems.push({ item, id });
                }
            }

            // Calculate stats for THIS container
            const totalVolume = bin.length * bin.width * bin.height;
            let usedVolume = 0;
            let totalWeight = 0;

            placedItems.forEach(p => {
                usedVolume += p.dimensions.length * p.dimensions.width * p.dimensions.height;
                const originalItem = items.find(k => k.id === p.cargoId);
                if (originalItem && originalItem.weight) {
                    totalWeight += originalItem.weight;
                }
            });

            let weightUtil = 0;
            if (bin.maxWeight && bin.maxWeight > 0) {
                weightUtil = (totalWeight / bin.maxWeight) * 100;
            }

            // Unplaced quantities for THIS attempt
            const unplacedItemsAggregated: CargoItem[] = [];
            const placedIds = new Set(placedItems.map(p => p.id));

            itemsToPack.forEach(({ item, id }) => {
                if (!placedIds.has(id)) {
                    const existing = unplacedItemsAggregated.find(u => u.id === item.id);
                    if (existing) {
                        existing.quantity += 1;
                    } else {
                        unplacedItemsAggregated.push({ ...item, quantity: 1 });
                    }
                }
            });

            results.push({
                containerId: container.id,
                placedItems,
                unplacedItems: unplacedItemsAggregated,
                utilization: {
                    volume: (usedVolume / totalVolume) * 100,
                    weight: weightUtil
                },
                packedVolume: usedVolume,
                totalWeight: totalWeight
            });

            // If we didn't manage to place anything at all, break to prevent infinite loop
            if (placedItems.length === 0) {
                console.error("Packing failed: Items cannot fit in container.");
                break;
            }

            // Continue with only the items that didn't fit
            itemsToPack = remainingItems;
        }

        // Apply totalContainers to all results for easy UI access
        results.forEach(res => {
            res.totalContainers = results.length;
        });

        // The overall "pack" function currently returns one result type, but we want an array.
        // We can either return the first result and add a 'siblingResults' array to it, or return the whole array.
        // Let's attach full array to the first item for minimal breaking changes, or return the array.
        return results;
    }
}
