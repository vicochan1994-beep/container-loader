// node_modules/uuid/dist-node/stringify.js
var byteToHex = [];
for (let i = 0; i < 256; ++i) {
  byteToHex.push((i + 256).toString(16).slice(1));
}
function unsafeStringify(arr, offset = 0) {
  return (byteToHex[arr[offset + 0]] + byteToHex[arr[offset + 1]] + byteToHex[arr[offset + 2]] + byteToHex[arr[offset + 3]] + "-" + byteToHex[arr[offset + 4]] + byteToHex[arr[offset + 5]] + "-" + byteToHex[arr[offset + 6]] + byteToHex[arr[offset + 7]] + "-" + byteToHex[arr[offset + 8]] + byteToHex[arr[offset + 9]] + "-" + byteToHex[arr[offset + 10]] + byteToHex[arr[offset + 11]] + byteToHex[arr[offset + 12]] + byteToHex[arr[offset + 13]] + byteToHex[arr[offset + 14]] + byteToHex[arr[offset + 15]]).toLowerCase();
}

// node_modules/uuid/dist-node/rng.js
import { randomFillSync } from "node:crypto";
var rnds8Pool = new Uint8Array(256);
var poolPtr = rnds8Pool.length;
function rng() {
  if (poolPtr > rnds8Pool.length - 16) {
    randomFillSync(rnds8Pool);
    poolPtr = 0;
  }
  return rnds8Pool.slice(poolPtr, poolPtr += 16);
}

// node_modules/uuid/dist-node/native.js
import { randomUUID } from "node:crypto";
var native_default = { randomUUID };

// node_modules/uuid/dist-node/v4.js
function _v4(options, buf, offset) {
  options = options || {};
  const rnds = options.random ?? options.rng?.() ?? rng();
  if (rnds.length < 16) {
    throw new Error("Random bytes length must be >= 16");
  }
  rnds[6] = rnds[6] & 15 | 64;
  rnds[8] = rnds[8] & 63 | 128;
  if (buf) {
    offset = offset || 0;
    if (offset < 0 || offset + 16 > buf.length) {
      throw new RangeError(`UUID byte range ${offset}:${offset + 15} is out of buffer bounds`);
    }
    for (let i = 0; i < 16; ++i) {
      buf[offset + i] = rnds[i];
    }
    return buf;
  }
  return unsafeStringify(rnds);
}
function v4(options, buf, offset) {
  if (native_default.randomUUID && !buf && !options) {
    return native_default.randomUUID();
  }
  return _v4(options, buf, offset);
}
var v4_default = v4;

