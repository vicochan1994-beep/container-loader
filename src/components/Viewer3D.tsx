import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera, GizmoHelper, GizmoViewport } from '@react-three/drei';
import { ContainerSpec, PlacedItem } from '../utils/types';
import * as THREE from 'three';
import { Eye, EyeOff, Box as BoxIcon } from 'lucide-react';

interface Viewer3DProps {
    container: ContainerSpec;
    placedItems: PlacedItem[];
}

const PASTEL_COLORS = [
    '#fbcfe8', // pink
    '#bfdbfe', // blue
    '#bbf7d0', // green
    '#fef08a', // yellow
    '#e9d5ff', // purple
    '#fed7aa', // orange
    '#a7f3d0', // emerald
    '#fecaca', // red
];

const Box = ({ item, isWireframe }: { item: PlacedItem, isWireframe: boolean }) => {
    const width = item.dimensions?.length || 1;
    const height = item.dimensions?.height || 1;
    const depth = item.dimensions?.width || 1;

    const position: [number, number, number] = [
        (item.position?.[0] || 0) + width / 2,
        (item.position?.[1] || 0) + height / 2,
        (item.position?.[2] || 0) + depth / 2
    ];

    const color = useMemo(() => {
        let hash = 0;
        const rootId = item.cargoId || 'unknown';
        for (let i = 0; i < rootId.length; i++) {
            hash = rootId.charCodeAt(i) + ((hash << 5) - hash);
        }
        return PASTEL_COLORS[Math.abs(hash) % PASTEL_COLORS.length];
    }, [item.cargoId]);

    return (
        <mesh position={position}>
            <boxGeometry args={[width, height, depth]} />
            <meshStandardMaterial color={color} transparent opacity={isWireframe ? 0.3 : 0.85} />
            <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(width, height, depth)]} />
                <lineBasicMaterial color="#1e293b" linewidth={1} opacity={0.5} transparent />
            </lineSegments>
        </mesh>
    );
};

const ContainerFrame = ({ width, height, length, visible }: { width: number, height: number, length: number, visible: boolean }) => {
    if (!visible) return null;

    return (
        <group>
            <mesh position={[length / 2, height / 2, width / 2]}>
                <boxGeometry args={[length, height, width]} />
                <meshBasicMaterial color="#94a3b8" wireframe />
            </mesh>
            <mesh position={[length / 2, -0.1, width / 2]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[length, width]} />
                <meshStandardMaterial color="#f1f5f9" side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
};

export const Viewer3D: React.FC<Viewer3DProps> = ({ container, placedItems }) => {
    const maxDim = Math.max(container.length, container.height, container.width);
    const cameraPos: [number, number, number] = [maxDim * 1.5, maxDim * 1.5, maxDim * 1.5];

    const [showWireframe, setShowWireframe] = useState(false);
    const [showContainer, setShowContainer] = useState(true);

    return (
        <div className="relative w-full h-full bg-[#f8fafc] rounded-xl overflow-hidden shadow-inner border border-gray-200">

            {/* 3D Context Toolbar */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 bg-white/90 backdrop-blur p-2 rounded-lg shadow-sm border border-gray-200">
                <button
                    onClick={() => setShowContainer(!showContainer)}
                    className={`p-2 rounded hover:bg-gray-100 transition-colors ${!showContainer ? 'text-gray-400' : 'text-gray-700'}`}
                    title="Toggle Container"
                >
                    {showContainer ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
                <button
                    onClick={() => setShowWireframe(!showWireframe)}
                    className={`p-2 rounded hover:bg-gray-100 transition-colors ${showWireframe ? 'text-blue-600 bg-blue-50' : 'text-gray-700'}`}
                    title="Toggle Wireframe Mode"
                >
                    <BoxIcon size={20} />
                </button>
            </div>

            <Canvas>
                <PerspectiveCamera makeDefault position={cameraPos} fov={50} />
                <ambientLight intensity={0.6} />
                <directionalLight position={[500, 1000, 500]} intensity={0.8} castShadow />
                <pointLight position={[-500, 500, -500]} intensity={0.4} />

                <OrbitControls makeDefault minDistance={100} maxDistance={maxDim * 4} />
                <Grid
                    infiniteGrid
                    fadeDistance={maxDim * 2.5}
                    sectionColor="#cbd5e1"
                    cellColor="#e2e8f0"
                    position={[0, -5, 0]}
                />

                <group>
                    <ContainerFrame length={container.length} height={container.height} width={container.width} visible={showContainer} />
                    {placedItems.map((item) => (
                        <Box key={item.id} item={item} isWireframe={showWireframe} />
                    ))}
                </group>

                <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
                    <GizmoViewport axisColors={['#ef4444', '#22c55e', '#3b82f6']} labelColor="black" />
                </GizmoHelper>
            </Canvas>
        </div>
    );
};
