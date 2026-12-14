// ====================================
// Error Utilities
// ====================================

import 'dart:io';

import 'package:dio/dio.dart';

/// Parse nilai detik positif dari angka, string angka, atau HTTP-date RFC 7231
int? _parsePositiveSeconds(dynamic value) {
  if (value is num && value.isFinite && value > 0) {
    return value.ceil();
  }
  if (value is String) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) return null;
    final parsedNum = num.tryParse(trimmed);
    if (parsedNum != null && parsedNum.isFinite && parsedNum > 0) {
      return parsedNum.ceil();
    }
    try {
      final parsedDate = HttpDate.parse(trimmed);
      final deltaMs = parsedDate.difference(DateTime.now()).inMilliseconds;
      final deltaSeconds = (deltaMs / 1000).ceil();
      return deltaSeconds > 0 ? deltaSeconds : 1;
    } catch (_) {
      // Coba parse format ISO 8601 bila bukan HTTP-date
      final isoDate = DateTime.tryParse(trimmed);
      if (isoDate != null) {
        final deltaMs = isoDate.difference(DateTime.now()).inMilliseconds;
        final deltaSeconds = (deltaMs / 1000).ceil();
        return deltaSeconds > 0 ? deltaSeconds : null;
      }
    }
  }
  return null;
}

/// Memeriksa apakah error merupakan pembatasan laju (HTTP 429 / TOO_MANY_REQUESTS)
bool isRateLimitError(dynamic error) {
  if (error is! DioException) return false;
  final response = error.response;
  if (response == null) return false;
  if (response.statusCode == 429) return true;

  final data = response.data;
  if (data is Map) {
    final rawCode = data['code'] ?? data['errorCode'] ?? data['error'];
    if (rawCode?.toString().trim().toUpperCase() == 'TOO_MANY_REQUESTS') {
      return true;
    }
  }
  return false;
}

/// Mengekstrak sisa waktu tunggu (detik) dari response 429 (anti clock-skew)
int? extractRetryAfterSeconds(dynamic error, {int fallbackSeconds = 60}) {
  if (!isRateLimitError(error)) return null;
  final dioError = error as DioException;
  final response = dioError.response!;
  final data = response.data;

  // 1. Field JSON retryAfter (durasi relatif)
  if (data is Map) {
    final bodySeconds = _parsePositiveSeconds(data['retryAfter']);
    if (bodySeconds != null) return bodySeconds;
  }

  // 2. Header Retry-After (delta detik atau HTTP-date)
  final headers = response.headers;
  final retryAfterHeader = _parsePositiveSeconds(headers.value('retry-after'));
  if (retryAfterHeader != null) return retryAfterHeader;

  // 3. Header X-Retry-After (Better Auth)
  final xRetryAfter = _parsePositiveSeconds(headers.value('x-retry-after'));
  if (xRetryAfter != null) return xRetryAfter;

  // 4. Header RateLimit-Reset (hono-rate-limiter)
  final resetHeader = _parsePositiveSeconds(headers.value('ratelimit-reset'));
  if (resetHeader != null) return resetHeader;

  // 5. Fallback field JSON retryAt (ISO 8601)
  if (data is Map && data['retryAt'] != null) {
    final retryAtSeconds = _parsePositiveSeconds(data['retryAt']);
    if (retryAtSeconds != null) return retryAtSeconds;
  }

  // 6. Fallback default konservatif bila status memang 429
  return fallbackSeconds > 0 ? fallbackSeconds : 60;
}

/// Format sisa detik menjadi MM:SS atau HH:MM:SS
String formatRetryCountdown(int totalSeconds) {
  final safeSeconds = totalSeconds < 0 ? 0 : totalSeconds;
  final hours = safeSeconds ~/ 3600;
  final minutes = (safeSeconds % 3600) ~/ 60;
  final seconds = safeSeconds % 60;
  final mm = minutes.toString().padLeft(2, '0');
  final ss = seconds.toString().padLeft(2, '0');
  if (hours > 0) {
    final hh = hours.toString().padLeft(2, '0');
    return '$hh:$mm:$ss';
  }
  return '$mm:$ss';
}

