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

## 2026-11-28 · Kiểm tra upstream

- Mốc chung vẫn là `c004bf71` (1.4.2). Sau khi fetch, `upstream/main` ở `0bf3578b`, có thêm 150 commit và thay đổi 847 tệp. GitHub đánh dấu v1.5.3 là Latest, còn v1.5.4 đã có tag. Nhánh main có 16 commit sau v1.5.3.
- Ưu tiên đánh giá bản sửa đồng bộ quota khi Codex bị tắt (#3355). Qoder CN, proxy Antigravity và cầu nối WorkBuddy–Codex cần rà soát riêng về thông tin đăng nhập, lưu lượng mạng và quyền chạy công cụ.
- Có 94 đường dẫn được cả upstream và Orivanta sửa từ mốc chung, tính cả công việc local đang dở. Phạm vi đối chiếu gồm bản dịch, cấu hình Tauri, phụ thuộc Rust và workflow phát hành. Đợt này chỉ đối chiếu mã nguồn và ghi nhận kết quả.

### Đánh giá toàn dải từ 1.4.2 đến 0bf3578b

Đối chiếu tại Orivanta `2f3c4456` và cây làm việc ngày 28/11/2026. Dải upstream có 95 commit thường và 55 merge. Nhiều merge giữ nội dung đã có trên main, nên đánh giá dựa trên diff cuối, changelog từng bản và diff riêng của các bản vá ứng viên. [Toàn bộ thay đổi](https://github.com/jlcodes99/cockpit-tools/compare/c004bf71...0bf3578b)

| Mốc | Thay đổi cần tính khi chọn bản vá |
| --- | --- |
| 1.5.0 | T3 Code, CLI tự động hóa tài khoản, đồng bộ Codex qua SSH, quản lý model và thống kê phiên, tách Qoder CN, sửa nhận dạng tài khoản và phục hồi phiên. |
| 1.5.1 | Gateway WorkBuddy/ZCode, cấu hình Gemini CLI từ APIKEY.FUN, xác nhận trạng thái khởi động SSH, thu gọn kho checkpoint SQLite cũ và thay đổi lưu giữ lịch sử. |
| 1.5.2 | Sửa retry, compaction và định tuyến API, giữ liên kết hội thoại với workspace ở Codex Desktop 26.1120, thiết lập quyền riêng tư T3, thống kê phiên và hook khôi phục ngữ cảnh Antigravity. |
| 1.5.3 | OAuth và khởi chạy Qoder CN, bridge thực thi công cụ WorkBuddy, proxy riêng từng tài khoản Antigravity, giới hạn đồng thời từng thành viên Codex, nhiều sửa lỗi Windows và tách thông tin đăng nhập Claude CLI. |
| Tag 1.5.4 | `a34b0a9c` là tổ tiên của tag 1.5.3 (`64fa4518`). Commit 1.5.4 còn sửa runtime DelegateTool. Commit kế tiếp đổi phiên bản về 1.5.3 và giữ sửa đổi runtime. |
| Sau tag 1.5.3 | 7 PR về xuống dòng nhóm tài khoản, tự chuyển khi phiên kết thúc bằng systemError, lưu chế độ mở instance, sửa độ mới hạn mức/nhận dạng client và vùng tài khoản Qoder, dừng dò quota khi tắt Codex, credit WorkBuddy, chọn nút proxy Antigravity. Có cập nhật Homebrew. [Diff sau phát hành](https://github.com/jlcodes99/cockpit-tools/compare/v1.5.3...0bf3578b) |

#### Quyết định theo chức năng

| Phạm vi | Đánh giá cho Orivanta |
| --- | --- |
| Danh tính và dữ liệu Codex | Ưu tiên chuyển `fbfae616`. Mã hiện tại đối chiếu trường danh tính đã lưu trong record. Bản vá ưu tiên claim của token đã lưu khi đọc được, dùng trường cũ khi cần và từ chối email đã thuộc record khác. Kiểm thử tái xác thực đúng/sai workspace và hồ sơ nhập cũ. Bản vá có lỗi trả về bằng tiếng Trung cần ánh xạ thông báo theo i18n Orivanta. |
| Dò quota, hồ sơ và chỉ mục phiên | Ưu tiên `173b3338` vì hàm discover hiện tại thiếu điều kiện platform enabled. Xét cùng đợt các bản sửa bỏ qua rollout thiếu (`3818828a`), bỏ qua thư mục hồ sơ chưa tồn tại (`631f7bc0`) và xác minh chỉ mục khi sao chép instance (`cf853450`). Kiểm thử tắt/bật Codex, hồ sơ trống, phiên nén hoặc thiếu và bản sao phiên. |
| Codex Desktop, proxy và Windows | Ưu tiên theo phiên bản client đang hỗ trợ. Kiểm tra giữ phân vùng workspace và liên kết phiên sau chuyển tài khoản, phát hiện đúng tiến trình khi hai client cùng chạy, proxy và bypass cho WebView. Với CodeBuddy CLI, Trae, T3 và PowerShell 7, kiểm tra đường dẫn executable và cách mở console trên Windows thực tế. |
| Gateway Codex và dữ liệu SQLite | Đánh giá theo cụm giao thức HTTP/WS, retry sau gián đoạn, output đã gửi, compaction, định tuyến tài khoản, cooldown, giới hạn đồng thời và request lớn. Dùng test giao thức upstream làm mẫu local. Tách thay đổi tự thu gọn identity.sqlite lúc khởi động và xóa lịch sử khi dọn thống kê. Cần bản sao tổng hợp của DB cũ để so ánh xạ phiên, khả năng tiếp tục hội thoại, kích thước và xử lý khi bị ngắt. [PR SQLite](https://github.com/jlcodes99/cockpit-tools/pull/3289) |
| SSH và CLI tự động hóa | Quyết định riêng vì mở đường từ máy từ xa vào API local và cho phép script đổi tài khoản/thành viên. Kiểm tra địa chỉ bind thực tế dưới GatewayPorts, phạm vi khóa, khôi phục cấu hình từ xa, vòng đời tunnel và trường dữ liệu xuất ra CLI. [PR SSH](https://github.com/jlcodes99/cockpit-tools/pull/3211) |
| Claude, Qoder và ZCode | Ưu tiên giới hạn refresh Claude CLI vào đúng instance đã liên kết. Kiểm thử riêng phần ghi cookie Claude Desktop. Với Qoder CN, đưa cả phần sửa nhận dạng realm và thời điểm quota ở cuối main vào cùng đề xuất. Kiểm tra định tuyến CN/quốc tế, kho mã hóa, import/export và OAuth. Với ZCode, xác minh phân loại OAuth/API key, gói và callback riêng của Orivanta. |
| WorkBuddy, CodeBuddy và T3 Code | Tách hiển thị credit, phép dò model và sửa đường dẫn client khỏi gateway ACP, DelegateTool và liên kết tài khoản T3. Phần thực thi cần kiểm tra nguồn executable, phạm vi key, thu hồi và cấu hình CODEX_HOME. Với T3 kiểm tra telemetry, tracing, dữ liệu pairing và log theo cấu hình thực tế. |
| Antigravity | Xét riêng sửa wakeup, nhóm quota dùng chung, nhận dạng Desktop 2.x và chỉ mở client đã chọn. Proxy theo tài khoản/nút dùng chung cần test thứ tự ưu tiên, bypass và cô lập thông tin xác thực. Hook phục hồi ngữ cảnh, đổi ngôn ngữ/quyền mặc định của client là lựa chọn sản phẩm riêng. |
| Meridian, tiếng Việt và báo cáo | Chuyển hành vi vào giao diện Orivanta cho sidebar nhiều mục, lọc, nhóm tự xuống dòng, thứ tự thẻ, bản xem trước JSON lớn, cửa sổ quota, độ trễ/TPS, thống kê và heatmap. So với component Meridian và locale hiện tại để tránh mất thuật ngữ hoặc dùng bố cục gốc. |
| Provider bên thứ ba | Atlas Cloud, AIGROW, Lazu, WorldRouter, TeamoRouter, TrustedRouter, onomeo và cấu hình APIKEY.FUN → Gemini CLI là tùy chọn. Chỉ đưa từng provider vào khi xác nhận endpoint nhận key, model và hành vi ghi/khôi phục cấu hình client. |
| Build, quyền và nền tảng khác | CLI Tauri 2.10.1 → 2.12.6, thêm build-dependency tauri-utils, serde_json, json-patch và bật hooks cho rusqlite. Cargo.lock và package-lock.json đều đổi. Capability manifest không có diff nhưng lib.rs đăng ký thêm IPC (SSH, tài khoản/OAuth Qoder CN). Đánh giá guard kiểm tra asset frontend riêng. Giữ ghi công WorkBuddy-Switch-Next và Primer Octicons khi dùng tài nguyên liên quan. |
| Phát hành và hệ điều hành | Loại workflow build/release, Homebrew, updater và tài liệu quyên góp của tác giả khỏi đợt Windows local. Sửa AppImage/Wayland, Keychain, macOS menu/Dock và updater trên volume tạm chỉ xét khi có mục tiêu nền tảng tương ứng. |

#### Bằng chứng áp dụng và giới hạn

- Đã chạy riêng `git apply --check` trên cây làm việc cho chín commit, bỏ hai changelog upstream. Cả chín khớp ngữ cảnh mã nguồn: `fbfae616`, `173b3338`, `3818828a`, `631f7bc0`, `cf853450`, `182366b0` (launchMode), `8982ba97` (nhóm xuống dòng), `074ae99d` (systemError) và `59d7525a` (preview JSON). Kết quả chỉ kiểm tra từng patch độc lập. Các điều kiện gọi hàm, phụ thuộc giữa patch và hành vi runtime vẫn cần xác minh ở nhánh tích hợp.
- 94 đường dẫn trùng tính cả công việc chưa commit tại lần đối chiếu. Diff upstream thay đổi cả locale, lệnh Tauri và workflow đã được di chuyển ở Orivanta. Git áp dụng được một patch giao diện vẫn cần kiểm tra xem Meridian có dùng component đó.
- Thứ tự đề xuất: danh tính và tính toàn vẹn dữ liệu → ổn định Windows/giao thức → UI Meridian → quyết định riêng cho tích hợp dịch vụ mới. Chỉ thực hiện trên worktree sau phê duyệt. Đây là đánh giá tĩnh. Kiểm thử frontend, Rust và desktop Windows của mã kết hợp còn chờ.

## 2026-11-28 · Tích hợp thử bảo vệ tài khoản và phiên Codex

Nhánh `upstream-sync/codex-account-session-integrity` tách từ `25000be1`. Năm commit được chọn từ dải upstream kết thúc ở `0bf3578b`. Các chỉnh sửa đang dở ở cây làm việc main nằm ngoài phép kiểm thử này.

| Upstream | Commit nhánh thử | Hành vi |
| --- | --- | --- |
| `fbfae616` | `ce577000` | Đối chiếu danh tính từ token đã lưu khi tái xác thực và từ chối đổi sang email thuộc bản ghi khác. |
| `3818828a` | `e22bb6a3` | Sửa nhanh chỉ mục bỏ qua tệp lịch sử đã mất, vẫn nhận dạng phiên nén. |
| `631f7bc0` | `a7b164b4` | Migration model catalog bỏ qua đường dẫn hồ sơ chưa tồn tại. |
| `cf853450` | `510653e8` | Kiểm tra vị trí và thứ tự bản ghi khi sao chép phiên có lịch sử tiếp nối hoặc phân trang. |
| `173b3338` | `a43cf295` | Dừng bước dò quota trước khi đọc danh sách tài khoản nếu người dùng đã tắt nền tảng Codex. |

Hai changelog của Cockpit Tools xung đột ở bản vá quota. Giữ nội dung Orivanta và ghi nhận thay đổi tại đây. Các điều chỉnh riêng gồm bản dịch thông báo email đã có chủ, sửa biến môi trường fixture thành `ORIVANTA_TEST_DATA_DIR` và bổ sung trường hợp hồi quy về danh tính cũ, email đã dùng ở workspace khác và đường dẫn hồ sơ chưa tồn tại.

- Frontend Windows: typecheck đạt, 16/16 test controller OAuth đạt, kiểm tra key và biến email trên 18 locale đạt.
- Rust Windows x64 MSVC: biên dịch từ bản xuất Git sạch của main tại 25000be1 và từ nhánh thử, chạy cùng bộ lọc, một test thread, hồ sơ tổng hợp, thư mục tạm ngắn. Harness dùng manifest Common Controls v6 cạnh bản sao executable để nạp TaskDialogIndirect. Main đạt 113/138, nhánh thử đạt 124/143. Cả năm ca mới đều đạt. Mười chín ca thất bại trên nhánh thử cũng thất bại trên main. Sáu ca chuyển từ thất bại sang đạt, trong đó bốn ca ở main bị ảnh hưởng dây chuyền vì mutex của fixture bị poison. Test tái xác thực kiểm tra thông báo theo locale và test lọc sidebar dựng tệp rollout của các dòng có lịch sử.
- Các thất bại còn lại gồm đường dẫn phiên cha nén, phục hồi dự án và cấu hình SSH, khóa SQLite khi dọn fixture và quyền đặt mtime trên Windows. Kết quả hiện tại giới hạn ở các module đã chọn.
- Desktop: chưa kiểm chứng đầu-cuối bằng ứng dụng Tauri. Khi chạy đầy đủ, ứng dụng đăng ký deep link trên Windows, dò nhập tài khoản local và khôi phục các profile client. Máy thử không có Windows Sandbox và chưa xác định được môi trường Windows riêng cho các hành vi này. Giữ nhánh thử để xác minh trên hồ sơ Windows dùng riêng trước quyết định đưa vào main.

### Đối chứng riêng từng test và kiểm tra trước khi tích hợp

- Dùng lại hai executable kiểm thử Windows đã biên dịch từ main 25000be1 và nhánh thử 2165ac12. Chạy chính xác từng tên test trong tiến trình riêng, thư mục tạm ngắn và hồ sơ tổng hợp riêng cho từng lần. Cả 19 lỗi của nhánh thử tái hiện trên cả hai phiên bản. 9/9 test chọn riêng trên nhánh thử đạt, gồm tái xác thực, quota khi tắt Codex, migration hồ sơ thiếu, rollout thiếu và chỉ mục khi sao chép phiên. Đây là 47 lượt chạy bổ sung.
- Trong 19 lỗi, 8 ca gặp lỗi quyền Windows khi đặt mtime, 8 ca gặp lỗi tệp đang mở (mã 32). Ba ca có kết quả nghiệp vụ cần đối chiếu: đường dẫn phiên cha nén có hậu tố .jsonl.zst trong khi test chờ .jsonl, khôi phục nhóm dự án từ kho đã lưu và giữ tùy chọn SSH theo tài khoản.
- Diff của cả nhánh qua git apply --check trên cây main đang chỉnh sửa. Trong 32 đường dẫn có 18 tệp locale trùng. Áp patch locale vào bản sao tạm của 18 tệp hiện tại, phân tích JSON và so sánh toàn bộ giá trị sau khi bỏ đúng khóa mới codex.authError.reauthEmailInUse. Cả 18 giữ nguyên giá trị cũ và có đủ biến email.
- Phát hiện khi đọc mã 3818828a: collect_eligible_thread_ids_for_repair dùng resolve_rollout_path, sau đó gọi is_file trên đường dẫn hoặc bản .jsonl.zst. Hàm resolve giữ đường dẫn tuyệt đối và nối đường dẫn tương đối với thư mục hồ sơ. Bước này chưa giới hạn truy vấn metadata trong hồ sơ đã chọn. Trên Windows, một tham chiếu cũ trỏ đến ổ mạng có thể kéo việc truy cập ổ mạng vào thao tác sửa SQLite. Đây là kết luận từ mã nguồn. Đợt kiểm tra không truy cập ổ mạng hay dữ liệu tài khoản thật.
- Giữ bản sửa nhanh để xử lý phạm vi đường dẫn và kiểm thử các trường hợp hồ sơ hợp lệ, đường dẫn cũ, liên kết thư mục và lịch sử nén trước khi đưa vào main. Bản sao phiên cũng cần xác minh hợp đồng đường dẫn với client thực tế. Ba bản vá tái xác thực, dừng dò quota và bỏ qua hồ sơ thiếu là ứng viên kiểm thử desktop trước. Chưa chạy ứng dụng Tauri đầy đủ trong lượt này. Luồng khởi động đăng ký deep link và dò nhập dữ liệu local. Máy chưa có môi trường Windows riêng đã xác minh để chạy toàn bộ luồng với dữ liệu tổng hợp.

### Đối chiếu Antigravity và bốn bản vá tiếp theo

Trên bản sao tạm của nhánh thử 98482860, bốn patch 182366b0, 074ae99d, 8982ba97 và 59d7525a áp được cùng nhau. Hai test IPC giả lập xác nhận truyền launchMode và bỏ trường khi không cung cấp. Bốn test JS kiểm tra trạng thái bận, systemError và kết quả chưa xác định. Ba test React kiểm tra giới hạn bản xem trước JSON, che dữ liệu và bảo toàn cặp surrogate. Bản vá giới hạn textarea ở 307.200 đơn vị UTF-16, bước che dữ liệu vẫn xử lý toàn bộ nội dung. Edge headless với CSS thực của bản vá và sáu nhãn Việt trong vùng 320 px hiển thị ba hàng, tất cả tab và nút quản lý nằm trong vùng. Chưa chạy toàn bộ Meridian hay client desktop cho bốn bản vá.

Tại upstream 0bf3578b, 27/27 test frontend về trình bày quota, store proxy và hộp thoại proxy Antigravity đạt. Chạy riêng cùng 18 test quota trên bản sao nhánh Orivanta cho kết quả 12 đạt, 6 khác kỳ vọng upstream (gói chưa biết, danh sách model, bucket và thời điểm reset, Free, Argon cũ, nhóm quota động). Ưu tiên chuyển phần quota/tray vào Meridian và kiểm tra sáu ca này. Tách wakeup và chọn client để kiểm thử Windows thực tế. Proxy theo tài khoản (#3335) và nút proxy dùng chung (095448ee) cần đối chiếu cấu hình nền, định tuyến đúng tài khoản và hành vi khi proxy lỗi qua Tauri trước khi duyệt. Nhánh thử chỉ ghi nhận kết quả, chưa nhận mã của các nhóm trên.

## 2026-11-28 · Nhánh thử instance, giao diện và hạn mức Antigravity

Nhánh upstream-sync/instance-ui-antigravity xuất phát từ main 25000be1, độc lập với nhánh thử năm bản vá bảo vệ tài khoản và phiên. Bốn cherry-pick có lưu nguồn: 182366b0 → e0b722a9 (launchMode qua IPC), 074ae99d → e30e90ba (trạng thái kết thúc systemError), 8982ba97 → 521b1ee7 (nhóm tài khoản xuống dòng) và 59d7525a → d9e16f74 (giới hạn bản xem trước JSON).

- Chuyển phần trình bày hạn mức từ diff c004bf71..0bf3578b: phân loại gói, bộ lọc Unknown, tách model khỏi cửa sổ hạn mức, loại nhóm Argon cũ và đọc nhóm quota động khi payload có trường quota_summary_groups. Giữ hợp đồng tương thích với dữ liệu cũ. Backend Rust đang dùng trên nhánh chưa cung cấp trường mới. Tray native, bộ chọn quota trên menu, luồng khởi chạy và proxy chưa thuộc phần chuyển này.
- Nhánh thử qua typecheck, 46 test TypeScript liên quan (gồm 18 test hạn mức Antigravity) và 4 test JavaScript thăm dò trạng thái Codex. Chưa chạy client Tauri đầy đủ để xác minh lưu chế độ mở hoặc tự chuyển tài khoản. File JS thăm dò được nhúng bởi ứng dụng Rust.
- Áp thử toàn bộ diff frontend vào bản sao của src từ cây main đang chỉnh sửa. Với trình nạp CSS rỗng cho Node, 25/26 test chọn trên bản sao đạt. Một test render HTML tĩnh đòi nội dung model nằm trong thẻ details, trong khi Meridian hiện dùng popover được tạo sau khi người dùng bấm. Cần cập nhật phương pháp kiểm thử cùng thay đổi Meridian trước khi hợp nhất.
- Kiểm tra độc lập bằng Edge headless trên component AccountSelectionToolbar, PlatformGroupTabs và AntigravityQuotaSection thật trong bản sao Meridian. Với vùng 320 px, sáu tab và nút quản lý đều nằm trong khung. Sau khi bấm mở popover, ba dòng model hiện đúng 0%, 60% và 90%, không có dòng cửa sổ toàn tài khoản. Đây là phép thử component bằng dữ liệu tổng hợp, chưa xác minh toàn bộ màn hình hay tray Windows.
- Đã thu hồi 4 file test Codex làm dở từ worktree tạm (`target/verify-disclosure-edit`) vào commit `6907890c` và dọn worktree tạm. Chạy xác minh lại trên nhánh: `session_activity.test.cjs` đạt 5/5 (gồm ca `systemError` không che khuất thread đang chạy ở trang khác), `createPlatformInstanceService.test.ts` đạt 2/2 (`launchMode`), `antigravityQuotaPresentation.test.ts` đạt 18/18 và `antigravityQuotaDisclosure.test.ts` (Edge) đạt 1/1. Đã đối chiếu mã Rust `claude_instance.rs` và `codex_instance.rs` đều lưu `launch_mode` xuống store khi gọi `update_instance` / `update_default_settings`; tuy nhiên binary `cargo test --lib` trên Windows biên dịch sạch nhưng thoát `0xc0000139` (`STATUS_ENTRYPOINT_NOT_FOUND`, thiếu manifest ComCtl32 v6 của Tauri test harness), nên bước xác minh thực tế `launchMode` sau khi khởi động lại sẽ kiểm tra trực tiếp trên cửa sổ Tauri Windows.

## 2026-11-28 · Bước 4: Antigravity quota động/khay hệ thống, khởi chạy 2.x và proxy theo tài khoản

Nhánh `upstream-sync/antigravity-step4` tách từ `main` (`b0e71aa1`), tích hợp có chọn lọc từ dải `c004bf71..0bf3578b` (không thêm phụ thuộc Cargo/npm mới, giữ nguyên `prompt=select_account consent` ở OAuth và bản địa hóa khay hệ thống Orivanta):

- **4A — Nhóm quota động & Khay hệ thống:** Thêm `crates/cockpit-core/src/models/antigravity_quota_summary.rs`, trường `quota_summary_groups` ở `models/quota.rs` + phân tích/giữ nhóm động trong `modules/quota.rs`, cập nhật `modules/tray.rs` dùng `resolve_antigravity_summary_windows` và cập nhật `AntigravityMenuBarQuotaSelect.tsx` + `antigravityQuotaWindows.json` (loại bỏ Argon cũ).
- **4B — Đánh thức & khởi chạy Antigravity 2.x:** Tích hợp `modules/wakeup.rs`, `commands/wakeup.rs` (`wakeup_get_default_transport_mode`), `modules/client_initialization.rs`, `modules/antigravity_shared_switch.rs`, `antigravity_legacy_instance`, `oauth.rs` (`scope_lacks_aicode` cho Antigravity 2.35+), `AntigravityLaunchDialog.tsx` + `PlatformLaunchPathField.tsx` + `ClientInitializationStatus.tsx`. Giữ nguyên tách biệt không kéo Qoder CN / T3 Code / composer status hook.
- **4C — Proxy riêng từng tài khoản & nút proxy dùng chung:** Tích hợp `modules/antigravity_proxy.rs` (kho mã hóa `antigravity-proxy-routes.json`, chỉ xuất metadata qua 4 lệnh IPC `antigravity_proxy_{list,get,bind,clear}`), tiêm proxy khi khởi chạy qua `start_antigravity_with_args_proxy` + `apply_antigravity_proxy_env_to_command`, cùng `useAntigravityProxyStore`, `AntigravityAccountProxyButton` và `AntigravityProxyAccountDialog` gắn trực tiếp lên thẻ Grid Meridian.
- **Kiểm tra trên nhánh `upstream-sync/antigravity-step4`:**
  - Frontend: `npm.cmd run typecheck` (0 lỗi), `node scripts/check_locales.cjs` (18/18 locale, 8927 keys đồng nhất), 32/32 test TS đạt (`useAntigravityProxyStore`, `AntigravityProxyAccountDialog`, `antigravityQuotaPresentation`, `antigravityQuotaDisclosure` Edge, `antigravitySwitchError`, `PlatformLayoutModal`).
  - Rust: `cargo check --no-default-features -p cockpit-tools --bin cockpit-tools` đạt (`exit code 0`).
  - Desktop Windows: chờ kiểm thử trực tiếp trên cửa sổ Tauri thực tế sau khi hợp nhất vào `main` (kiểm tra khay hệ thống, khởi chạy đúng client và định tuyến proxy theo tài khoản).
