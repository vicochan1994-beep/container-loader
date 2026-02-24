import { Packer } from './src/utils/packingAlgorithm.js';
import { ContainerSpec, CargoItem } from './src/utils/types.js';

function runTests() {
    const packer = new Packer();

    const container: ContainerSpec = {
        id: 'c1',
        name: '20GP',
        length: 589,
        width: 235,
        height: 239,
        maxWeight: 0
    };

    console.log("--- Test 1: allowRotate = false ---");
    const itemNoRotate: CargoItem = {
        id: 'i1',
        name: 'Fixed Box',
        length: 50,
        width: 250,
        height: 50,
        quantity: 1,
        color: '#ff0000',
        allowRotate: false,
        allowFlip: false
    };

    let result = packer.pack(container, [itemNoRotate]);
    console.log(`Placed: ${result.placedItems.length} (Expected: 0)`);

    console.log("\n--- Test 2: allowRotate = true ---");
    const itemRotate: CargoItem = {
        ...itemNoRotate,
        id: 'i2',
        name: 'Rotatable Box',
        allowRotate: true
    };

    result = packer.pack(container, [itemRotate]);
    console.log(`Placed: ${result.placedItems.length} (Expected: 1)`);
    if (result.placedItems.length > 0) {
        console.log(`Orientation used: L=${result.placedItems[0].dimensions.length}, W=${result.placedItems[0].dimensions.width}, H=${result.placedItems[0].dimensions.height}`);
    }

    console.log("\n--- Test 3: allowFlip = true ---");
    const itemFlip: CargoItem = {
        ...itemNoRotate,
        id: 'i3',
        name: 'Flippable Box',
        length: 250,
        width: 50,
        height: 250,
        allowRotate: false,
        allowFlip: true // Can flip H(250) with L(250) or W(50). If it flips H with W, dims become L=250, W=250, H=50 -> still won't fit W=235.
        // Wait, if it flips H with L: -> dims: [250, 50, 250]
        // If it rotates and flips...
    };

    // Better flip test: Container H = 239. Item H = 250.
    // L=50, W=50, H=250.
    // without flip: won't fit height.
    // with flip: fits (e.g. L=250, W=50, H=50).
    const itemTall: CargoItem = {
        id: 'i4',
        name: 'Tall Box',
        length: 50,
        width: 50,
        height: 250,
        quantity: 1,
        color: '#00ff00',
        allowRotate: false,
        allowFlip: false
    };
    result = packer.pack(container, [itemTall]);
    console.log(`Tall Placed (No Flip): ${result.placedItems.length} (Expected: 0)`);

    itemTall.allowFlip = true;
    result = packer.pack(container, [itemTall]);
    console.log(`Tall Placed (With Flip): ${result.placedItems.length} (Expected: 1)`);
    if (result.placedItems.length > 0) {
        console.log(`Orientation used: L=${result.placedItems[0].dimensions.length}, W=${result.placedItems[0].dimensions.width}, H=${result.placedItems[0].dimensions.height}`);
    }
}

runTests();
