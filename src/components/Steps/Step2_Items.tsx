import React, { useState, useEffect } from 'react';
import { Card } from '../Common/Card';
import { Modal } from '../Common/Modal';
import { SavedProduct, CargoItem, ContainerSpec } from '../../utils/types';
import { storage } from '../../utils/storage';
import { Truck, ChevronRight, PenSquare, Package } from 'lucide-react';

interface Step2Props {
    selectedContainer: ContainerSpec | null;
    onBack: () => void;
    onCalculate: (items: CargoItem[]) => void;
}

export const Step2: React.FC<Step2Props> = ({ selectedContainer, onBack, onCalculate }) => {
    const [products, setProducts] = useState<SavedProduct[]>([]);
    const [manifest, setManifest] = useState<CargoItem[]>([]);

    // Modal States
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isQtyModalOpen, setIsQtyModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<SavedProduct | null>(null);

    // Forms
    const [newProduct, setNewProduct] = useState<{
        name: string; length: string; width: string; height: string; weight: string; color: string;
        allowRotate?: boolean; allowFlip?: boolean;
    }>({
        name: '', length: '', width: '', height: '', weight: '', color: '',
        allowRotate: true, allowFlip: false
    });
    const [qtyInput, setQtyInput] = useState('');

    useEffect(() => {
        setProducts(storage.getProducts());
    }, []);

    // --- Product Library Logic ---
    const handleSaveProduct = () => {
        // Predefined pastel colors for 3D boxes
        const colors = ['#8bc34a', '#00bcd4', '#ff9800', '#9c27b0', '#e91e63', '#3f51b5'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        const np: SavedProduct = {
            id: Date.now().toString(),
            name: newProduct.name || 'New Product',
            length: Number(newProduct.length) || 10,
            width: Number(newProduct.width) || 10,
            height: Number(newProduct.height) || 10,
            weight: newProduct.weight ? Number(newProduct.weight) : undefined,
            color: newProduct.color || randomColor,
            allowRotate: newProduct.allowRotate,
            allowFlip: newProduct.allowFlip
        };
        const updated = storage.saveProduct(np);
        setProducts(updated);
        setIsProductModalOpen(false);
        setNewProduct({ name: '', length: '', width: '', height: '', weight: '', color: '', allowRotate: true, allowFlip: false });
    };

    const handleDeleteProduct = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (confirm('Delete this product from library?')) {
            setProducts(storage.deleteProduct(id));
        }
    };

    // --- Manifest Logic ---
    const initiateAdd = (product: SavedProduct) => {
        setSelectedProduct(product);
        setQtyInput('1');
        setIsQtyModalOpen(true);
    };

    const confirmAddToManifest = () => {
        if (selectedProduct && qtyInput) {
            const qty = parseInt(qtyInput, 10);
            if (!isNaN(qty) && qty > 0) {
                // Check if already in manifest to combine, or just add new
                const existingIdx = manifest.findIndex(i => i.id === selectedProduct.id);
                if (existingIdx > -1) {
                    const newManifest = [...manifest];
                    newManifest[existingIdx].quantity += qty;
                    setManifest(newManifest);
                } else {
                    const newItem: CargoItem = {
                        ...selectedProduct,
                        id: selectedProduct.id, // Use original ID to allow quantity increment
                        quantity: qty
                    };
                    setManifest([...manifest, newItem]);
                }
            }
            setIsQtyModalOpen(false);
            setSelectedProduct(null);
            setQtyInput('');
        }
    };

    return (
        <div className="flex flex-col h-full items-center max-w-4xl mx-auto w-full">

            {/* Top Selected Indicator */}
            <div className="w-full bg-white rounded-md border border-gray-100 mb-6 shadow-sm overflow-hidden">
                {selectedContainer && (
                    <div className="px-4 py-3 border-b border-gray-50 flex items-center">
                        <div className="w-24 text-[13px] text-gray-800 font-medium flex items-center gap-2">
                            <Truck size={14} className="text-gray-600" /> 已选箱型
                        </div>
                        <div className="flex items-center gap-4 text-[12px]">
                            <span className="text-gray-500">{selectedContainer.name}</span>
                            {selectedContainer?.maxWeight ? (
                                <span className="text-gray-400">限重 {selectedContainer.maxWeight}kgs</span>
                            ) : null}
                            <button className="text-[#4285f4] flex items-center gap-1 hover:underline ml-2">
                                <PenSquare size={12} /> 尺寸
                            </button>
                        </div>
                    </div>
                )}

                {manifest.length > 0 && (
                    <div className="px-4 py-3 flex items-start">
                        <div className="w-24 text-[13px] text-gray-800 font-medium flex items-center gap-2 pt-1">
                            <Package size={14} className="text-gray-600" /> 已选产品
                        </div>
                        <div className="flex-1 flex flex-col gap-2">
                            {manifest.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-4 text-[12px]">
                                    <span className="text-gray-500">{item.name}</span>
                                    <span className="text-gray-400">{item.quantity}件</span>
                                    <button className="text-[#4285f4] flex items-center gap-1 hover:underline ml-2">
                                        <PenSquare size={12} /> 详情
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Main Selection Area */}
            <div className="w-full flex flex-col items-center flex-1">

                <div className="w-full relative min-h-[160px] mt-4">
                    <div className="grid grid-cols-4 gap-x-4 gap-y-4 px-8">
                        {products.map(p => (
                            <Card
                                key={p.id}
                                title={p.name}
                                selected={false}
                                onClick={() => initiateAdd(p)}
                                onDelete={(e) => handleDeleteProduct(e, p.id)}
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
                        onClick={() => setIsProductModalOpen(true)}
                        className="px-8 py-2 bg-[#31363f] text-white text-[13px] rounded hover:bg-gray-800 transition-colors"
                    >
                        新增自定义物品
                    </button>
                    <button className="px-8 py-2 bg-[#31363f] text-white text-[13px] rounded hover:bg-gray-800 transition-colors">
                        批量新增
                    </button>
                </div>
            </div>

            {/* Bottom Global Actions */}
            <div className="w-full flex gap-4 mt-auto pt-8 border-t border-gray-100 justify-center">
                <button
                    disabled={manifest.length === 0}
                    onClick={() => onCalculate(manifest)}
                    className="w-32 py-2 bg-blue-500 text-white text-[14px] font-medium rounded hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/30"
                >
                    开始计算装载
                </button>
                <button
                    onClick={onBack}
                    className="w-32 py-2 bg-white border border-gray-200 text-gray-700 text-[14px] font-medium rounded hover:bg-gray-50 transition-colors"
                >
                    返回
                </button>
            </div>

            {/* Quantity Modal (Minimalist) */}
            <Modal
                isOpen={isQtyModalOpen}
                onClose={() => setIsQtyModalOpen(false)}
                title={`请输入 ${selectedProduct?.name} 的数量`}
            >
                <div className="pt-4 pb-2 px-8 flex flex-col items-center">
                    <div className="w-full max-w-xs mb-8 relative">
                        <label className="text-[12px] text-gray-700 absolute -top-5 left-1">数量</label>
                        <input
                            type="number"
                            autoFocus
                            className="w-full p-2 text-[14px] border border-blue-400 rounded outline-none focus:ring-1 focus:ring-blue-500"
                            value={qtyInput}
                            onChange={e => setQtyInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && confirmAddToManifest()}
                        />
                    </div>

                    <div className="flex gap-4 w-full justify-center">
                        <button onClick={confirmAddToManifest} className="w-24 py-1.5 bg-blue-500 text-white text-[13px] rounded hover:bg-blue-600 shadow-sm shadow-blue-500/20">确认</button>
                        <button onClick={() => setIsQtyModalOpen(false)} className="w-24 py-1.5 border border-gray-200 text-gray-600 text-[13px] rounded bg-white hover:bg-gray-50">返回</button>
                    </div>
                </div>
            </Modal>

            {/* Create Product Modal (Kept clean like container) */}
            <Modal
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
                title="请填写物品信息"
            >
                <div className="space-y-6 pt-4 pb-2 px-4 text-center">
                    <div className="flex items-center gap-4 text-sm">
                        <label className="w-16 text-right text-gray-500">名称</label>
                        <input className="flex-1 p-2 border border-gray-200 rounded text-center outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="例如：配件 A"
                            value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <label className="w-16 text-right text-gray-500">外部尺寸</label>
                        <div className="flex-1 grid grid-cols-3 gap-2">
                            <input type="number" className="p-2 border border-gray-200 text-center rounded outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="长" value={newProduct.length} onChange={e => setNewProduct({ ...newProduct, length: e.target.value })} />
                            <input type="number" className="p-2 border border-gray-200 text-center rounded outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="宽" value={newProduct.width} onChange={e => setNewProduct({ ...newProduct, width: e.target.value })} />
                            <input type="number" className="p-2 border border-gray-200 text-center rounded outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="高" value={newProduct.height} onChange={e => setNewProduct({ ...newProduct, height: e.target.value })} />
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <label className="w-16 text-right text-gray-500">重量(kg)</label>
                        <input type="number" className="flex-1 p-2 border border-gray-200 text-center rounded outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" placeholder="可选"
                            value={newProduct.weight} onChange={e => setNewProduct({ ...newProduct, weight: e.target.value })} />
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <label className="w-16 text-right text-gray-500">摆放设置</label>
                        <div className="flex-1 flex gap-4 text-[12px]">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="w-3 h-3 text-blue-600 rounded focus:ring-blue-500" checked={newProduct.allowRotate !== false} onChange={e => setNewProduct({ ...newProduct, allowRotate: e.target.checked })} />
                                <span className="text-gray-700">允许旋转</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="w-3 h-3 text-blue-600 rounded focus:ring-blue-500" checked={!!newProduct.allowFlip} onChange={e => setNewProduct({ ...newProduct, allowFlip: e.target.checked })} />
                                <span className="text-gray-700">允许倒置</span>
                            </label>
                        </div>
                    </div>
                    <div className="flex gap-4 pt-4 justify-center">
                        <button onClick={handleSaveProduct} className="w-32 py-2 bg-blue-500 text-white text-[13px] rounded hover:bg-blue-600 shadow-sm shadow-blue-500/20">保存</button>
                        <button onClick={() => setIsProductModalOpen(false)} className="w-32 py-2 border border-gray-200 text-gray-600 text-[13px] rounded bg-white hover:bg-gray-50">返回</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
