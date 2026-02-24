import React, { useState, useEffect } from 'react';
import { Card } from '../Common/Card';
import { Modal } from '../Common/Modal';
import { SavedContainer } from '../../utils/types';
import { storage } from '../../utils/storage';
import { Truck, ChevronRight, PenSquare } from 'lucide-react';

interface Step1Props {
    onNext: (container: SavedContainer) => void;
}

export const Step1: React.FC<Step1Props> = ({ onNext }) => {
    const [containers, setContainers] = useState<SavedContainer[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // New Container Form State
    const [newContainer, setNewContainer] = useState({
        name: '', length: '', width: '', height: '', maxWeight: ''
    });

    useEffect(() => {
        const stored = storage.getContainers();
        setContainers(stored);
        if (stored.length > 0 && !selectedId) {
            // No auto-select to match reference default empty state behavior
        }
    }, []);

    const selectedContainer = containers.find(c => c.id === selectedId);

    const handleAddContainer = () => {
        const nc: SavedContainer = {
            id: Date.now().toString(),
            name: newContainer.name || 'Custom Container',
            length: Number(newContainer.length) || 100,
            width: Number(newContainer.width) || 100,
            height: Number(newContainer.height) || 100,
            maxWeight: Number(newContainer.maxWeight) || 0,
            isCustom: true
        };
        const updated = storage.saveContainer(nc);
        setContainers(updated);
        setIsModalOpen(false);
        setNewContainer({ name: '', length: '', width: '', height: '', maxWeight: '' });
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (confirm('Delete this container?')) {
            const updated = storage.deleteContainer(id);
            setContainers(updated);
            if (selectedId === id) setSelectedId(null);
        }
    };

    const handleNext = () => {
        if (selectedContainer) onNext(selectedContainer);
    };

    return (
        <div className="flex flex-col h-full items-center max-w-4xl mx-auto w-full">

            {/* Top Selected Indicator */}
            {selectedContainer && (
                <div className="w-full bg-white rounded-md border border-gray-100 p-4 mb-6 shadow-sm">
                    <div className="flex items-center gap-2 text-[13px] text-gray-800 font-medium mb-3">
                        <Truck size={14} className="text-gray-600" />
                        已选箱型
                    </div>
                    <div className="flex items-center gap-4 text-[12px]">
                        <span className="text-gray-500 ml-6">{selectedContainer.name}</span>
                        {selectedContainer?.maxWeight ? (
                            <span className="text-gray-400">限重 {selectedContainer.maxWeight}kgs</span>
                        ) : null}
                        <button className="text-[#4285f4] flex items-center gap-1 hover:underline">
                            <PenSquare size={12} /> 尺寸
                        </button>
                    </div>
                </div>
            )}

            {/* Main Selection Area */}
            <div className="w-full flex flex-col items-center flex-1">
                <div className="w-full relative mt-4">
                    <div className="grid grid-cols-3 gap-x-6 gap-y-4 px-12">
                        {containers.map(c => (
                            <Card
                                key={c.id}
                                title={c.name}
                                selected={selectedId === c.id}
                                onClick={() => setSelectedId(c.id)}
                                onDelete={c.isCustom ? (e) => handleDelete(e, c.id) : undefined}
                            />
                        ))}
                    </div>
                    {/* Pagination Arrow Placeholder */}
                    <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors shadow-sm border border-gray-100">
                        <ChevronRight size={16} />
                    </div>
                </div>

                <div className="mt-12 text-[12px] text-gray-400 tracking-wider">
                    第 1 页 / 共 1 页
                </div>

                <div className="flex gap-4 mt-8">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-8 py-2 bg-[#31363f] text-white text-[13px] rounded hover:bg-gray-800 transition-colors"
                    >
                        新增自定义箱型
                    </button>
                    <button className="px-8 py-2 bg-[#31363f] text-white text-[13px] rounded hover:bg-gray-800 transition-colors">
                        批量新增
                    </button>
                </div>
            </div>

            {/* Bottom Global Actions */}
            <div className="w-full flex gap-4 mt-auto pt-8 border-t border-gray-100 justify-center">
                <button
                    disabled={!selectedId}
                    onClick={handleNext}
                    className="w-32 py-2 bg-blue-500 text-white text-[14px] font-medium rounded hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/30"
                >
                    NEXT
                </button>
                <button className="w-32 py-2 bg-white border border-gray-200 text-gray-700 text-[14px] font-medium rounded hover:bg-gray-50 transition-colors">
                    返回
                </button>
            </div>

            {/* Modal for Custom Container */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="请填写货箱信息"
            >
                <div className="space-y-6 pt-4 pb-2 px-4 text-center">
                    <div className="flex items-center gap-4 text-sm">
                        <label className="w-16 text-right text-gray-500">名称</label>
                        <input
                            className="flex-1 p-2 border border-gray-200 rounded text-center outline-none focus:border-[#4285f4]"
                            placeholder="自定义名称"
                            value={newContainer.name}
                            onChange={e => setNewContainer({ ...newContainer, name: e.target.value })}
                        />
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <label className="w-16 text-right text-gray-500">尺寸(cm)</label>
                        <div className="flex-1 grid grid-cols-3 gap-2">
                            <input type="number" className="p-2 border border-gray-200 text-center rounded outline-none focus:border-[#4285f4]" placeholder="长"
                                value={newContainer.length} onChange={e => setNewContainer({ ...newContainer, length: e.target.value })} />
                            <input type="number" className="p-2 border border-gray-200 text-center rounded outline-none focus:border-[#4285f4]" placeholder="宽"
                                value={newContainer.width} onChange={e => setNewContainer({ ...newContainer, width: e.target.value })} />
                            <input type="number" className="p-2 border border-gray-200 text-center rounded outline-none focus:border-[#4285f4]" placeholder="高"
                                value={newContainer.height} onChange={e => setNewContainer({ ...newContainer, height: e.target.value })} />
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <label className="w-16 text-right text-gray-500">限重(kg)</label>
                        <input type="number" className="flex-1 p-2 border border-gray-200 text-center rounded outline-none focus:border-[#4285f4]" placeholder="可选"
                            value={newContainer.maxWeight} onChange={e => setNewContainer({ ...newContainer, maxWeight: e.target.value })} />
                    </div>

                    <div className="flex gap-4 pt-4 justify-center">
                        <button onClick={handleAddContainer} className="w-32 py-2 bg-[#4285f4] text-white text-[13px] rounded">保存</button>
                        <button onClick={() => setIsModalOpen(false)} className="w-32 py-2 border border-[#4285f4] text-[#4285f4] text-[13px] rounded bg-white">返回</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
