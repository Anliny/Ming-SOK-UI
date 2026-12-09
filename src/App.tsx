import { useEffect, useState } from 'react';
import { Code2, Eye } from 'lucide-react';
import { KotlinCodeView } from './components/KotlinCodeView';
import { KotlinPayPreview } from './components/KotlinPayPreview';

type DisplayMode = 'preview' | 'code';

export default function App() {
  const [displayMode, setDisplayMode] = useState<DisplayMode>(() => {
    if (typeof window === 'undefined') return 'preview';
    return window.location.pathname === '/kotlin' ? 'code' : 'preview';
  });
  const [codeFileId, setCodeFileId] = useState<string>('checkout');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== '/pay' && window.location.pathname !== '/kotlin') {
      window.history.replaceState(
        null,
        '',
        `/pay${window.location.search}${window.location.hash}`
      );
    }
  }, []);

  const switchMode = (mode: DisplayMode, fileId = 'checkout') => {
    setCodeFileId(fileId);
    setDisplayMode(mode);
    if (typeof window !== 'undefined') {
      const nextPath = mode === 'code' ? '/kotlin' : '/pay';
      if (window.location.pathname !== nextPath) {
        window.history.pushState(null, '', nextPath);
      }
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setDisplayMode(window.location.pathname === '/kotlin' ? 'code' : 'preview');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const switcherElement = (
    <div
      role="tablist"
      aria-label="视图切换"
      className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white/95 backdrop-blur shadow-sm p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={displayMode === 'preview'}
        onClick={() => switchMode('preview')}
        className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
          displayMode === 'preview'
            ? 'bg-[#C83E32] text-white'
            : 'text-gray-600 hover:text-gray-950 hover:bg-gray-100'
        }`}
      >
        <Eye className="w-3.5 h-3.5" />
        <span>UI 设计图</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={displayMode === 'code'}
        onClick={() => switchMode('code', 'checkout')}
        className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
          displayMode === 'code'
            ? 'bg-gray-950 text-white'
            : 'text-gray-600 hover:text-gray-950 hover:bg-gray-100'
        }`}
      >
        <Code2 className="w-3.5 h-3.5" />
        <span>Kotlin 源码</span>
      </button>
    </div>
  );

  return (
    <div
      className={
        displayMode === 'preview'
          ? 'h-dvh overflow-hidden xl:h-auto xl:min-h-screen xl:overflow-visible bg-[#F6F6F7] text-gray-950'
          : 'min-h-screen bg-[#F6F6F7] text-gray-950'
      }
    >
      {displayMode === 'preview' ? (
        <KotlinPayPreview
          onOpenMenuKotlinCode={() => switchMode('code', 'menu')}
          switcherBar={switcherElement}
        />
      ) : (
        <KotlinCodeView key={codeFileId} initialFileId={codeFileId} />
      )}

      <div
        className={
          displayMode === 'preview'
            ? 'hidden xl:block fixed bottom-5 right-5 z-40'
            : 'fixed bottom-5 right-5 z-40'
        }
      >
        {switcherElement}
      </div>
    </div>
  );
}
