# Chính sách cập nhật upstream

Phát triển và kiểm thử trên Windows local. GitHub lưu mã nguồn và lịch sử khi người dùng yêu cầu. Không có lịch đồng bộ, build, kiểm tra, phát hành hoặc tải artifact tự động.

`main` là nhánh ổn định local. `origin` là đích push duy nhất và chỉ được dùng khi người dùng yêu cầu rõ ràng. `upstream` dùng để fetch và xem xét theo yêu cầu. Giữ ancestry, không force-push hoặc reset `main` theo upstream.

## Khi được yêu cầu kiểm tra Cockpit Tools

Chạy các phép kiểm thử được chọn theo [quy trình Windows local](WINDOWS_LOCAL_DEVELOPMENT.md).

1. Kiểm tra `git status`, `git remote -v` và nhánh mặc định upstream. Chạy `git fetch upstream --prune --tags`, không push tag Cockpit Tools lên origin.
2. Dùng `git merge-base main upstream/main`, `git log --left-right --cherry-pick main...upstream/main` và `git diff --name-status main...upstream/main`. Thay `upstream/main` nếu nhánh mặc định đổi. Đối chiếu tag và ghi chú phát hành.
3. Ghi các bản vá bảo mật, bug, tính năng, thay đổi UI, bản địa hóa, phụ thuộc và phá vỡ tương thích. Ưu tiên nêu rõ tác động bảo mật dù diff nhỏ. Kiểm tra xung đột với UI, tiếng Việt, hồ sơ, OAuth, Tauri và updater.
4. Phân loại các thay đổi thành nên tích hợp, nên triển khai riêng, cần xem xét thêm hoặc không cần thiết. Đề xuất merge, cherry-pick hay tự triển khai và giải thích rủi ro. Chờ phê duyệt trước khi tích hợp.

`scripts/custom/upstream-report.sh` là công cụ đọc tham khảo đã có. Chỉ dùng thủ công khi được yêu cầu kiểm tra upstream. Chạy qua Git Bash nếu cần báo cáo nhanh. Phân tích của Codex được thực hiện trong phiên làm việc theo yêu cầu, không cần dịch vụ AI bổ sung.

## Khi phương án tích hợp đã được phê duyệt

1. Tạo nhánh `upstream-sync/*` từ `main` local hoặc dùng một Git worktree. Chỉ tích hợp phần đã được duyệt. Phục hồi từng chỉnh sửa Orivanta ở điểm xung đột và báo xung đột phức tạp.
2. Kiểm tra danh sách workflow mới do upstream thêm. Đưa mẫu có ích ra ngoài `.github/workflows/` để giữ chính sách local-first. Rà soát quyền Tauri, dữ liệu, URL phát hành và phụ thuộc.
3. Chạy kiểm thử local phù hợp, dùng hồ sơ giả lập. Đối với các chức năng desktop đã thay đổi, xác minh trên Tauri thực tế. Cập nhật `UPSTREAM_HISTORY.md`.
4. Báo cáo kết quả và chờ cho phép trước khi đưa vào `main`. Tách riêng việc tích hợp local, push lên origin và tạo Pull Request vì mỗi thao tác có yêu cầu riêng.

## Cấu hình GitHub

GitHub Actions tắt ở cấp repo. Các YAML trong `.github/workflow-templates/` là tài liệu tham khảo. Các trigger trong đó chỉ hoạt động nếu YAML được đưa trở lại `.github/workflows/` và Actions được bật. `release.yml` và `warm-macos-release-cache.yml` của Cockpit Tools có thể đọc từ commit upstream gốc `c004bf71be250cc2536fc91ef90638837f0013a0`.

Bảo vệ `main` trên GitHub hiện yêu cầu Pull Request và status check `Orivanta CI required`. Bảo vệ này không cản commit hoặc tích hợp local. Trước lần công bố tiếp theo, nếu chủ repo muốn merge PR trong khi Actions tắt, người dùng quản trị có thể vào **Settings → Branches** và bỏ riêng status check đó hoặc tắt mục yêu cầu status checks. Giữ các quy tắc PR, giải quyết thảo luận, cấm force-push và xóa nhánh. [GitHub Docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

Artifacts, logs, cache và releases hiện có được giữ lại. Nếu bật Actions theo yêu cầu trong tương lai, đặt thời gian lưu log và artifact build tạm tối đa 3 ngày trong giới hạn GitHub cho phép. Chỉ tạo và đăng installer hay release khi được yêu cầu. [GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#configuring-the-retention-period-for-checks-workflow-runs-commit-statuses-artifacts-and-logs-in-your-repository)
