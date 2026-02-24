import React from 'react';

// Company Logo
const Logo = () => (
    <div className="flex items-center gap-2">
        {/* We use an img tag to load the logo image. User should place logo.png in public folder */}
        <img src="/logo.png" alt="Logo" className="h-12 object-contain" />
    </div>
);

interface WizardLayoutProps {
    currentStep: number;
    children: React.ReactNode;
}

const STEPS = [
    { id: 1, label: '箱型操作' },
    { id: 2, label: '物品操作' },
    { id: 3, label: '计算结果' },
];

export const WizardLayout: React.FC<WizardLayoutProps> = ({ currentStep, children }) => {
    return (
        <div className="min-h-screen bg-[#f4f6f8] font-sans text-gray-800 flex flex-col">
            {/* Header */}
            <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm z-10 sticky top-0">
                <Logo />
                <div className="flex items-center gap-6">
                    <nav className="flex items-center gap-6 text-[13px] text-gray-600 font-medium">
                        <a href="#" className="hover:text-blue-600 transition-colors">个人</a>
                        <a href="#" className="hover:text-blue-600 transition-colors">订购</a>
                        <a href="#" className="hover:text-blue-600 transition-colors">开始使用</a>
                        <a href="#" className="hover:text-blue-600 transition-colors">API接口</a>
                        <a href="#" className="hover:text-blue-600 transition-colors">使用说明</a>
                        <a href="#" className="hover:text-blue-600 transition-colors">联系我们</a>
                    </nav>
                    <div className="h-4 w-[1px] bg-gray-300"></div>
                    <div className="flex items-center gap-3">
                        <span className="text-[13px] text-gray-500">欢迎您, gang8046...</span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => window.location.reload()}
                                className="px-3 py-1 bg-white border border-gray-200 text-gray-600 text-[12px] rounded hover:bg-gray-50 transition-colors"
                            >
                                重置
                            </button>
                            <button
                                onClick={() => alert('读取记录功能暂未开放')}
                                className="px-3 py-1 bg-white border border-gray-200 text-gray-600 text-[12px] rounded hover:bg-gray-50 transition-colors"
                            >
                                读取记录
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 flex justify-center py-8 px-4 sm:px-8">
                <div className="w-full max-w-[1200px] bg-white rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-gray-100 flex overflow-hidden min-h-[700px]">

                    {/* Left Stepper */}
                    <div className="w-56 bg-[#fafbfc] border-r border-gray-100 pt-10 pl-10 relative">
                        <div className="absolute left-[59px] top-12 bottom-12 w-[1px] bg-gray-200 z-0"></div>

                        <div className="space-y-12 relative z-10 flex flex-col">
                            {STEPS.map((step) => {
                                const isActive = currentStep === step.id;
                                const isPast = currentStep > step.id;
                                return (
                                    <div key={step.id} className="flex items-center gap-4">
                                        <div className={`
                                            w-[20px] h-[20px] rounded-full border-[2px] bg-white flex items-center justify-center transition-colors
                                            ${isActive ? 'border-blue-500 shadow-[0_0_0_3px_rgba(59,130,246,0.1)]' : isPast ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}
                                        `}>
                                            {isPast && (
                                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                            {isActive && (
                                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                            )}
                                        </div>
                                        <span className={`text-[14px] ${isActive ? 'text-gray-900 font-medium' : isPast ? 'text-gray-700' : 'text-gray-400 font-light'}`}>
                                            {step.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Content Area */}
                    <div className="flex-1 p-8 relative flex flex-col bg-white">
                        {children}
                    </div>

                </div>
            </main>

            {/* Footer */}
            <footer className="bg-transparent text-gray-400 text-[12px] py-6 text-center font-light leading-relaxed">
                © 2026 佛山市永汇立贸易有限公司 版权所有
            </footer>
        </div>
    );
};
