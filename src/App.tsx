import React, { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { cleanContext } from './utils/privacyCleaner';

interface ClipboardHistoryItem {
  id: string;
  content: string;
  timestamp: string;
}

const App: React.FC = () => {
  const [clipboardContent, setClipboardContent] = useState<string>('');
  const [history, setHistory] = useState<ClipboardHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleCaptureFromClipboard = async () => {
    setIsLoading(true);
    try {
      const content = await invoke<string>('get_clipboard_content');
      setClipboardContent(content);

      // 添加到历史记录
      const newItem: ClipboardHistoryItem = {
        id: Date.now().toString(),
        content: content.substring(0, 100) + (content.length > 100 ? '...' : ''), // 内容预览
        timestamp: new Date().toLocaleString()
      };

      setHistory(prev => [newItem, ...prev.slice(0, 9)]); // 只保留最近10项
    } catch (error) {
      console.error('捕获剪贴板内容时出错:', error);
      alert(`错误: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessAndCopy = async () => {
    if (!clipboardContent.trim()) {
      alert('没有内容可处理');
      return;
    }

    try {
      // 使用我们的隐私清理器清理内容
      const cleanedContent = cleanContext(clipboardContent);

      // 将清理后的内容复制到剪贴板
      await navigator.clipboard.writeText(cleanedContent);
      alert('已将清理后的内容复制到剪贴板！');
    } catch (error) {
      console.error('复制处理后内容时出错:', error);
      alert(`错误: ${error}`);
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* 侧边栏 */}
      <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold">SnapContext</h1>
          <p className="text-sm text-gray-400">AI 上下文清理器</p>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <h2 className="text-sm font-semibold text-gray-400 mb-2 px-2">最近历史</h2>

          {history.length === 0 ? (
            <p className="text-xs text-gray-500 px-2 py-4">暂无历史记录</p>
          ) : (
            <ul className="space-y-1">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="p-2 rounded hover:bg-gray-700 cursor-pointer text-sm truncate"
                  onClick={() => setClipboardContent(item.content.replace('...', ''))}
                >
                  <div className="font-medium truncate">{item.content}</div>
                  <div className="text-xs text-gray-400">{item.timestamp}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col">
        {/* 头部 */}
        <header className="p-4 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-lg font-semibold">上下文捕获</h2>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 rounded-md transition-colors">
              设置
            </button>
          </div>
        </header>

        {/* 主区域 */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 gap-6">
              {/* 捕获按钮 */}
              <div className="flex justify-center">
                <button
                  onClick={handleCaptureFromClipboard}
                  disabled={isLoading}
                  className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
                    isLoading
                      ? 'bg-blue-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-500 active:scale-[0.98]'
                  }`}
                >
                  {isLoading ? '捕获中...' : '📝 从剪贴板捕获'}
                </button>
              </div>

              {/* 文本编辑区域 */}
              <div className="mt-6">
                <label htmlFor="content-editor" className="block text-sm font-medium text-gray-300 mb-2">
                  上下文内容
                </label>
                <textarea
                  id="content-editor"
                  value={clipboardContent}
                  onChange={(e) => setClipboardContent(e.target.value)}
                  rows={15}
                  className="w-full h-96 p-4 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
                  placeholder="捕获的内容将显示在这里。您可以在处理前进行编辑..."
                />
              </div>

              {/* 操作按钮 */}
              <div className="flex justify-center space-x-4 mt-4">
                <button
                  onClick={handleProcessAndCopy}
                  disabled={!clipboardContent.trim()}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    !clipboardContent.trim()
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-500 active:scale-[0.98]'
                  }`}
                >
                  📋 复制清理后上下文
                </button>

                <button
                  onClick={() => setClipboardContent('')}
                  disabled={!clipboardContent.trim()}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    !clipboardContent.trim()
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-500 active:scale-[0.98]'
                  }`}
                >
                  清除
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* 底部 */}
        <footer className="p-3 border-t border-gray-700 text-center text-xs text-gray-500">
          SnapContext v0.1.0 • 安全剪贴板处理
        </footer>
      </div>
    </div>
  );
};

export default App;