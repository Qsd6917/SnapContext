// 防止在发布版本中出现额外控制台窗口，请勿删除！！
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize)]
struct ClipboardContent {
    text: String,
    timestamp: String,
}

// Tauri 命令：获取剪贴板内容
#[tauri::command]
async fn get_clipboard_content() -> Result<String, String> {
    use arboard::Clipboard;

    let clipboard = Clipboard::new()
        .map_err(|e| format!("初始化剪贴板失败: {}", e))?;

    let content = clipboard.get_text()
        .map_err(|e| {
            if e == arboard::Error::ContentNotAvailable {
                "剪贴板为空或不包含文本".to_string()
            } else {
                format!("读取剪贴板失败: {}", e)
            }
        })?;

    Ok(content)
}

// Tauri 命令：处理文本并添加 Markdown 格式
#[tauri::command]
async fn process_text(raw_text: String) -> String {
    format!("### 上下文片段\n\n{}", raw_text)
}

// Tauri 命令：设置剪贴板内容
#[tauri::command]
async fn set_clipboard_content(content: String) -> Result<(), String> {
    use arboard::Clipboard;

    let mut clipboard = Clipboard::new()
        .map_err(|e| format!("初始化剪贴板失败: {}", e))?;

    clipboard.set_text(content)
        .map_err(|e| format!("写入剪贴板失败: {}", e))?;

    Ok(())
}

fn main() {
    env_logger::init();

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_clipboard_content,
            process_text,
            set_clipboard_content,
        ])
        .setup(|app| {
            #[cfg(debug_assertions)] // 仅在调试构建时包含此代码
            {
                let window = app.get_webview_window("main").unwrap();
                window.open_devtools();
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("运行 tauri 应用程序时出错");
}