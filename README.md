# Thầy Năm Chỉ

Ứng dụng tiếng Việt gồm xem chỉ tay, xem tướng mặt, bói ngày–tháng–năm, bói theo yêu cầu, Tiểu Lục Nhâm, xem ngày tốt, hồ sơ và lịch sử.

Bản này chạy độc lập, không cần máy chủ riêng:

- **Web/PWA:** GitHub Pages tại `https://heodia.github.io/ThayNamChi/` sau khi repo `Heodia/ThayNamChi` được tạo, đẩy code và bật Pages bằng GitHub Actions.
- **PC Windows:** bộ cài Electron NSIS, MSI và Portable, phát hành qua GitHub Releases kèm `latest.yml` cho cập nhật tự động.
- **Android:** APK Capacitor cho Samsung Galaxy M51 trở lên, Android 10+ (`minSdk 29`), kiến trúc `arm64-v8a`.

## Gemini API key

Mỗi người tự nhập Gemini API key của mình trong **Cài đặt → Gemini API key của bạn**. Ứng dụng không chứa key mặc định và không gửi key qua máy chủ của Thầy Năm Chỉ.

- Lấy hoặc tạo key tại <https://aistudio.google.com/apikey>.
- Web/Android: key chỉ lưu trong bộ nhớ cục bộ của thiết bị/trình duyệt.
- PC Windows: key được lưu mã hóa bằng `safeStorage` của Electron/hệ điều hành.
- Không đặt key vào mã nguồn, `.env`, GitHub Secrets của bản phát hành hay file cài.
- Hồ sơ, lịch sử và key lưu riêng trên từng thiết bị, không tự đồng bộ giữa Web, PC và Android.

Các mục không cần AI như Tiểu Lục Nhâm, xem ngày tốt, hồ sơ và lịch sử vẫn dùng được khi chưa nhập key. Các mục AI sẽ báo rõ cần nhập key trong Cài đặt.

## Cài đặt và sử dụng

### Web/PWA

1. Mở `https://heodia.github.io/ThayNamChi/`.
2. Vào **Cài đặt**, dán Gemini API key và bấm **Lưu key**.
3. Trên điện thoại, có thể chọn **Thêm vào Màn hình chính** để dùng như ứng dụng.

### PC Windows

1. Tải bản **Setup** trong GitHub Releases; đây là bản nên dùng để nhận cập nhật tự động. MSI và Portable là lựa chọn thay thế.
2. Nếu Windows SmartScreen cảnh báo vì bộ cài chưa ký số, chọn **More info → Run anyway** chỉ khi file tải đúng từ repo phát hành.
3. Mở ứng dụng, vào **Cài đặt** và nhập Gemini API key.

### Android Samsung Galaxy M51 trở lên

1. Tải file `ThayNamChi-Android-<phiên-bản>.apk` trong GitHub Releases.
2. Mở file APK và cho phép cài từ trình duyệt/trình quản lý file nếu Android hỏi.
3. Mở ứng dụng, vào **Cài đặt** và nhập Gemini API key.
4. Khi xem chỉ tay/tướng mặt, chọn ảnh từ thư viện hoặc chụp bằng ứng dụng camera của điện thoại rồi chọn ảnh đó.

Để cập nhật Android ổn định lâu dài, nên cấu hình khóa ký phát hành cố định trong GitHub Secrets. Nếu chưa có, workflow tạo APK debug của CI; APK vẫn cài được nhưng khóa debug có thể thay đổi giữa các môi trường build.

## Chạy và đóng gói khi phát triển

Yêu cầu Node.js 22 trở lên.

```bash
npm ci
npm run dev
npm run lint
```

Build từng nền tảng:

```bash
# Web GitHub Pages, base /ThayNamChi/
npm run build:pages

# Web cho Android + đồng bộ Capacitor
npm run cap:sync

# Electron Windows (chạy trên Windows hoặc CI windows-2022)
npm run dist:win
```

`VITE_WEB_APP_URL` chỉ dùng để đổi link Web công khai trong mã QR kết nối điện thoại; đây không phải bí mật. Xem `.env.example`.

## GitHub Actions

Khi đẩy lên nhánh `main` hoặc chạy thủ công:

- `deploy-web.yml`: typecheck, build và deploy GitHub Pages.
- `release-windows.yml`: tăng phiên bản patch từ tag `vX.Y.Z`, build NSIS/MSI/Portable và publish GitHub Release kèm `latest.yml`.
- `build-android.yml`: cài Android SDK 36, đồng bộ Capacitor, build APK và publish release `android-vX.Y.Z`.

Android dùng các GitHub Secrets tùy chọn sau nếu muốn ký phát hành cố định:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Không commit keystore hoặc mật khẩu vào repo.