/// Pesan fallback berdasarkan HTTP status code
String _httpStatusMessage(int statusCode) {
  return switch (statusCode) {
    400 => 'Permintaan tidak valid. Silakan periksa kembali data Anda.',
    401 => 'Sesi Anda telah berakhir. Silakan login kembali.',
    403 => 'Anda tidak memiliki akses untuk melakukan tindakan ini.',
    404 => 'Data yang diminta tidak ditemukan.',
    405 => 'Metode permintaan tidak didukung oleh server.',
    408 => 'Koneksi ke server timeout. Silakan coba lagi.',
    409 => 'Terjadi konflik data. Silakan coba lagi.',
    413 => 'Ukuran file terlalu besar untuk diunggah.',
    422 => 'Data yang dikirim tidak valid atau tidak lengkap.',
    429 => 'Terlalu banyak permintaan. Silakan tunggu beberapa saat.',
    >= 500 && < 600 => 'Server sedang mengalami gangguan. Silakan coba lagi nanti.',
    _ => 'Terjadi kesalahan pada server (Status: $statusCode).',
  };
}

final _upperSnakeCaseRegex = RegExp(r'^[A-Z0-9_]+$');

/// Memeriksa apakah pesan error mengandung istilah teknis/stacktrace internal
bool _isTechnicalMessage(String msg) {
  final cleanMsg = msg.toLowerCase();
  final technicalKeywords = [
    'sql',
    'postgres',
    'drizzle',
    'database',
    'syntax',
    'null pointer',
    'exception',
    'dioexception',
    'socketexception',
    'handshake',
    'typeerror',
    'type cast',
    'stacktrace',
    'prettify',
    '✖ ',
  ];

  return technicalKeywords.any((keyword) => cleanMsg.contains(keyword));
}

/// Terjemahan pesan/kode error standar Better Auth & backend ke Bahasa Indonesia
String? _translateKnownError({String? code, String? rawMessage}) {
  final normalizedCode = code?.trim().toUpperCase();
  switch (normalizedCode) {
    case 'INVALID_EMAIL_OR_PASSWORD':
    case 'INVALID_USERNAME_OR_PASSWORD':
      return 'Username/email atau password salah.';
    case 'INVALID_PASSWORD':
      return 'Password yang Anda masukkan salah.';
    case 'INVALID_OTP':
      return 'Kode OTP tidak valid atau sudah kedaluwarsa.';
    case 'OTP_EXPIRED':
      return 'Kode OTP sudah kedaluwarsa. Silakan minta ulang.';
    case 'USER_NOT_FOUND':
      return 'Akun pengguna tidak ditemukan.';
    case 'INVALID_SIGNATURE':
      return 'Tanda tangan keamanan perangkat tidak valid. Silakan login ulang.';
    case 'API_KEY_NOT_FOUND':
      return 'Kunci perangkat tidak ditemukan di server. Silakan login ulang.';
    case 'TOO_MANY_REQUESTS':
      return 'Terlalu banyak permintaan. Silakan tunggu beberapa saat.';
    case 'UNAUTHORIZED':
      return 'Sesi Anda telah berakhir. Silakan login kembali.';
    case 'FORBIDDEN':
      return 'Anda tidak memiliki akses untuk melakukan tindakan ini.';
  }

  if (rawMessage != null && rawMessage.isNotEmpty) {
    final lower = rawMessage.toLowerCase();
    if (lower.contains('invalid email or password') ||
        lower.contains('invalid username or password')) {
      return 'Username/email atau password salah.';
    }
    if (lower.contains('invalid password')) {
      return 'Password yang Anda masukkan salah.';
    }
    if (lower.contains('user not found')) {
      return 'Akun pengguna tidak ditemukan.';
    }
    if (lower.contains('invalid otp')) {
      return 'Kode OTP tidak valid.';
    }
    if (lower.contains('otp expired')) {
      return 'Kode OTP sudah kedaluwarsa.';
    }
    if (lower.contains('too many requests')) {
      return 'Terlalu banyak permintaan. Silakan tunggu beberapa saat.';
    }
  }

  return null;
}

/// Mengambil ringkasan pesan validasi dari `fieldErrors` & `formErrors` (zValidator)
String? _extractValidationDetails(Map<dynamic, dynamic> data) {
  final details = <String>[];

  final formErrors = data['formErrors'];
  if (formErrors is List) {
    for (final item in formErrors) {
      final text = item?.toString().trim() ?? '';
      if (text.isNotEmpty && !_isTechnicalMessage(text)) {
        details.add(text);
      }
    }
  }

  final fieldErrors = data['fieldErrors'];
  if (fieldErrors is Map) {
    for (final entry in fieldErrors.entries) {
      final value = entry.value;
      if (value is List) {
        for (final msg in value) {
          final text = msg?.toString().trim() ?? '';
          if (text.isNotEmpty && !_isTechnicalMessage(text)) {
            details.add(text);
          }
        }
      } else if (value != null) {
        final text = value.toString().trim();
        if (text.isNotEmpty && !_isTechnicalMessage(text)) {
          details.add(text);
        }
      }
    }
  }

  if (details.isEmpty) return null;
  return details.toSet().join('; ');
}

