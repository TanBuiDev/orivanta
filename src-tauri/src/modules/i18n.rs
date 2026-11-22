use std::cmp::Reverse;
use std::collections::HashMap;

use serde_json::Value;

static LOCALES: std::sync::LazyLock<HashMap<&'static str, Value>> =
    std::sync::LazyLock::new(|| {
        let locale_files = [
            ("ar", include_str!("../../../src/locales/ar.json")),
            ("cs", include_str!("../../../src/locales/cs.json")),
            ("de", include_str!("../../../src/locales/de.json")),
            ("en-us", include_str!("../../../src/locales/en-US.json")),
            ("en", include_str!("../../../src/locales/en.json")),
            ("es", include_str!("../../../src/locales/es.json")),
            ("fr", include_str!("../../../src/locales/fr.json")),
            ("id", include_str!("../../../src/locales/id.json")),
            ("it", include_str!("../../../src/locales/it.json")),
            ("ja", include_str!("../../../src/locales/ja.json")),
            ("ko", include_str!("../../../src/locales/ko.json")),
            ("pl", include_str!("../../../src/locales/pl.json")),
            ("pt-br", include_str!("../../../src/locales/pt-br.json")),
            ("ru", include_str!("../../../src/locales/ru.json")),
            ("tr", include_str!("../../../src/locales/tr.json")),
            ("vi", include_str!("../../../src/locales/vi.json")),
            ("zh-cn", include_str!("../../../src/locales/zh-CN.json")),
            ("zh-tw", include_str!("../../../src/locales/zh-tw.json")),
        ];

        locale_files
            .into_iter()
            .map(|(locale, content)| {
                let parsed = serde_json::from_str::<Value>(content)
                    .unwrap_or_else(|err| panic!("解析语言文件失败 {}: {}", locale, err));
                (locale, parsed)
            })
            .collect()
    });

fn normalize_locale(locale: &str) -> String {
    locale.trim().replace('_', "-").to_lowercase()
}

fn locale_candidates(locale: &str) -> Vec<String> {
    let normalized = normalize_locale(locale);
    if normalized.is_empty() {
        return vec!["en-us".to_string(), "en".to_string()];
    }

    let mut candidates = vec![normalized.clone()];

    let mut prefix_matches: Vec<&str> = LOCALES
        .keys()
        .copied()
        .filter(|known| normalized.starts_with(&format!("{}-", known)))
        .collect();
    prefix_matches.sort_by_key(|known| Reverse(known.len()));

    for known in prefix_matches {
        if normalized.starts_with(&format!("{}-", known))
            && !candidates.iter().any(|item| item == known)
        {
            candidates.push(known.to_string());
        }
    }

    if normalized == "zh" || normalized.starts_with("zh-cn-") || normalized.starts_with("zh-sg-") {
        candidates.push("zh-cn".to_string());
    }

    if normalized.starts_with("zh-tw-")
        || normalized.starts_with("zh-hk")
        || normalized.starts_with("zh-mo")
    {
        candidates.push("zh-tw".to_string());
    }

    if normalized == "pt" {
        candidates.push("pt-br".to_string());
    }

    if !candidates.iter().any(|item| item == "en-us") {
        candidates.push("en-us".to_string());
    }
    if !candidates.iter().any(|item| item == "en") {
        candidates.push("en".to_string());
    }

    candidates
}

fn lookup_key<'a>(value: &'a Value, key: &str) -> Option<&'a str> {
    let mut current = value;
    for segment in key.split('.') {
        current = current.get(segment)?;
    }
    current.as_str()
}

pub fn translate(locale: &str, key: &str, replacements: &[(&str, &str)]) -> String {
    let template = locale_candidates(locale)
        .into_iter()
        .find_map(|candidate| {
            LOCALES
                .get(candidate.as_str())
                .and_then(|value| lookup_key(value, key))
        })
        .unwrap_or(key);

    let mut output = template.to_string();
    for (name, value) in replacements {
        output = output.replace(&format!("{{{{{}}}}}", name), value);
    }
    output
}

fn escape_html_attr_or_text(input: &str) -> String {
    input
        .replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&#39;")
}

fn is_vietnamese(locale: &str) -> bool {
    let n = normalize_locale(locale);
    n == "vi" || n.starts_with("vi-")
}

fn is_traditional_chinese(locale: &str) -> bool {
    let n = normalize_locale(locale);
    n.starts_with("zh-tw") || n.starts_with("zh-hk") || n.starts_with("zh-mo")
}

