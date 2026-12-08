# ORIVANTA MERIDIAN — DESIGN.md & P0 Route Map

> **Hồ sơ thiết kế giao diện desktop độc lập · Phiên bản 1.0 · 22/11/2026**  
> **Dự án:** Orivanta — Personal AI Workspace Manager  
> **Phạm vi hiện tại:** Đã hoàn tất triển khai mã nguồn **P0 → P4** trên nhánh local `feature/meridian-ui` (giữ `SideNav.tsx` và rollback toggle cho đến khi hoàn tất kiểm chứng desktop và phê duyệt P5).
> **Nền tảng chính:** Windows x64, Tauri v2 + React 19 + TypeScript; **local-first**, không GitHub Actions, không push/release tự động.

---

## P0 — Đối chiếu hiện trạng (Reconcile)

### 1. Trạng thái Git & Mã nguồn thực tế

| Hạng mục | Giá trị đối chiếu thực tế | Ghi chú |
| --- | --- | --- |
| Nhánh gốc local | `main` tại `716edde3` (ahead 3 commits so với `origin/main@656eb3789f8ebb8677adc1254eee3b9bf1688d1d`) | Nhánh làm việc hiện tại: `feature/meridian-ui` |
| Worktree phụ hiện hữu | `fix/windows-isolation-validation` tại `4b19f24a` | Giữ nguyên, không chạm vào |
| Mốc upstream | `c004bf71be250cc2536fc91ef90638837f0013a0` | Cockpit Tools 1.4.2 |
| Tài liệu UI trước đó | `docs/custom/UI_DESIGN.md` | Mô tả nền tảng `orivanta.css` trên `SideNav` cũ |
| Điểm kết hợp shell | `src/App.tsx` | Giữ toàn bộ listener, modal, IPC, `FloatingCardWindow` |
| Điều hướng gốc | `src/components/layout/SideNav.tsx` | Giữ nguyên trong giai đoạn P1 để hỗ trợ rollback |
| Khóa cuộn modal | `src/utils/modalScrollLock.ts` | Truy vấn `.main-wrapper`; shell mới giữ class `.main-wrapper` |
| Kiểm tra locale | `scripts/check_locales.cjs`, `scripts/custom/orivanta.test.cjs` | `check_locales.cjs` quét `t('literal.key')` tĩnh trong 18 file `src/locales/*.json` |

### 2. Bảng ánh xạ đầy đủ 33 `Page` (`src/types/navigation.ts`)

| `Page` | Workspace Meridian | `PlatformId` liên kết | Ghi chú / Chuẩn hóa P1 |
| --- | --- | --- | --- |
| `dashboard` | `overview` (Tổng quan) | `null` | Trang mặc định của workspace Tổng quan |
| `overview` | `accounts` (Tài khoản) | `antigravity` | Trang tài khoản Antigravity |
| `accounts` | `accounts` (Tài khoản) | `antigravity` | Alias cũ; chuẩn hóa render về `overview` |
| `codex` | `accounts` (Tài khoản) | `codex` | Trang tài khoản Codex |
| `codex-instances` | `accounts` (Tài khoản) | `codex` | Alias cũ; chuẩn hóa render về `codex` |
| `claude` | `accounts` (Tài khoản) | `claude_manager` | Claude Desktop |
| `claude-cli` | `accounts` (Tài khoản) | `claude_manager` | Claude CLI |
| `github-copilot` | `accounts` (Tài khoản) | `github-copilot` | GitHub Copilot |
| `windsurf` | `accounts` (Tài khoản) | `windsurf` | Windsurf / Devin |
| `kiro` | `accounts` (Tài khoản) | `kiro` | Kiro |
| `cursor` | `accounts` (Tài khoản) | `cursor` | Cursor |
| `grok` | `accounts` (Tài khoản) | `grok` | Grok CLI |
| `codebuddy` | `accounts` (Tài khoản) | `codebuddy` | CodeBuddy |
| `codebuddy-cn` | `accounts` (Tài khoản) | `codebuddy_cn` | CodeBuddy CN |
| `qoder` | `accounts` (Tài khoản) | `qoder` | Qoder |
| `zcode` | `accounts` (Tài khoản) | `zcode` | ZCode |
| `trae` | `accounts` (Tài khoản) | `trae` | Trae |
| `trae-solo` | `accounts` (Tài khoản) | `trae_solo` | TraeWork |
| `trae-cn` | `accounts` (Tài khoản) | `trae_cn` | Trae CN |
| `trae-solo-cn` | `accounts` (Tài khoản) | `trae_solo_cn` | TraeWork CN |
| `workbuddy` | `accounts` (Tài khoản) | `workbuddy` | WorkBuddy |
| `workbuddy_ai` | `accounts` (Tài khoản) | `workbuddy_ai` | WorkBuddy AI |
| `minimaxcode` | `accounts` (Tài khoản) | `minimaxcode` | MiniMax Code |
| `zed` | `accounts` (Tài khoản) | `zed` | Zed |
| `instances` | `accounts` (Tài khoản) | `antigravity` | Antigravity Instances (cũng có lối vào ở Công cụ) |
| `antigravity-usage` | `usage` (Sử dụng) | `antigravity` | Antigravity Session / Token Usage |
| `codex-api-service` | `tools` (Công cụ) | `codex_api_service` | Codex API Service & Logs (cũng có lối vào ở Sử dụng) |
| `api-relay` | `tools` (Công cụ) | `null` | Chuyển tiếp API (tôn trọng `sponsorEntryVisible`) |
| `2fa` | `tools` (Công cụ) | `null` | Quản lý 2FA / MFA |
| `wakeup` | `tools` (Công cụ) | `antigravity` | Tác vụ kích hoạt |
| `verification` | `tools` (Công cụ) | `antigravity` | Xác minh kích hoạt |
| `manual` | `tools` (Công cụ) | `null` | Hướng dẫn sử dụng |
| `settings` | `settings` (Cài đặt) | `null` | Cài đặt ứng dụng |