/// Mendapatkan pesan error yang ramah untuk user (end-user friendly) dalam Bahasa Indonesia
String getErrorMessage(dynamic error) {
  if (error == null) return 'Terjadi kesalahan yang tidak diketahui.';

  if (error is DioException) {
    if (isRateLimitError(error)) {
      final retrySeconds = extractRetryAfterSeconds(error);
      if (retrySeconds != null) {
        final formatted = formatRetryCountdown(retrySeconds);
        return 'Terlalu banyak percobaan. Silakan coba lagi dalam $formatted.';
      }
    }

    if (error.response != null) {
      final statusCode = error.response!.statusCode;
      final data = error.response!.data;

      if (data is Map) {
        final rawCode = data['errorCode'] ??
            data['code'] ??
            (data['error'] is String &&
                    _upperSnakeCaseRegex.hasMatch(data['error'] as String)
                ? data['error']
                : null);
        final errorCode = rawCode?.toString();
        final rawMessage = data['message']?.toString().trim();

        // 1. Cek rincian validasi fieldErrors/formErrors dari zValidator
        final validationDetails = _extractValidationDetails(data);
        if (validationDetails != null) {
          return validationDetails;
        }

        // 2. Cek mapping errorCode atau pesan standar Better Auth
        final mapped = _translateKnownError(
          code: errorCode,
          rawMessage: rawMessage,
        );
        if (mapped != null) {
          return mapped;
        }

        // 3. Gunakan message dari server jika ramah pengguna
        if (rawMessage != null &&
            rawMessage.isNotEmpty &&
            !_isTechnicalMessage(rawMessage)) {
          return rawMessage;
        }

        // 4. Fallback `error` hanya jika bukan kode UPPER_SNAKE_CASE atau prettifyError
        final rawError = data['error']?.toString().trim();
        if (rawError != null &&
            rawError.isNotEmpty &&
            !_upperSnakeCaseRegex.hasMatch(rawError) &&
            !_isTechnicalMessage(rawError)) {
          return rawError;
        }
      } else if (data is String &&
          data.trim().isNotEmpty &&
          !_isTechnicalMessage(data)) {
        return data.trim();
      }

      if (statusCode != null) {
        return _httpStatusMessage(statusCode);
      }
    }

    // Fallback berdasarkan tipe DioException
    switch (error.type) {
      case DioExceptionType.connectionTimeout:
        return 'Tidak dapat menjangkau server (timeout). Pastikan server aktif dan alamat API sesuai.';
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return 'Koneksi ke server lambat. Silakan periksa koneksi internet Anda dan coba lagi.';
      case DioExceptionType.connectionError:
        return 'Tidak dapat terhubung ke server. Silakan periksa koneksi internet Anda.';
      case DioExceptionType.cancel:
        return 'Permintaan dibatalkan.';
      default:
        break;
    }

    return 'Terjadi masalah jaringan. Pastikan perangkat Anda terhubung ke internet.';
  }

  // Handle Exception standard
  if (error is Exception) {
    final msg = error.toString().replaceFirst('Exception: ', '').trim();
    if (msg.isEmpty) {
      return 'Terjadi kesalahan pada sistem.';
    }
    if (_isTechnicalMessage(msg)) {
      return 'Terjadi kesalahan sistem. Silakan coba lagi.';
    }
    return msg;
  }

  // Handle Error standard (sistem/runtime)
  if (error is Error) {
    return 'Terjadi kesalahan sistem. Silakan hubungi admin atau coba beberapa saat lagi.';
  }

  // Handle String
  if (error is String) {
    final trimmed = error.trim();
    if (_isTechnicalMessage(trimmed)) {
      return 'Terjadi kesalahan sistem.';
    }
    return trimmed.isNotEmpty ? trimmed : 'Terjadi kesalahan yang tidak diketahui.';
  }

  return 'Terjadi kesalahan. Silakan coba lagi.';
}

