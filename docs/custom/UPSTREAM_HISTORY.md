# Lịch sử đồng bộ upstream

## 2026-11-21 · Khởi tạo Orivanta

- Nguồn `jlcodes99/cockpit-tools`, nhánh `main`, commit `c004bf71be250cc2536fc91ef90638837f0013a0`, phiên bản khai báo 1.4.2.
- Clone đầy đủ với 2.143 commit tổ tiên của mốc gốc. Giữ nhánh theo dõi và tag upstream trong clone. Chỉ đẩy lịch sử liên quan đến `origin/main`; không đẩy bộ tag phát hành Cockpit Tools.
- Commit baseline bỏ workflow phát hành và làm nóng cache phát hành của Cockpit Tools. GitHub Actions của Orivanta vẫn hoạt động. Các công cụ phát hành upstream tiếp tục nằm trong lịch sử để phục vụ đối chiếu.
- Tích hợp nền tảng Orivanta giữ định dạng dữ liệu, provider và IPC. Kênh updater tắt. Rà soát đặc biệt nếu upstream sửa data path, bundle ID, OAuth callback, updater, locale hoặc các lớp CSS dùng chung.
- Vòng đồng bộ tiếp theo tạo nhánh `upstream-sync/*`, ghi SHA, tag, loại thay đổi, quyết định, xung đột và bằng chứng kiểm thử trước khi đưa lên PR.

## 2026-11-21 · Chuyển sang local-first

- Giữ mốc upstream và toàn bộ lịch sử Git. Lưu các workflow CI, CodeQL, Windows sandbox và upstream check trong `.github/workflow-templates/`. Tắt Actions của repo và xác minh hai lượt cũ đã hủy. Artifacts, logs, cache và releases hiện hữu thuộc quyền quyết định của chủ repo.
- Đồng bộ tiếp theo chỉ thực hiện theo yêu cầu. Sau khi được duyệt, thử trên nhánh `upstream-sync/*` hoặc worktree và kiểm thử local. Việc đưa vào `main`, push hay tạo PR cần được phép theo chính sách mới.
- [PR #1](https://github.com/TanBuiDev/orivanta/pull/1) tập hợp phần sửa bộ phân tích deep link và đường dẫn phụ trợ đã thực hiện trước khi đổi chính sách. PR còn mở. Nguồn của phần sửa được giữ trên nhánh local `fix/isolate-remaining-application-paths`. Khi tiếp tục phần này, kiểm thử với Tauri thực tế trên Windows.
- Lần CI cũ đã qua 13 test deep link và 14 test sao lưu. Nhóm hồi quy mở rộng có hai test về chuyển sở hữu dự án và thiết lập SSH theo tài khoản thất bại. Đợt local-first chỉ sửa quy trình và tài liệu. [Log Rust đã có](https://github.com/TanBuiDev/orivanta/actions/runs/44912926323/job/136873552306)