### 3. Bảng ánh xạ 22 `PlatformId` (`src/types/platform.ts`)

| `PlatformId` | `PLATFORM_PAGE_MAP` | Hiển thị ở Account Switcher | Ghi chú |
| --- | --- | --- | --- |
| `antigravity` | `overview` | Có | Đại diện cho Antigravity |
| `antigravity_ide` | `overview` | Ẩn theo `MENU_HIDDEN_PLATFORM_IDS` | Dùng chung `overview` |
| `codex` | `codex` | Có | Hỗ trợ sub-tab `codex-api-service` |
| `codex_api_service` | `codex-api-service` | Không (`ACCOUNTLESS_PLATFORM_IDS`) | Truy cập qua Công cụ / Sử dụng / Nhóm Codex |
| `claude_manager` | `claude` | Có | Hỗ trợ sub-tab `claude` & `claude-cli` |
| `zed` | `zed` | Có | — |
| `github-copilot` | `github-copilot` | Có | — |
| `windsurf` | `windsurf` | Có | — |
| `kiro` | `kiro` | Có | — |
| `cursor` | `cursor` | Có | — |
| `grok` | `grok` | Có | — |
| `codebuddy` | `codebuddy` | Có | — |
| `codebuddy_cn` | `codebuddy-cn` | Có | — |
| `qoder` | `qoder` | Có | — |
| `zcode` | `zcode` | Có | — |
| `trae` | `trae` | Có | — |
| `trae_solo` | `trae-solo` | Có | — |
| `trae_cn` | `trae-cn` | Có | — |
| `trae_solo_cn` | `trae-solo-cn` | Có | — |
| `workbuddy` | `workbuddy` | Có | — |
| `workbuddy_ai` | `workbuddy_ai` | Có | — |
| `minimaxcode` | `minimaxcode` | Có | — |

### 4. Rủi ro điều hướng & Biện pháp xử lý trong P1