fn is_simplified_chinese(locale: &str) -> bool {
    let n = normalize_locale(locale);
    n == "zh" || n.starts_with("zh-cn") || n.starts_with("zh-sg")
}

pub fn localized_oauth_text(locale: &str, key: &str) -> &'static str {
    if is_vietnamese(locale) {
        return match key {
            "success_title" => "Xác thực thành công!",
            "success_hint" => "Bạn có thể đóng cửa sổ này và quay lại Orivanta.",
            "fail_title" => "Xác thực thất bại",
            "pending_title" => "Đang xử lý",
            "pending_heading" => "Đang xử lý kết quả xác thực",
            "pending_hint" => "Vui lòng chờ, trang sẽ tự động hoàn tất.",
            "missing_params_hint" => {
                "Không tìm thấy tham số xác thực. Vui lòng đăng nhập lại và thử lại."
            }
            "trae_callback_done" => "Đã hoàn tất đăng nhập Trae",
            "trae_callback_failed" => "Đăng nhập Trae thất bại",
            "err_read_request" => "Không đọc được yêu cầu phản hồi. Vui lòng quay lại Orivanta và thử lại.",
            "err_invalid_request" => "Định dạng yêu cầu phản hồi không hợp lệ. Vui lòng quay lại Orivanta và thử lại.",
            "err_invalid_url" => "Không phân tích được URL phản hồi. Vui lòng quay lại Orivanta và thử lại.",
            "err_missing_code" => "Không nhận được mã xác thực (code). Vui lòng quay lại Orivanta và thử lại.",
            "err_missing_state" => "Không nhận được trạng thái xác thực (state). Vui lòng quay lại Orivanta và thử lại.",
            "err_state_mismatch" => "Xác minh trạng thái thất bại. Vui lòng quay lại Orivanta và thử lại.",
            _ => "Orivanta",
        };
    }

    if is_traditional_chinese(locale) {
        return match key {
            "success_title" => "授權成功！",
            "success_hint" => "您可以關閉此視窗並返回 Orivanta。",
            "fail_title" => "授權失敗",
            "pending_title" => "處理中",
            "pending_heading" => "正在解析授權結果",
            "pending_hint" => "請稍候，頁面將自動完成回調。",
            "missing_params_hint" => "未偵測到授權參數，請完成登入後重試。",
            "trae_callback_done" => "Trae 登入回調已完成",
            "trae_callback_failed" => "Trae 登入回調失敗",
            "err_read_request" => "回調請求讀取失敗，請返回應用重試。",
            "err_invalid_request" => "回調請求格式無效，請返回應用重試。",
            "err_invalid_url" => "回調 URL 解析失敗，請返回應用重試。",
            "err_missing_code" => "未能取得授權 code，請返回應用重試。",
            "err_missing_state" => "未能取得授權狀態 state，請返回應用重試。",
            "err_state_mismatch" => "授權狀態校驗失敗，請返回應用重新發起授權。",
            _ => "Orivanta",
        };
    }

    if is_simplified_chinese(locale) {
        return match key {
            "success_title" => "授权成功!",
            "success_hint" => "您可以关闭此窗口并返回 Orivanta。",
            "fail_title" => "授权失败",
            "pending_title" => "正在处理",
            "pending_heading" => "正在解析授权结果",
            "pending_hint" => "请稍候，页面将自动完成回调。",
            "missing_params_hint" => "未检测到授权参数，请完成登录后重试。",
            "trae_callback_done" => "Trae 登录回调已完成",
            "trae_callback_failed" => "Trae 登录回调失败",
            "err_read_request" => "回调请求读取失败，请返回应用重试。",
            "err_invalid_request" => "回调请求格式无效，请返回应用重试。",
            "err_invalid_url" => "回调 URL 解析失败，请返回应用重试。",
            "err_missing_code" => "未能获取授权 code，请返回应用重试。",
            "err_missing_state" => "未能获取授权状态 state，请返回应用重试。",
            "err_state_mismatch" => "授权状态校验失败，请返回应用重新发起授权。",
            _ => "Orivanta",
        };
    }

    match key {
        "success_title" => "Authorization Successful!",
        "success_hint" => "You can close this window and return to Orivanta.",
        "fail_title" => "Authorization Failed",
        "pending_title" => "Processing",
        "pending_heading" => "Processing authorization result",
        "pending_hint" => "Please wait while the callback completes.",
        "missing_params_hint" => {
            "Authorization parameters missing. Please sign in and try again."
        }
        "trae_callback_done" => "Trae sign-in callback completed",
        "trae_callback_failed" => "Trae sign-in callback failed",
        "err_read_request" => "Failed to read callback request. Please return to Orivanta and try again.",
        "err_invalid_request" => "Invalid callback request format. Please return to Orivanta and try again.",
        "err_invalid_url" => "Failed to parse callback URL. Please return to Orivanta and try again.",
        "err_missing_code" => "Missing authorization code. Please return to Orivanta and try again.",
        "err_missing_state" => "Missing authorization state. Please return to Orivanta and try again.",
        "err_state_mismatch" => "Authorization state verification failed. Please return to Orivanta and try again.",
        _ => "Orivanta",
    }
}

