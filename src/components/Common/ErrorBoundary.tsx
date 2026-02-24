import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children?: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null
    };

    public static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (
                <div className="p-8 m-8 bg-red-50 text-red-900 border border-red-200 rounded-lg shadow-sm">
                    <h2 className="text-xl font-bold mb-4">渲染发生崩溃 (Render Error)</h2>
                    <p className="mb-4">这通常是因为计算结果里有缺失的数据导致的。请将以下错误截图发给开发者：</p>
                    <pre className="bg-white p-4 rounded overflow-auto text-[11px] font-mono whitespace-pre-wrap border border-red-100">
                        {this.state.error?.toString()}
                        {'\n'}
                        {this.state.errorInfo?.componentStack}
                    </pre>
                    <button
                        className="mt-6 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                        onClick={() => window.location.reload()}
                    >
                        刷新页面重试
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