1. **Khóa cuộn modal (`modalScrollLock.ts`)**: `lockDocumentScroll()` khóa cuộn trên `document.body` và mọi phần tử `.main-wrapper`. `MeridianShell` giữ nguyên class `.main-wrapper` trên vùng cuộn chính (kèm `.meridian-main-wrapper` để bỏ `margin-inline-start: 120px` của sidebar cũ).
2. **Hai giá trị `Page` chưa có `<VisibleBootPage>` riêng trong `App.tsx`**: `'accounts'` và `'codex-instances'` có trong `Page` union. `normalizeMeridianPage` và `App.tsx` ánh xạ `'accounts' -> 'overview'` và `'codex-instances' -> 'codex'` để không bao giờ render màn hình trắng.
3. **Kiểm tra i18n tĩnh (`scripts/check_locales.cjs`)**: `check_locales.cjs` quét mọi lời gọi `t('literal.key')` trong `src/` và đối chiếu với 18 file `src/locales/*.json` upstream. Namespace mới `meridian.*` chỉ nằm trong `src/i18n/orivanta/{vi,en}.json`, nên `src/custom/meridian/` dùng helper `meridianKey(...)` và được kiểm tra nghiêm ngặt cho cả `vi` và `en` trong `scripts/custom/orivanta.test.cjs`.
4. **Hồ sơ cũ dùng locale khác VI/EN**: `src/i18n/index.ts` nạp `orivantaEn` làm fallback cơ sở cho mọi ngôn ngữ trước khi ghi đè bằng `orivantaVi` khi ở `vi`, đảm bảo không bao giờ lộ key thô `meridian.*`. Bộ chọn ngôn ngữ trên Top Hub chỉ hiển thị `VI` và `EN`, chỉ ghi preference khi người dùng chủ động chọn.
5. **Rollback an toàn**: `useMeridianUIState` lưu `shellMode` (`'meridian' | 'legacy'`), cho phép chuyển đổi qua lại giữa Meridian Shell và `SideNav` cũ ngay trong phiên mà không chạy đồng thời hai shell.

---

## Định vị thiết kế — “Orivanta Meridian”

- **Từ khóa:** *Quiet control center · Precise · Structured · Desktop-native · Bilingual.*
- **Bố cục shell:** Native Windows Titlebar → `MeridianTopHub` (60px ngang) → `MeridianContextBar` (thanh ngữ cảnh & `MeridianProviderSwitcher`) → `Main Canvas` (`.main-wrapper.meridian-main-wrapper`) + `MeridianAccountInspector` (drawer/panel bên phải) + `MeridianCommandPalette` (`Ctrl+K`).
- **Bảng màu chủ đạo (Slate / Electric Indigo / Lilac):**
  - Light: `--meridian-canvas: #F5F6FA`, `--meridian-surface: #FFFFFF`, `--meridian-surface-2: #EEF1F8`, `--meridian-border: #DCE2ED`, `--meridian-text: #172033`, `--meridian-text-muted: #58667F`, `--meridian-brand: #5144D9`.
  - Dark: `--meridian-canvas: #0E1220`, `--meridian-surface: #171D2C`, `--meridian-surface-2: #222B3D`, `--meridian-border: #344057`, `--meridian-text: #F1F4FC`, `--meridian-text-muted: #B5C1D6`, `--meridian-brand: #B5AAFF`.

---

## Trạng thái hoàn tất (P0–P4) & Kế hoạch P5

- **P0 — Reconcile & Route Map:** Đã hoàn tất (`navigationAdapter.ts`, `navigationAdapter.test.ts`).
- **P1 — Meridian Shell & Tokens:** Đã hoàn tất (`MeridianShell.tsx`, `MeridianTopHub.tsx`, `MeridianContextBar.tsx`, `MeridianProviderSwitcher.tsx`, `MeridianCommandPalette.tsx`, `useMeridianUIState.ts`, `App.tsx`).
- **P2 — Control Horizon & Account Explorer:** Đã hoàn tất (`MeridianControlHorizon.tsx`, `MeridianAccountExplorer.tsx`, `MeridianDataTable.tsx`, `MeridianAccountInspector.tsx`, `accountExplorerModel.ts`, `useMeridianAccountsSnapshot.ts`, `accountExplorerModel.test.ts`).
- **P3 — Usage, Tools & Settings:** Đã hoàn tất (`MeridianUsageStudio.tsx`, `MeridianUtilityDesk.tsx`, `MeridianSectionIndex.tsx`).
- **P4 — Song ngữ VI/EN & Token Alignment:** Đã hoàn tất (`src/i18n/orivanta/{vi,en}.json`, `src/styles/orivanta.css` cho modal và `FloatingCardWindow`).
- **P5 — Legacy cleanup (chờ phê duyệt riêng):** Sau khi kiểm thử desktop thực tế (`npm.cmd run tauri:dev` với `ORIVANTA_DATA_DIR` cô lập, DPI 100–200%, tray navigation) đạt yêu cầu, có thể xóa nút rollback sang `SideNav.tsx` và dọn CSS sidebar cũ ở một commit riêng.