pub fn render_oauth_callback_html(
    locale: &str,
    success: bool,
    provider: Option<&str>,
    custom_heading: Option<&str>,
    message: Option<&str>,
    auto_close_ms: Option<u32>,
) -> String {
    let title_text = custom_heading.unwrap_or_else(|| {
        if success {
            localized_oauth_text(locale, "success_title")
        } else {
            localized_oauth_text(locale, "fail_title")
        }
    });
    let body_text = message.unwrap_or_else(|| {
        if success {
            localized_oauth_text(locale, "success_hint")
        } else {
            localized_oauth_text(locale, "err_state_mismatch")
        }
    });
    let page_title = match provider {
        Some(name) if !name.trim().is_empty() => {
            format!("{} — {} · Orivanta", name.trim(), title_text)
        }
        _ => format!("{} · Orivanta", title_text),
    };
    let icon = if success { "✅" } else { "❌" };
    let heading_color = if success { "#4ade80" } else { "#f87171" };
    let lang_attr = if locale.trim().is_empty() {
        "en"
    } else {
        locale.trim()
    };
    let auto_close_script = auto_close_ms
        .map(|ms| format!("<script>setTimeout(function() {{ window.close(); }}, {ms});</script>"))
        .unwrap_or_default();

    format!(
        "<!DOCTYPE html><html lang=\"{lang}\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>{page_title}</title></head><body style=\"font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; padding:24px; background:#0d1117; color:#e6edf3;\"><div style=\"text-align:center; max-width:480px;\"><h1 style=\"color:{heading_color}; margin:0 0 12px; font-size:28px;\">{icon} {heading}</h1><p style=\"margin:0; font-size:15px; line-height:1.6; color:#9da7b3; word-break:break-word;\">{body}</p></div>{auto_close_script}</body></html>",
        lang = escape_html_attr_or_text(lang_attr),
        page_title = escape_html_attr_or_text(&page_title),
        heading_color = heading_color,
        icon = icon,
        heading = escape_html_attr_or_text(title_text),
        body = escape_html_attr_or_text(body_text),
        auto_close_script = auto_close_script,
    )
}

#[cfg(test)]
mod tests {
    use super::{render_oauth_callback_html, translate};

    #[test]
    fn uses_selected_locale() {
        assert_eq!(
            translate("zh-cn", "quotaAlert.modal.title", &[]),
            "配额预警"
        );
        assert_eq!(
            translate("en-us", "quotaAlert.modal.title", &[]),
            "Quota Alert"
        );
    }

    #[test]
    fn falls_back_to_base_locale() {
        assert_eq!(
            translate("en-gb", "quotaAlert.modal.title", &[]),
            "Quota Alert"
        );
    }

    #[test]
    fn interpolates_placeholders() {
        let text = translate(
            "en-us",
            "quotaAlert.bannerText",
            &[
                ("email", "demo@example.com"),
                ("threshold", "20"),
                ("lowest", "12"),
                ("models", "claude-sonnet-4"),
            ],
        );

        assert_eq!(
            text,
            "Quota alert for demo@example.com (threshold 20%, lowest 12%, models: claude-sonnet-4)"
        );
    }

    #[test]
    fn renders_localized_oauth_callback_pages() {
        let vi_html = render_oauth_callback_html("vi", true, Some("Antigravity"), None, None, Some(2000));
        assert!(vi_html.contains("Xác thực thành công!"));
        assert!(vi_html.contains("Orivanta"));
        assert!(!vi_html.contains("Cockpit Tools"));

        let en_html = render_oauth_callback_html("en", false, None, None, Some("Denied"), None);
        assert!(en_html.contains("Authorization Failed"));
        assert!(en_html.contains("Denied"));
    }
}
