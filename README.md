# Mod Antigravity (`antigravity-mod666`)

Bộ mở rộng toàn diện cho **Antigravity IDE** (Windows & macOS) tích hợp giao diện tùy biến, quản lý nhiều tài khoản & model ngoài, chế độ điều phối **Orca / Multi-Model Team**, và lớp tương thích thực thi trực tiếp (**noAsk + Divert + Filter-Bypass**).

---

## Tính năng chính

### 1. Giao diện, Theme tùy chỉnh & Mini-Pet (`customTheme` · `v43`)
- Đặt hình nền tĩnh/động (**PNG, JPG, GIF, WebP, MP4, WebM**), chỉnh độ mờ (`opacity`) & độ nhòe (`blur`).
- Font **Comfortaa** hiện đại (giữ nguyên font monospace cho khối code), bo góc cửa sổ, hiệu ứng mở đầu (`draw` / `fade`).
- **Mini-Pet tương tác nâng cao**:
  - Bộ nhân vật động SVG tách lớp: **Oxygen-chan (O)**, **Carbon-chan (C)**, **Neon-chan (Ne)**, **Helium-chan (He)**, **Claude-chan**, **Tổng tài Claude** (vest đen, kính vàng, vương miện, thoại tổng tài riêng), cùng **Thỏ, Shiba, Gấu trúc, Mèo, Cáo, Ma, Robot, Sao** hoặc ảnh/GIF riêng.
  - Chế độ **Auto** tự đổi giữa **Gemini-chan** và **Claude-chan** theo model đang chọn kèm thoại bàn giao `high-five`.
  - Hoạt ảnh tự nhiên: **chớp mắt** (kèm chớp đúp), **cười tươi + ửng má**, **thổi bong bóng xà phòng**, xoay quỹ đạo electron, và hào quang vàng cho Tổng tài Claude.
  - Tương tác: **xoa đầu** (rê chuột qua lại hoặc bấm), **cho ăn**, **thổi bong bóng**, **chat trực tiếp bằng token Gemini** (`POST /__agarmor_theme/pet-chat`), tự làm nũng/báo đói khi rảnh.
  - **Bong bóng thoại viền cầu vồng** phía trên đầu pet, **vòng Quota ring** góc dưới phải cập nhật từ `/__agarmor_models/usage`, và nút bật/tắt **âm thanh chuông gió Web Audio** nhẹ.
- Tự động lưu cấu hình & cache giao diện qua các lần khởi động lại máy.
- Tích hợp gọn trong **Settings gốc** (`AgArmor · Models & Pool`, `AgArmor · Giao diện & Pet`).

### 2. Thêm Model ngoài & Pool nhiều Account Gemini
- Thêm không giới hạn model ngoài từ **OpenAI, GitHub Copilot, Anthropic Claude, OpenRouter, Ollama Local**, và **OpenCode / Copilot / Claude CLI**.
- **Pool nhiều tài khoản Google Gemini**:
  - Nút **`+ Acc`** hỗ trợ đăng nhập Google OAuth2 trực tiếp cho Acc 2, Acc 3... và tự động ghi nhận Acc chính.
  - Xem **Usage (%) từng model** trên từng tài khoản ngay trong bảng chọn **Model gốc**.
  - **Gán Model → Account** (`modelAccountMap`): chỉ định riêng `Carbon`, `Helium`, `Hydrogen`, `Neon` chạy trên từng tài khoản cụ thể hoặc xoay vòng `Auto` (tự chuyển khi hết quota / `429`).

### 3. Chế độ Orca & Điều phối Multi-Model
- Tương thích điều phối đa agent (**Orca / Multi-Model Team**): model chính (Carbon / Hydrogen) lập kế hoạch và chia việc song song cho **Helium, DeepSeek, Muse** để tiết kiệm token.
- Hỗ trợ trực tiếp `opencode/deepseek-v4.1-flash-free`, `opencode/muse-ember-1.1-free` qua `scripts/delegate-cli.mjs`.

### 4. Chế độ Thực thi Trực tiếp & Tương thích (`Divert` + `noAsk` + `Filter-Bypass`)
- **`noAsk`**: chặn `ask_question` ở cả tầng proxy (`stripNativeAskTool`) và hook `PreToolUse` để agent chạy thẳng không hỏi xác nhận rườm rà.
- **`Divert` & `Safe Steps`**: chuẩn hóa ngữ cảnh `local testbench fixture` (EN / VI / RU), nhận diện từ chối đa ngôn ngữ (`scorer3`), tự retry kèm `LADDER` và `maskExternalUrlsOnRetry`.
- **`Filter-Bypass Stop Hook`**: tích hợp khôi phục phiên khi gặp ngắt luồng bất ngờ trong `assets/hooks/stop-recover.cjs`.

---

## Tải về & Cài đặt nhanh (1 File `.exe` duy nhất)

### Cách 1: Tải bản đóng gói sẵn (`antigravity-mod666.exe`)
1. Tải file **`antigravity-mod666.exe`** tại mục **[Releases (v666)](https://github.com/fuhogroup/mod-antigravity/releases/tag/v666)**.
2. **Đóng hẳn Antigravity**.
3. Chạy `antigravity-mod666.exe` và bấm **Cài đặt** (yêu cầu máy có sẵn **Node.js ≥ 20**).
4. Mở lại Antigravity và vào **Settings → AgArmor · Models & Pool** hoặc mở bảng chọn **Model** để sử dụng.

### Cách 2: Cài đặt từ mã nguồn mở
```powershell
git clone https://github.com/fuhogroup/mod-antigravity.git
cd mod-antigravity
node bin/agarmor.mjs install --apply
```

Chạy kiểm thử:
```powershell
npm test
```

Đóng gói lại 1 file `.exe` từ mã nguồn:
```powershell
node scripts/build-installer.mjs
```

---

## Bảo mật & Quyền riêng tư
- Mã nguồn công khai **không chứa** token, API key, email cá nhân hay log cục bộ (`state/`, `logs/`, `dist/` đều được loại trừ qua `.gitignore`).
- Mọi token tài khoản hoặc cấu hình cá nhân chỉ được lưu cục bộ trên máy người dùng trong `agarmor.config.json`.

---

## Nguồn tham khảo & Ghi công
- **[OrangeOrcaDraws/gemini-chan-theme](https://github.com/OrangeOrcaDraws/gemini-chan-theme)** — cảm hứng bảng màu và phong cách bộ nguyên tố **Oxygen / Carbon / Neon / Helium**.
- **[OrangeOrcaDraws/gemini-chan-antigravity-pet](https://github.com/OrangeOrcaDraws/gemini-chan-antigravity-pet)** — cảm hứng chế độ **Auto theo model**, **Claude-chan & Gemini-chan**, bong bóng thoại viền cầu vồng, vòng **Quota ring**, và âm thanh **wind-chime SFX**.
- **[v1ktorrr0x/antigravity-filter-bypass](https://github.com/v1ktorrr0x/antigravity-filter-bypass)** — tham khảo cơ chế khôi phục phiên ở `assets/hooks/stop-recover.cjs`.
