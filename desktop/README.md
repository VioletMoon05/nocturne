# Nocturne Desktop cho Windows x64

Game gốc do [blendi](https://patch.gg/games/blendi/nocturne) phát triển. [Mã nguồn gốc](https://git.patch.gg/blendi/nocturne.git). Đây là ứng dụng desktop không chính thức.

## Chạy game

Mở `desktop/target/release/nocturne.exe` trên Windows có Microsoft Edge WebView2 Runtime và WebGL 2. Bản tiêu chuẩn luôn mở [trang chơi Nocturne](https://patch.gg/play/blendi/nocturne) qua Internet khi khởi động bình thường, kể cả khi máy có thư mục `dist`. Chọn **Enter the city**. Chế độ này chạy mã do Patch cung cấp. Cửa sổ giới hạn điều hướng ở trang chơi, do đó các liên kết đăng nhập và chuyển trò chơi có thể không hoạt động.

Muốn chạy bản cục bộ được phép sử dụng, đặt thư mục `dist` chứa `index.html` cạnh EXE và chạy `nocturne.exe --offline`, hoặc chạy `nocturne.exe --dist "D:\Games\Nocturne\dist"`. Bản nhúng ưu tiên dữ liệu trong EXE, trừ khi chọn `--dist`. Dùng `--check-assets --exact` tại thư mục dự án để kiểm tra tệp gốc.

`--fullscreen` mở toàn màn hình. Dùng nút Fullscreen trên Patch khi khung game giữ bàn phím. Ở bản cục bộ, F11 hoặc Alt+Enter chuyển chế độ cửa sổ. Thử `--no-gpu-flags` nếu gặp lỗi hiển thị. Cấu hình lưu trong `%LOCALAPPDATA%\Nocturne`. Hai chế độ dùng hồ sơ WebView2 riêng nên tiến độ không tự đồng bộ.

## Biên dịch

Cài Rust stable MSVC x64, Windows SDK và Visual Studio Build Tools cho C++. Đóng EXE trước khi build lại. Chạy PowerShell từ thư mục gốc.

```powershell
.\desktop\build-exe.ps1 -SkipWebBuild
```

Nếu máy chỉ có thư viện MSVC OneCore x64 và thiếu link.exe, thêm `-UseRustLld` để dùng trình liên kết của Rust.

Để nhúng game, cần Node.js 22.12+, Git LFS và đủ 28 tệp trong [hướng dẫn khôi phục](../MISSING_ASSETS.md). Script kiểm tra đầu vào, chạy Git LFS, npm ci, kiểm thử, build web và Cargo. Thêm `-Exact` để yêu cầu đúng SHA-256 của bản gốc.

```powershell
.\desktop\build-exe.ps1 -Embed
```

## Phạm vi tối ưu

Rust quản lý cửa sổ bằng tao và wry. Three.js và WebGL 2 vẫn vẽ cảnh. Chế độ cục bộ dùng bốn luồng xử lý yêu cầu, giải nén NCW1 và lưu mô hình vào bộ nhớ, hỗ trợ HTTP Range cho phim. Với bản web được build từ nhánh này, Rust còn tổng hợp 46 bộ đệm PCM và tạo họa tiết sóng nước 256 × 256. JavaScript vẫn tạo dữ liệu khi tài nguyên Rust chưa sẵn sàng. Chưa có số đo FPS so sánh.

```powershell
cd desktop
cargo test --workspace --locked
# Cần Node.js, npm ci và people/monarch.glb từ LFS
cargo test --locked -p nocturne-core --test web_parity -- --ignored
```

Các bài đối chiếu dùng cùng mã JavaScript của game để kiểm tra từng byte mô hình, họa tiết và sai số tuyệt đối tối đa 0,00001 của mẫu âm thanh.

## Phân phối

Đọc [LICENSE](../LICENSE) và [LICENCE-NOTES.md](../LICENCE-NOTES.md). Cần có quyền của tác giả trước khi đưa mã game hoặc bản sửa đổi ra ngoài Patch, kể cả GitHub công khai. Giữ tệp riêng, dist, target và EXE ngoài Git và Git LFS.
