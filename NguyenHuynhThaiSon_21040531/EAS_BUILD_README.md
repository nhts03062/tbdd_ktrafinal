# Hướng dẫn EAS Build Preview

## Bước 1: Cài đặt EAS CLI

```bash
npm install -g eas-cli
```

## Bước 2: Đăng nhập Expo

```bash
eas login
```

## Bước 3: Cấu hình EAS

```bash
eas build:configure
```

## Bước 4: Tạo Preview Build

```bash
# Android Preview
eas build --platform android --profile preview

# iOS Preview (cần Apple Developer account)
eas build --platform ios --profile preview
```

## Bước 5: Lấy link preview

Sau khi build hoàn tất, EAS sẽ cung cấp link download. Copy link đó vào file `EAS_PREVIEW_LINK.txt`

## Lưu ý:

- Preview build sẽ tạo file APK (Android) hoặc IPA (iOS) để test
- Link preview sẽ có dạng: https://expo.dev/accounts/[username]/builds/[build-id]
- File APK/IPA có thể tải về và cài đặt trực tiếp trên thiết bị

## Preview Link:

(Link sẽ được cập nhật sau khi build xong)
