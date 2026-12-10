# Batch 1 — Trạng thái đối chiếu (chưa áp dụng)

**Kết luận:** Chưa đủ điều kiện cập nhật catalog.

- PDF gốc đã được đọc bằng `pdfplumber` theo cấu trúc bảng (Trade name / Pest-Crop / Applicant).
- Tuy nhiên, 200 bản ghi đầu tiên của nhóm “không có URL” trong catalog hiện bị trích xuất lệch: nhiều bản ghi chỉ còn hàm lượng/công thức, ví dụ `3.6EC, 10WP`, `3.6EC, 5WG`, thay vì tên thương phẩm đầy đủ.
- Vì vậy không thể khóa chính xác theo `tên thương phẩm + hàm lượng`; nếu gán theo hoạt chất hoặc theo thứ tự sẽ có nguy cơ trộn dữ liệu.
- Bản JSON kèm theo chỉ là kết quả trích xuất thử để kiểm tra, **không được dùng để cập nhật website**.

## Phương án đúng
1. Sửa bước dựng catalog mới để giữ `trade_name` đầy đủ từ cột TÊN THƯƠNG PHẨM.
2. Với sản phẩm nhiều công thức, tách theo nhãn trong ô đối tượng (`3.6EC:`, `10WP:`...).
3. Chỉ ghi `registered` khi tên thương phẩm + công thức khớp duy nhất trong PDF.
4. Kiểm tra các sản phẩm đa công thức trước khi merge.

## Kết quả kiểm tra PDF
- PDF gốc: 388 trang.
- Dùng trích xuất theo đường kẻ bảng, không dùng `phuluc1.txt` để ghép xuyên dòng.
- Trong 200 bản ghi catalog đầu tiên, chỉ 35 tên khớp trực tiếp với tên thương phẩm trong PDF; đây là bằng chứng nhóm catalog hiện tại cần dựng lại khóa tên trước khi cập nhật registered.

**Không có thay đổi nào được áp dụng vào catalog hoặc push lên web.**