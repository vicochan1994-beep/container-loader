import React from 'react';
import { Viewer3D } from '../Viewer3D';
import { ContainerSpec, PackingResult } from '../../utils/types';
import { Share2, Download, PackageOpen, ChevronLeft, ChevronRight } from 'lucide-react';

interface Step3Props {
    onBack: () => void;
    onRestart: () => void;
    container: ContainerSpec | null;
    results?: PackingResult[];
    activeIndex?: number;
    onPageChange?: (index: number) => void;
}

export const Step3: React.FC<Step3Props> = ({ onBack, onRestart, container, results = [], activeIndex = 0, onPageChange }) => {
    if (!container || results.length === 0) return <div>No Result Data</div>;

    const result = results[activeIndex];
    if (!result) return <div>Invalid Result Index</div>;

    const totalContainers = results.length;

    const volumeNum = (result.utilization?.volume || 0).toFixed(2);
    const weightNum = (result.utilization?.weight || 0).toFixed(2);
    const packedVolume = (result.packedVolume || 0) / 1000000;
    const isOverweight = container.maxWeight && (result.totalWeight || 0) > container.maxWeight;

    return (
        <div className="flex flex-col h-full relative w-full overflow-hidden">

            {/* The entire area is now the viewer */}
            <div className="absolute inset-0 z-0">
                <Viewer3D container={container} placedItems={result.placedItems} />
            </div>

            {/* Left Top Stats Panel */}
            <div className="absolute top-6 left-6 z-10 w-[260px] bg-white/95 backdrop-blur rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-gray-100 p-5">
                <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-gray-800 text-[15px]">当前为最优装载率</h3>
                </div>
                <div className="text-gray-400 text-[12px] mb-6">{container.name}</div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <div className="flex items-end gap-1 mb-1">
                            <div className="text-3xl font-extrabold text-[#38b282] tracking-tighter leading-none">{volumeNum}</div>
                            <div className="text-[#38b282] font-bold text-sm leading-none mb-0.5">%</div>
                        </div>
                        <div className="text-gray-500 text-[11px]">体积利用率</div>
                    </div>
                    <div>
                        <div className="flex items-end gap-1 mb-1">
                            <div className={`text-3xl font-extrabold tracking-tighter leading-none ${isOverweight ? 'text-red-500' : 'text-[#38b282]'}`}>{weightNum}</div>
                            <div className={`font-bold text-sm leading-none mb-0.5 ${isOverweight ? 'text-red-500' : 'text-[#38b282]'}`}>%</div>
                        </div>
                        <div className="text-gray-500 text-[11px]">重量利用率</div>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-[12px]">
                    <span className="text-gray-500">耗时: 16 ms</span>
                    <button onClick={onRestart} className="text-blue-500 hover:text-blue-600 hover:underline">重新计算</button>
                </div>
            </div>

            {/* Left Bottom Stats Panel */}
            <div className="absolute top-[260px] left-6 z-10 w-[260px] bg-white/95 backdrop-blur rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-gray-100 p-5">
                <h3 className="font-bold text-gray-800 text-[14px] mb-4 pb-2 border-b border-gray-100">详细参数</h3>

                <div className="space-y-3 text-[12px]">
                    {result.totalContainers && result.totalContainers > 1 ? (
                        <div className="flex justify-between items-center bg-blue-50/50 p-2 -mx-2 rounded border border-blue-100 mb-2">
                            <span className="text-blue-700 font-medium whitespace-nowrap mr-2">预估所需同样货柜数</span>
                            <span className="text-blue-700 font-bold text-[14px]">{result.totalContainers} 个</span>
                        </div>
                    ) : null}
                    <div className="flex justify-between">
                        <span className="text-gray-500">当前单柜装入件数</span>
                        <span className="text-gray-800 font-medium">{result.placedItems.length} 件</span>
                    </div>
                    {result.unplacedItems && result.unplacedItems.length > 0 ? (
                        <div className="flex justify-between">
                            <span className="text-gray-500">剩余未装件数</span>
                            <span className="text-red-500 font-bold">
                                {result.unplacedItems.reduce((acc, cur) => acc + cur.quantity, 0)} 件
                            </span>
                        </div>
                    ) : null}
                    <div className="flex justify-between">
                        <span className="text-gray-500">当前单柜货体积</span>
                        <span className="text-gray-800 font-medium">{packedVolume.toFixed(2)} m³</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">当前总重量</span>
                        <span className={`font-medium ${isOverweight ? 'text-red-500 font-bold' : 'text-gray-800'}`}>{(result.totalWeight || 0).toLocaleString()} kg</span>
                    </div>
                    {container.maxWeight ? (
                        <div className="flex justify-between">
                            <span className="text-gray-500">货柜限重</span>
                            <span className="text-gray-800 font-medium">{container.maxWeight.toLocaleString()} kg</span>
                        </div>
                    ) : null}
                    <div className="flex justify-between">
                        <span className="text-gray-500">货柜尺寸</span>
                        <span className="text-gray-800 font-medium">{container.length}*{container.width}*{container.height} cm</span>
                    </div>
                </div>
            </div>

            {/* Right Tools / Export Panel */}
            <div className="absolute top-6 right-6 z-10 flex flex-col gap-3">
                <button className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors border border-gray-100">
                    <PackageOpen size={18} />
                </button>
                <button className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors border border-gray-100">
                    <Share2 size={18} />
                </button>
                <div className="w-10 h-[1px] bg-gray-200 my-1 mx-auto"></div>
                <button className="px-4 py-2 bg-[#1e293b] text-white text-[12px] font-medium rounded-lg shadow-md hover:bg-black transition-colors flex items-center gap-2">
                    <Download size={14} /> 导出
                </button>
            </div>

            {/* Pagination Controls (Bottom Center) */}
            {totalContainers > 1 && onPageChange && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 bg-white/95 backdrop-blur px-6 py-2 rounded-full shadow-lg border border-gray-100">
                    <button
                        onClick={() => onPageChange(Math.max(0, activeIndex - 1))}
                        disabled={activeIndex === 0}
                        className="p-1.5 rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div className="text-[13px] font-medium text-gray-700 min-w-[80px] text-center">
                        第 {activeIndex + 1} / {totalContainers} 柜
                    </div>
                    <button
                        onClick={() => onPageChange(Math.min(totalContainers - 1, activeIndex + 1))}
                        disabled={activeIndex === totalContainers - 1}
                        className="p-1.5 rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}

            {/* Bottom Actions (Floating) */}
            <div className="absolute bottom-6 right-6 z-10">
                <button
                    onClick={onBack}
                    className="px-8 py-2.5 bg-white border border-gray-200 text-gray-700 text-[13px] font-medium rounded shadow-md hover:bg-gray-50 transition-colors"
                >
                    返回调整
                </button>
            </div>

        </div>
    );
};
