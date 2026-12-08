# Chỉ dẫn phát triển Orivanta

Các quy tắc này áp dụng cho Codex và mọi coding agent làm việc trong repo.

## Môi trường phát triển

Dùng [quy trình Windows x64](docs/custom/WINDOWS_LOCAL_DEVELOPMENT.md) và môi trường Windows riêng để kiểm thử ứng dụng native.

- Windows local là môi trường chỉnh sửa, build và kiểm thử React, Rust và Tauri. GitHub dùng để lưu mã nguồn và lịch sử khi người dùng yêu cầu đồng bộ.
- Đọc `docs/custom/ARCHITECTURE.md`, tài liệu liên quan và mã nguồn đang chạy. Xác định điểm vào React, IPC Tauri hoặc crate Rust và các caller trước khi đổi hợp đồng.
- Kiểm tra trạng thái Git và giữ các thay đổi có sẵn. Dùng `feature/*`, `fix/*`, `upstream-sync/*` hoặc `security/*` từ `main` local khi cần. Ưu tiên worktree khi cần làm song song.
- Giữ tên Orivanta, bundle ID, tài nguyên, kho hồ sơ và kênh phát hành riêng. Dùng lại thành phần và token giao diện, giữ khóa và biến nội suy i18n. [Hướng dẫn tiếng Việt](docs/custom/TRANSLATION_GUIDE.md)
- Giữ phạm vi diff nhỏ. Giữ ghi công, giấy phép CC BY-NC-SA 4.0 và giấy phép của từng thành phần.

## Git và upstream

- Commit local. Chỉ push lên `origin` khi người dùng yêu cầu rõ ràng. Chỉ tạo Pull Request, tag hoặc release khi được yêu cầu riêng.
- `origin` là `https://github.com/TanBuiDev/orivanta.git`. `upstream` là `https://github.com/jlcodes99/cockpit-tools.git`, chỉ truy cập khi người dùng yêu cầu phân tích upstream. Giữ push URL là `DISABLED`. Không push upstream, force-push hoặc reset `main` theo upstream.
- Giữ đầy đủ ancestry. Phân tích commit, release, phụ thuộc, bảo mật và xung đột trước khi đề xuất tích hợp. Chờ phê duyệt trước khi tích hợp vào nhánh tạm và xin phép riêng trước khi đưa thay đổi upstream vào `main`. [Chính sách upstream](docs/custom/UPSTREAM_POLICY.md)
- Cập nhật `docs/custom/UPSTREAM_HISTORY.md` với mốc, quyết định, kiểm tra và giả định quan trọng.

## Kiểm thử và bảo vệ dữ liệu

- GitHub Actions tắt trong giai đoạn hiện tại. Mẫu cũ nằm ngoài thư mục chạy workflow. Kiểm tra, đóng gói và phát hành trên máy local theo phạm vi công việc. Không kích hoạt workflow hay chuyển artifact, installer, log và cache build lên GitHub.
- Chạy lệnh kiểm tra có sẵn và giới hạn phạm vi. Dùng `git diff --check`, typecheck, test liên quan và build local khi cần. Chỉ build installer khi được yêu cầu hoặc khi thật sự cần kiểm chứng tương thích. Tránh chạy tác vụ nặng khi mở dự án.
- Chrome có thể kiểm tra CSS, i18n và giao diện, kể cả với IPC giả lập. Kiểm tra thay đổi về Rust, OAuth, dữ liệu, tray, deep link và tích hợp bằng Tauri thực tế. Báo cáo frontend, Rust và desktop riêng. Ghi rõ công cụ thiếu và hành vi mới chỉ được suy ra từ đọc mã.
- Giữ OAuth token, cookie, mã xác thực, cơ sở dữ liệu tài khoản, log nhạy cảm và khóa ký ngoài Git. Chỉ dùng hồ sơ tổng hợp cho test. Giữ an toàn dữ liệu hiện có, không tự xóa, chuyển hoặc đặt lại. Báo rõ rủi ro nghiêm trọng trước khi thay đổi đường dẫn hay luồng đăng nhập ảnh hưởng đến tài khoản.
- Rà soát phụ thuộc, quyền Tauri, deep link, bind API và nguồn executable khi các phần này thay đổi. Giữ updater tắt tới khi có kênh ký riêng được duyệt. Không dùng gói cập nhật Cockpit Tools cho Orivanta.
