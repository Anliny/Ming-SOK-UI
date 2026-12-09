import { useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import checkoutScreenKt from '../../app/src/main/java/com/mingsok/ui/screens/CheckoutScreen.kt?raw';
import menuScreenKt from '../../app/src/main/java/com/mingsok/ui/screens/MenuScreen.kt?raw';
import themeKt from '../../app/src/main/java/com/mingsok/ui/theme/MingSokTheme.kt?raw';
import modelsKt from '../../app/src/main/java/com/mingsok/model/MingSokModels.kt?raw';
import mainActivityKt from '../../app/src/main/java/com/mingsok/MainActivity.kt?raw';
import {
  countCodeLines,
  findKotlinFileById,
  KotlinFileEntry,
} from '../utils/kotlinViewerLogic';

const KOTLIN_FILES: KotlinFileEntry[] = [
  {
    id: 'checkout',
    fileName: 'CheckoutScreen.kt',
    packagePath: 'app/src/main/java/com/mingsok/ui/screens/CheckoutScreen.kt',
    summary:
      '1080×1920 竖屏结算确认页（/pay · 无顶部广告牌与整单备注，仅保留默认选中的移动支付与微信、支付宝副标题）',
    code: checkoutScreenKt,
  },
  {
    id: 'menu',
    fileName: 'MenuScreen.kt',
    packagePath: 'app/src/main/java/com/mingsok/ui/screens/MenuScreen.kt',
    summary: '1080×1920 竖屏点餐菜单页 Compose 实现（分类筛选、双栏菜品网格与底部去结算栏）',
    code: menuScreenKt,
  },
  {
    id: 'theme',
    fileName: 'MingSokTheme.kt',
    packagePath: 'app/src/main/java/com/mingsok/ui/theme/MingSokTheme.kt',
    summary: '1080×1920 终端尺寸规范（MingSokDimens）、Material 3 色彩系统与表格数字排版',
    code: themeKt,
  },
  {
    id: 'models',
    fileName: 'MingSokModels.kt',
    packagePath: 'app/src/main/java/com/mingsok/model/MingSokModels.kt',
    summary: '数据模型（CartItem / DiningMode / PaymentMethod.MOBILE）、分币精确格式化与示例数据',
    code: modelsKt,
  },
  {
    id: 'main',
    fileName: 'MainActivity.kt',
    packagePath: 'app/src/main/java/com/mingsok/MainActivity.kt',
    summary: 'Ming SOK 应用入口、/pay 与 /menu 路由状态管理及支付完成取餐号弹窗',
    code: mainActivityKt,
  },
];

interface KotlinCodeViewProps {
  initialFileId?: string;
}

export function KotlinCodeView({ initialFileId = 'checkout' }: KotlinCodeViewProps) {
  const [selectedFileId, setSelectedFileId] = useState<string>(initialFileId);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    findKotlinFileById(KOTLIN_FILES, selectedFileId) ?? KOTLIN_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopiedId(activeFile.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === activeFile.id ? null : prev));
      }, 1500);
    } catch {
      // ignore clipboard permission errors
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Ming SOK · Kotlin Jetpack Compose
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            仅保留 Ming SOK Android Material 3（1080×1920）Kotlin 源码文件，可直接复制到 Android Studio 使用。
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="h-10 px-4 rounded-xl bg-gray-950 hover:bg-gray-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          {copiedId === activeFile.id ? (
            <>
              <Check className="w-4 h-4 text-[#07C160]" />
              <span>已复制 {activeFile.fileName}</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>复制当前文件</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* File List Sidebar */}
        <aside className="xl:col-span-4 rounded-2xl bg-white border border-gray-200/90 p-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5">
          {KOTLIN_FILES.map((file) => {
            const isSelected = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setSelectedFileId(file.id)}
                className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors cursor-pointer flex items-start gap-3 ${
                  isSelected
                    ? 'bg-[#FDF2F0] text-[#C83E32]'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Code2 className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{file.fileName}</p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                    {file.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Source Code Viewer */}
        <section className="xl:col-span-8 rounded-2xl bg-[#16181D] text-gray-100 border border-gray-800 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-800 flex items-center justify-between gap-4 bg-[#1C1F26]">
            <span className="text-xs font-mono text-gray-300 truncate">
              {activeFile.packagePath}
            </span>
            <span className="text-xs text-gray-400 shrink-0 tabular-nums">
              {countCodeLines(activeFile.code)} 行
            </span>
          </div>
          <pre className="p-5 text-xs sm:text-[13px] leading-relaxed font-mono overflow-x-auto max-h-[72vh] overflow-y-auto">
            <code>{activeFile.code}</code>
          </pre>
        </section>
      </div>
    </main>
  );
}
