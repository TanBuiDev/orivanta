# Phát triển Orivanta trên Windows x64

## Toolchain

Dùng Node.js 22 như cấu hình tham chiếu của repo hoặc một phiên bản tương thích đã kiểm tra, npm, Rust stable `x86_64-pc-windows-msvc`, Visual Studio Build Tools với MSVC x64/x86 và Windows SDK, và WebView2 Runtime. Máy kiểm tra có Node.js `24.11.1`, npm `11.6.2`, Rust/Cargo `1.100.0` và WebView2 `157.0.4341.60`. Rust được cài theo người dùng, PATH hệ thống giữ nguyên. Mở Developer PowerShell x64 của Visual Studio và thêm Cargo vào PATH của phiên:

```powershell
$env:Path = "$env:USERPROFILE\.cargo\bin;$env:Path"
rustc -Vv
cargo -V
rustup target list --installed
Get-Command cl.exe,link.exe
```

Xác nhận `WindowsSdkDir` và `WindowsSDKVersion` trong Developer PowerShell. [Điều kiện Tauri](https://v2.tauri.app/start/prerequisites/) · [Cài MSVC chính thức](https://learn.microsoft.com/en-us/cpp/overview/acquire-msvc)

Build Tools 2022 `17.14.37906.3`, MSVC `14.44.35207` và thư viện SDK `10.0.26100.0` đã hiện diện sau cài đặt. Nếu linker báo `LNK1181` cho `kernel32.lib` trong lúc SDK đang cài, chờ installer hoàn tất và mở lại Developer PowerShell x64 trước khi thử lại.

## Lệnh theo nhu cầu

| Mục tiêu | Lệnh |
| --- | --- |
| Cài phụ thuộc khi cần | `npm ci` |
| Chỉ chạy giao diện | `npm run dev` |
| Chạy Tauri dev | `npm run tauri:dev` |
| Kiểm tra kiểu | `npm run typecheck` |
| Kiểm thử theo phạm vi | `npm test -- src/utils/codexSessionUsageFormat.test.ts` hoặc truyền đường dẫn test liên quan |
| Kiểm tra locale và cấu hình | `node scripts/check_locales.cjs` và `node --test scripts/custom/orivanta.test.cjs` |
| Build binary x64 khi cần | `npm run tauri -- build --target x86_64-pc-windows-msvc --no-bundle` |

Tauri dev dùng Vite ở `1470` và overlay dev. Build Tauri tự chạy hook chuẩn bị và build frontend; tránh chạy Vite build riêng ngay trước đó nếu chưa chọn luồng prebuilt. Giữ cache npm/Cargo và `target` local. `cockpit-tools` là tên package và binary Cargo dùng cho lệnh Cargo và linker; `orivanta` là tên binary trong cấu hình đóng gói Tauri. Hook Windows cũ tìm `target/debug/cockpit_tools.exe`. Chỉ sửa hook nếu tái hiện được lỗi giữ file hoặc sai đường dẫn thực tế. Dùng Node test và build theo phạm vi; chỉ tạo MSI/NSIS khi có yêu cầu.

## Hồ sơ thử và PR #1

Thử desktop trong VM, Windows Sandbox đã có sẵn hoặc tài khoản Windows chuyên thử. Bên trong môi trường đó dùng một thư mục dữ liệu tạm và fixture tổng hợp, đặt `ORIVANTA_PROFILE=dev` và `ORIVANTA_DATA_DIR` thành đường dẫn riêng trước khi chạy. Tránh dùng cùng profile OS với tài khoản thật: một số provider tìm dữ liệu qua thư mục home hoặc keyring của hệ điều hành. Khi kiểm tra cùng Cockpit Tools, cài bản thử của cả hai trong cùng môi trường cô lập, thử mở/đóng/khởi động lại và kiểm tra protocol, tray và kho dữ liệu theo từng ứng dụng. Chrome chỉ kiểm chứng giao diện.

Phần code được chọn từ PR #1 nằm trong `fix/windows-isolation-validation`, ngoài `main` khi các kiểm tra Rust/Tauri còn chờ. Hai test lịch sử về SSH/dự án cần đối chiếu baseline và nhánh thử trong cùng môi trường Windows. Giữ mẫu Actions trong thư mục tham khảo. Chỉ kiểm tra upstream theo yêu cầu, qua quy trình [đồng bộ thủ công](UPSTREAM_POLICY.md). Push, Actions, release, upload và dọn storage GitHub cần quyết định riêng.

## Dọn cấu hình theo kiểm toán

- Đã bỏ `public/vite.svg` sau khi tìm tham chiếu và kiểm tra bản Vite build chứa `/orivanta.png` cùng tệp tương ứng. Có thể hoàn tác bằng `git revert ccedc5b0` khi cần.
- Giữ `src-tauri/windows/nsis/installer-hooks.nsh` đến khi có kiểm chứng packaging được duyệt.
- Giữ `src-tauri/tauri.ci.conf.json` và `src-tauri/tauri.release.conf.json`. Luồng dev/build mặc định không truyền hai overlay này. Cần xác nhận các lệnh thủ công bên ngoài repo trước khi bỏ.

## Kiểm kê GitHub Storage ngày 21/11/2026

Actions tắt, 0 lượt đang chạy. Required check `Orivanta CI required` vẫn áp dụng cho GitHub `main`, PR #1 còn mở. Các tài nguyên dưới đây là từ những lượt cũ. Khi Actions tắt, không có consumer tự động. Việc dọn chỉ giải phóng lưu trữ và không giảm runner minutes đã dùng. Đề xuất ưu tiên cache, để artifact ngắn hạn tự hết hạn và giữ log để đối chiếu. Nếu cần merge PR trên GitHub, duyệt riêng việc bỏ check CI, giữ các quy tắc bảo vệ khác.

| Cache ID | Nhóm cache | Ref | Byte |
| --- | --- | --- | ---: |
| 10893210614 | v0-rust-host-release-v2-linux-aarch64-Linux-arm64 | `refs/heads/main` | 684476670 |
| 10893423339 | v0-rust-host-release-v2-windows-aarch64-Windows_NT-arm64 | `refs/heads/main` | 802672791 |
| 10893287902 | v0-rust-host-release-v2-windows-Windows_NT-x64 | `refs/heads/main` | 810122838 |
| 10893822386 | v0-rust-host-release-v2-macos-aarch64-Darwin-arm64 | `refs/heads/main` | 582996094 |
| 10893310046 | v0-rust-host-release-v2-macos-x86_64-Darwin-arm64 | `refs/heads/main` | 582931916 |
| 10893756493 | frontend-v1 | `refs/pull/1/merge` | 6903249 |
| 10892698143 | node-cache-Windows-x64-npm | `refs/heads/main` | 49276809 |
| 10893255412 | typescript-v1 | `refs/pull/1/merge` | 91982 |
| 10892630477 | node-cache-Linux-x64-npm | `refs/heads/main` | 45698761 |
| 10893060877 | codeql-overlay-base-database-1 | `refs/heads/main` | 289815710 |
| 10893257179 | frontend-v1 | `refs/pull/1/merge` | 6903622 |
| 10892994050 | typescript-v1 | `refs/heads/main` | 91989 |
| 10892995141 | frontend-v1 | `refs/heads/main` | 6899377 |
| 10892629878 | typescript-v1 | `refs/heads/main` | 91119 |
| 10892672749 | codeql-overlay-base-database-1 | `refs/heads/main` | 290146678 |
| 10892631026 | frontend-v1 | `refs/heads/main` | 6875154 |

Tổng cache đề xuất dọn sau khi được duyệt là **4165994759 byte**.

| Artifact ID | Tên | Byte | Hết hạn giờ Việt Nam | Trạng thái API |
| --- | --- | ---: | --- | --- |
| 14711090034 | build-inputs | 18556466 | 2026-11-22 21:15:55 | Còn hạn |
| 14710849106 | build-inputs | 18556466 | 2026-11-22 21:36:23 | Còn hạn |
| 14710616442 | build-inputs | 18556411 | 2026-11-22 21:10:05 | Còn hạn |
| 14709779218 | build-inputs | 18556411 | 2026-11-22 21:04:44 | Còn hạn |
| 14708759857 | build-inputs | 18547152 | 2026-11-22 20:48:48 | Còn hạn |

Tổng artifact là **92772906 byte**. GitHub liệt kê 11 lượt chạy lịch sử, dung lượng archive log chưa xác minh. Có 0 release và 0 release asset. Không có thao tác xóa tài nguyên từ xa.