// src/utils/packingAlgorithm.js
var Packer = class {
  pack(bin, items) {
    const container = {
      ...bin,
      length: Number(bin.length),
      width: Number(bin.width),
      height: Number(bin.height)
    };
    const placedItems = [];
    let spaces = [{
      x: 0,
      y: 0,
      z: 0,
      length: container.length,
      width: container.width,
      height: container.height
    }];
    const itemsToPack = [];
    items.forEach((cargo) => {
      for (let i = 0; i < cargo.quantity; i++) {
        itemsToPack.push({ item: cargo, id: v4_default() });
      }
    });
    itemsToPack.sort((a, b) => {
      const volA = a.item.length * a.item.width * a.item.height;
      const volB = b.item.length * b.item.width * b.item.height;
      return volB - volA;
    });
    for (const { item, id } of itemsToPack) {
      let bestSpaceIndex = -1;
      let placement = null;
      for (let i = 0; i < spaces.length; i++) {
        const space = spaces[i];
        const orientations = [];
        orientations.push({ dims: [item.length, item.width, item.height], rot: [0, 0, 0] });
        if (item.allowRotate !== false) {
          orientations.push({ dims: [item.width, item.length, item.height], rot: [0, 0, Math.PI / 2] });
        }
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
          bestSpaceIndex = i;
          placement = {
            id,
            cargoId: item.id,
            position: [space.x, space.y, space.z],
            rotation: bestOrientation.rot,
            // Update dimensions to match the placed orientation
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
        const newSpaceRight = {
          x: usedSpace.x + itemL,
          y: usedSpace.y,
          z: usedSpace.z,
          length: usedSpace.length - itemL,
          width: usedSpace.width,
          height: usedSpace.height
        };
        const newSpaceTop = {
          x: usedSpace.x,
          y: usedSpace.y + itemH,
          z: usedSpace.z,
          length: itemL,
          height: usedSpace.height - itemH,
          width: usedSpace.width
        };
        const newSpaceFront = {
          x: usedSpace.x,
          y: usedSpace.y,
          z: usedSpace.z + itemW,
          length: itemL,
          height: itemH,
          width: usedSpace.width - itemW
        };
        spaces.splice(bestSpaceIndex, 1);
        if (newSpaceRight.length > 0 && newSpaceRight.height > 0 && newSpaceRight.width > 0)
          spaces.push(newSpaceRight);
        if (newSpaceTop.length > 0 && newSpaceTop.height > 0 && newSpaceTop.width > 0)
          spaces.push(newSpaceTop);
        if (newSpaceFront.length > 0 && newSpaceFront.height > 0 && newSpaceFront.width > 0)
          spaces.push(newSpaceFront);
        spaces.sort((a, b) => {
          if (a.y !== b.y)
            return a.y - b.y;
          if (a.z !== b.z)
            return a.z - b.z;
          return a.x - b.x;
        });
      } else {
      }
    }
    const totalVolume = bin.length * bin.width * bin.height;
    let usedVolume = 0;
    placedItems.forEach((p) => usedVolume += p.dimensions.length * p.dimensions.width * p.dimensions.height);
    return {
      containerId: container.id,
      placedItems,
      unplacedItems: [],
      // TODO: calculate unplaced items properly
      utilization: {
        volume: usedVolume / totalVolume * 100,
        weight: 0
        // TODO: check weight
      },
      packedVolume: usedVolume
    };
  }
};

// test_algorithm.ts
function runTests() {
  const packer = new Packer();
  const container = {
    id: "c1",
    name: "20GP",
    length: 589,
    width: 235,
    height: 239,
    maxWeight: 0
  };
  console.log("--- Test 1: allowRotate = false ---");
  const itemNoRotate = {
    id: "i1",
    name: "Fixed Box",
    length: 50,
    width: 250,
    height: 50,
    quantity: 1,
    color: "#ff0000",
    allowRotate: false,
    allowFlip: false
  };
  let result = packer.pack(container, [itemNoRotate]);
  console.log(`Placed: ${result.placedItems.length} (Expected: 0)`);
  console.log("\n--- Test 2: allowRotate = true ---");
  const itemRotate = {
    ...itemNoRotate,
    id: "i2",
    name: "Rotatable Box",
    allowRotate: true
  };
  result = packer.pack(container, [itemRotate]);
  console.log(`Placed: ${result.placedItems.length} (Expected: 1)`);
  if (result.placedItems.length > 0) {
    console.log(`Orientation used: L=${result.placedItems[0].dimensions.length}, W=${result.placedItems[0].dimensions.width}, H=${result.placedItems[0].dimensions.height}`);
  }
  console.log("\n--- Test 3: allowFlip = true ---");
  const itemFlip = {
    ...itemNoRotate,
    id: "i3",
    name: "Flippable Box",
    length: 250,
    width: 50,
    height: 250,
    allowRotate: false,
    allowFlip: true
    // Can flip H(250) with L(250) or W(50). If it flips H with W, dims become L=250, W=250, H=50 -> still won't fit W=235.
    // Wait, if it flips H with L: -> dims: [250, 50, 250]
    // If it rotates and flips...
  };
  const itemTall = {
    id: "i4",
    name: "Tall Box",
    length: 50,
    width: 50,
    height: 250,
    quantity: 1,
    color: "#00ff00",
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
