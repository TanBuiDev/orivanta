use crate::models;
use crate::modules;
use tauri::AppHandle;

async fn refresh_account_quota_after_login(account: models::Account) -> models::Account {
    let mut refreshing_account = account;
    let account_id = refreshing_account.id.clone();

    match modules::fetch_quota_with_fresh_token(&mut refreshing_account, true).await {
        Ok(quota) => {
            if let Err(e) = modules::update_account_quota(&refreshing_account, quota) {
                modules::logger::log_warn(&format!(
                    "Failed to write back auto-refreshed quota after OAuth login: account_id={}, error={}",
                    account_id, e
                ));
                return refreshing_account;
            }

            match modules::load_account(&account_id) {
                Ok(updated) => updated,
                Err(e) => {
                    modules::logger::log_warn(&format!(
                        "Failed to read account after auto-refreshing quota following OAuth login: account_id={}, error={}",
                        account_id, e
                    ));
                    refreshing_account
                }
            }
        }
        Err(e) => {
            modules::logger::log_warn(&format!(
                "Failed to auto-refresh quota after OAuth login: account_id={}, error={}",
                account_id, e
            ));
            refreshing_account
        }
    }
}

#[tauri::command]
pub async fn start_oauth_login(
    app_handle: AppHandle,
    note: Option<String>,
    two_factor_secret: Option<String>,
    account_password: Option<String>,
    phone_number: Option<String>,
    mail_url: Option<String>,
    aux_email: Option<String>,
) -> Result<models::Account, String> {
    modules::logger::log_info("Starting OAuth authorization flow...");

    let token_res = modules::oauth_server::start_oauth_flow(app_handle.clone())
        .await
        .map_err(|e| {
            modules::logger::log_error(&format!("OAuth flow failed: {}", e));
            e
        })?;

    modules::logger::log_info("OAuth authorization succeeded, checking refresh_token...");

    let refresh_token = token_res.refresh_token.ok_or_else(|| {
        let locale = modules::config::get_user_config().language;
        let msg = modules::i18n::translate(&locale, "oauthCallback.errMissingRefreshToken", &[]);
        modules::logger::log_error(&msg);
        msg
    })?;

    modules::logger::log_info("Fetching user info...");
    let user_info = modules::oauth::get_user_info(&token_res.access_token)
        .await
        .map_err(|e| {
            modules::logger::log_error(&format!("Failed to fetch user info: {}", e));
            e
        })?;

    modules::logger::log_info(&format!(
        "User: {} ({})",
        user_info.email,
        user_info.name.as_deref().unwrap_or("Unnamed")
    ));

    let token_data = models::TokenData::new(
        token_res.access_token,
        refresh_token,
        token_res.expires_in,
        Some(user_info.email.clone()),
        None,
        user_info.id.clone(),
    )
    .with_oauth_metadata(token_res.oauth_client_key, token_res.id_token);

    let mut account = modules::upsert_account(
        user_info.email.clone(),
        user_info.get_display_name(),
        token_data,
    )
    .map_err(|e| {
        modules::logger::log_error(&format!("Failed to save account: {}", e));
        e
    })?;

    modules::account::apply_account_note_after_oauth(
        &mut account,
        modules::account::AccountNoteUpdate {
            note,
            two_factor_secret,
            account_password,
            phone_number,
            mail_url,
            aux_email,
        },
    )?;
    let account = refresh_account_quota_after_login(account).await;

    modules::logger::log_info(&format!("Account added successfully: {}", account.email));

    // 广播数据变更通知
    modules::websocket::broadcast_data_changed("oauth_login");

    Ok(account)
}

#[tauri::command]
pub async fn complete_oauth_login(
    app_handle: AppHandle,
    note: Option<String>,
    two_factor_secret: Option<String>,
    account_password: Option<String>,
    phone_number: Option<String>,
    mail_url: Option<String>,
    aux_email: Option<String>,
) -> Result<models::Account, String> {
    modules::logger::log_info("Completing OAuth authorization flow...");

    let token_res = modules::oauth_server::complete_oauth_flow(app_handle.clone())
        .await
        .map_err(|e| {
            modules::logger::log_error(&format!("OAuth flow failed: {}", e));
            e
        })?;

    modules::logger::log_info("OAuth authorization succeeded, checking refresh_token...");

    let refresh_token = token_res.refresh_token.ok_or_else(|| {
        let locale = modules::config::get_user_config().language;
        let msg = modules::i18n::translate(&locale, "oauthCallback.errMissingRefreshToken", &[]);
        modules::logger::log_error(&msg);
        msg
    })?;

    modules::logger::log_info("Fetching user info...");
    let user_info = modules::oauth::get_user_info(&token_res.access_token)
        .await
        .map_err(|e| {
            modules::logger::log_error(&format!("Failed to fetch user info: {}", e));
            e
        })?;

    modules::logger::log_info(&format!(
        "User: {} ({})",
        user_info.email,
        user_info.name.as_deref().unwrap_or("Unnamed")
    ));

    let token_data = models::TokenData::new(
        token_res.access_token,
        refresh_token,
        token_res.expires_in,
        Some(user_info.email.clone()),
        None,
        user_info.id.clone(),
    )
    .with_oauth_metadata(token_res.oauth_client_key, token_res.id_token);

    let mut account = modules::upsert_account(
        user_info.email.clone(),
        user_info.get_display_name(),
        token_data,
    )
    .map_err(|e| {
        modules::logger::log_error(&format!("Failed to save account: {}", e));
        e
    })?;

    modules::account::apply_account_note_after_oauth(
        &mut account,
        modules::account::AccountNoteUpdate {
            note,
            two_factor_secret,
            account_password,
            phone_number,
            mail_url,
            aux_email,
        },
    )?;
    let account = refresh_account_quota_after_login(account).await;

    modules::logger::log_info(&format!("Account added successfully: {}", account.email));
    modules::websocket::broadcast_data_changed("oauth_login");

    Ok(account)
}

#[tauri::command]
pub async fn prepare_oauth_url(app_handle: AppHandle) -> Result<String, String> {
    modules::oauth_server::prepare_oauth_url(app_handle).await
}

#[tauri::command]
pub async fn submit_oauth_callback_url(
    app_handle: AppHandle,
    callback_url: String,
) -> Result<(), String> {
    modules::oauth_server::submit_oauth_callback_url(app_handle, callback_url.as_str()).await
}

#[tauri::command]
pub async fn cancel_oauth_login() -> Result<(), String> {
    modules::oauth_server::cancel_oauth_flow();
    Ok(())
}
