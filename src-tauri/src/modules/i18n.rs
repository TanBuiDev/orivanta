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

pub fn localized_oauth_text(locale: &str, key: &str) -> String {
    let i18n_key = match key {
        "success_title" => "oauthCallback.successTitle",
        "success_hint" => "oauthCallback.successHint",
        "fail_title" => "oauthCallback.failTitle",
        "pending_title" => "oauthCallback.pendingTitle",
        "pending_heading" => "oauthCallback.pendingHeading",
        "pending_hint" => "oauthCallback.pendingHint",
        "missing_params_hint" => "oauthCallback.missingParamsHint",
        "trae_callback_done" => "oauthCallback.traeCallbackDone",
        "trae_callback_failed" => "oauthCallback.traeCallbackFailed",
        "err_read_request" => "oauthCallback.errReadRequest",
        "err_invalid_request" => "oauthCallback.errInvalidRequest",
        "err_invalid_url" => "oauthCallback.errInvalidUrl",
        "err_missing_code" => "oauthCallback.errMissingCode",
        "err_missing_state" => "oauthCallback.errMissingState",
        "err_state_mismatch" => "oauthCallback.errStateMismatch",
        _ => return "Orivanta".to_string(),
    };
    translate(locale, i18n_key, &[])
}

pub fn render_oauth_callback_html(
    locale: &str,
    success: bool,
    provider: Option<&str>,
    custom_heading: Option<&str>,
    message: Option<&str>,
    auto_close_ms: Option<u32>,
) -> String {
    let title_text = custom_heading
        .map(str::to_string)
        .unwrap_or_else(|| {
            if success {
                localized_oauth_text(locale, "success_title")
            } else {
                localized_oauth_text(locale, "fail_title")
            }
        });
    let body_text = message
        .map(str::to_string)
        .unwrap_or_else(|| {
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
        heading = escape_html_attr_or_text(&title_text),
        body = escape_html_attr_or_text(&body_text),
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
