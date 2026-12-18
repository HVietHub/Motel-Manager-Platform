# HouseSea — Báo cáo kiểm tra bảo mật và xử lý sự cố lộ dữ liệu

**Ngày kiểm tra** 18/12/2026 · **Mốc mã nguồn** main, e8766bc · **Phân loại** Bản tóm tắt công khai

## 1. Kết luận

Rủi ro cần xử lý trước tiên là thông tin xác thực từng xuất hiện trong kho Git công khai. Nhóm đã làm sạch lịch sử ba nhánh, nhưng chưa có bằng chứng thu hồi toàn bộ thông tin cũ. Không có đủ dữ liệu để kết luận đã xảy ra truy cập trái phép.

Đợt này gồm rà soát sự cố Git và kiểm thử phòng thủ cục bộ. Đây không phải kết quả pentest động trên hệ thống production. Tám bài kiểm thử đạt chỉ chứng minh các điều kiện nêu ở mục 4.

## 2. Phạm vi và phương pháp

- Đối chiếu kết quả rà soát Git trước và sau khi viết lại lịch sử của main, Dev-V và devT. Không đưa bí mật, đường dẫn cá nhân hay mã commit chứa dữ liệu cũ vào báo cáo.
- Kiểm tra quy tắc bỏ qua file, mẫu biến môi trường, hàm kiểm tra mật khẩu và điều kiện chạy script khởi tạo dữ liệu.
- Chạy mã TypeScript đã chuyển đổi trong môi trường kiểm thử với Prisma giả lập. Không kết nối cơ sở dữ liệu, không gửi email, không tạo thanh toán và không gửi yêu cầu thử khai thác đến website.
- Chưa đánh giá phân quyền trên API, cách ly dữ liệu giữa chủ trọ, phiên đăng nhập thực tế, cấu hình Supabase, webhook PayOS hoặc an toàn của thư viện bên thứ ba. Không chấm điểm CVSS khi chưa đủ bằng chứng.

## 3. Phát hiện và cách xử lý

### HS-01 · Ưu tiên khẩn cấp · Thông tin xác thực từng công khai

**Bằng chứng.** Lần rà soát Git trước ghi nhận file môi trường trong lịch sử và giá trị cấu hình trong hướng dẫn triển khai. Một số giá trị kết nối PostgreSQL, NextAuth, Supabase và SMTP trùng với cấu hình cục bộ. Không xác nhận được mức độ trùng khớp với production.

**Tác động.** Nếu còn hiệu lực, thông tin này có thể cho phép sử dụng trái phép các dịch vụ tương ứng. Việc xóa khỏi nhánh hiện hành không thu hồi quyền đã cấp.

**Đã làm.** Viết lại ba nhánh, thay tài liệu triển khai và tách mật khẩu mẫu khỏi mã nguồn. Kiểm tra trước đó vẫn truy xuất được metadata commit cũ qua mã định danh sau khi viết lại lịch sử.

**Điều kiện đóng.** Chủ dịch vụ ghi nhận thời điểm thu hồi từng khóa, cập nhật các môi trường liên quan, triển khai lại và kiểm tra hoạt động hợp lệ. Đánh giá việc vô hiệu hóa phiên cũ, đổi mật khẩu các tài khoản mẫu còn sử dụng và rà nhật ký từ thời điểm lộ. Chỉ lưu mã tham chiếu sự kiện, không lưu giá trị mới trong báo cáo.

### HS-02 · Ưu tiên cao · Bản sao cơ sở dữ liệu trong lịch sử

**Bằng chứng.** Một bản SQLite cũ có 5 bản ghi người dùng, 1 hợp đồng và 1 hóa đơn. Chưa xác định dữ liệu thật hay mẫu. File test.db được kiểm tra riêng có 0 người dùng.

**Đã làm.** Loại file cơ sở dữ liệu khỏi lịch sử các nhánh, kiểm tra quy tắc Git và chuẩn bị bản nháp yêu cầu hỗ trợ. Chưa gửi yêu cầu.

**Điều kiện đóng.** Xác định nguồn dữ liệu, đánh giá phạm vi ảnh hưởng và ghi nhận phản hồi của GitHub về dữ liệu còn lưu. Với dữ liệu không thể thu hồi, thực hiện theo [hướng dẫn của GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Không thể đảm bảo xóa các bản sao do bên thứ ba nắm giữ.

### HS-03 · Ưu tiên thấp · Đường dẫn cá nhân trong mã tự sinh

**Bằng chứng.** Các file Prisma tự sinh từng chứa đường dẫn Windows của người phát triển. Điều này làm lộ thông tin môi trường làm việc, chưa chứng minh có quyền truy cập máy.

**Đã làm.** Loại thư mục phụ thuộc và cấu hình trình soạn thảo khỏi lịch sử được công bố lại. Tiếp tục kiểm tra danh sách file trước mỗi lần đẩy mã.

## 4. Kết quả kiểm thử có thể chạy lại

Từ thư mục gốc có sẵn Node.js và TypeScript, chạy:

```sh
node --test tests/security.test.cjs
```

| Mã | Điều kiện | Kết quả quan sát |
|---|---|---|
| T01 | 5 đường dẫn cấu hình riêng, dữ liệu và script quản trị | Git bỏ qua, không nằm trong index |
| T02 | Mẫu .env.example trong index | Chỉ có giá trị trống hoặc mặc định được phép |
| T03 | Hàm validatePassword | Từ chối 6 mẫu thiếu điều kiện, chấp nhận 1 mẫu đủ điều kiện |
| T04 | Chưa bật quyền seed | Dừng trước truy cập dữ liệu |
| T05 | NODE_ENV là production | Dừng trước truy cập dữ liệu |
| T06 | Có cờ Vercel | Dừng trước truy cập dữ liệu |
| T07 | Máy chủ dữ liệu ngoài máy cục bộ | Dừng trước truy cập dữ liệu |
| T08 | Chưa cấu hình mật khẩu mẫu đầu tiên | Dừng trước truy cập dữ liệu |

**Kết quả** 8 đạt, 0 lỗi, 0 bỏ qua. T02 chỉ kiểm tra mẫu cấu hình. T03 chỉ kiểm tra hàm độc lập, chưa chứng minh mọi luồng đăng ký và đặt lại mật khẩu đều sử dụng hàm này. T04–T08 sử dụng đối tượng giả, không chạy thao tác xóa dữ liệu thật.

## 5. Kế hoạch xác minh tiếp theo

| Phụ trách đề xuất | Công việc | Bằng chứng nghiệm thu |
|---|---|---|
| Quản trị dịch vụ | Hoàn tất HS-01 và HS-02 trước khi đóng sự cố | Nhật ký thu hồi, trạng thái triển khai, phản hồi hỗ trợ |
| Nhóm phát triển | Đưa lệnh kiểm thử vào CI và kiểm tra bí mật trước khi hợp nhất | Kết quả CI gắn với commit |
| Nhóm QA | Chuẩn bị môi trường riêng với dữ liệu giả và ma trận quyền của quản trị viên, chủ trọ, người thuê | Kỳ vọng và kết quả cho từng vai trò, không dùng thông tin khách thật |
| Chủ dự án | Xác định phạm vi, thời gian và điều kiện dừng cho đợt đánh giá động độc lập | Phạm vi được duyệt và kế hoạch khôi phục |

Báo cáo này không phải chứng nhận an toàn cho toàn bộ ứng dụng.
