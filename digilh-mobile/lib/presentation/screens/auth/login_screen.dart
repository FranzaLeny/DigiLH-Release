// ====================================
// Login Screen — Better Auth Username + Password
// ====================================

import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:package_info_plus/package_info_plus.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/utils/error_utils.dart';
import '../../../services/auth_service.dart';
import 'widgets/login_form_card.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with WidgetsBindingObserver {
  final _usernameController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _loading = false;
  String _appVersion = '';
  DateTime? _rateLimitUntil;
  int _retryAfterSeconds = 0;
  Timer? _rateLimitTimer;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _loadVersion();
  }

  Future<void> _loadVersion() async {
    final info = await PackageInfo.fromPlatform();
    if (mounted) {
      setState(() {
        _appVersion = info.version;
      });
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && _rateLimitUntil != null) {
      _syncRateLimitCountdown();
    }
  }

  void _startRateLimitCountdown(int seconds) {
    final safeSeconds = seconds > 0 ? seconds : 60;
    _rateLimitTimer?.cancel();
    final until = DateTime.now().add(Duration(seconds: safeSeconds));
    setState(() {
      _rateLimitUntil = until;
      _retryAfterSeconds = safeSeconds;
    });
    _rateLimitTimer = Timer.periodic(
      const Duration(seconds: 1),
      (_) => _syncRateLimitCountdown(),
    );
  }

  void _syncRateLimitCountdown() {
    final until = _rateLimitUntil;
    if (until == null) return;
    final diffMs = until.difference(DateTime.now()).inMilliseconds;
    final remaining = diffMs <= 0 ? 0 : (diffMs / 1000).ceil();
    if (!mounted) return;
    if (remaining <= 0) {
      _rateLimitTimer?.cancel();
      _rateLimitTimer = null;
      setState(() {
        _rateLimitUntil = null;
        _retryAfterSeconds = 0;
      });
    } else if (remaining != _retryAfterSeconds) {
      setState(() {
        _retryAfterSeconds = remaining;
      });
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _rateLimitTimer?.cancel();
    _usernameController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _handleLogin() async {
    if (_retryAfterSeconds > 0) return;

    final username = _usernameController.text.trim();
    final password = _passwordController.text.trim();

    if (username.isEmpty || password.isEmpty) {
      _showError('Email/Username dan password wajib diisi');
      return;
    }

    setState(() => _loading = true);
    try {
      await AuthService.login(username, password);
      if (mounted) {
        context.go('/presensi');
      }
    } catch (err) {
      if (mounted && isRateLimitError(err)) {
        final retrySeconds = extractRetryAfterSeconds(err) ?? 60;
        _startRateLimitCountdown(retrySeconds);
      }
      final msg = getErrorMessage(err);
      if (mounted) {
        _showError(
          msg.isNotEmpty
              ? msg
              : 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showError(String message) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Login Gagal'),
        content: Text(message),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: AppColors.loginGradient,
          ),
        ),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  // ── Header ──────────────────────────────────────
                  Container(
                    width: 80,
                    height: 80,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.1),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(24),
                      child: Image.asset(
                        'assets/icon.png',
                        width: 80,
                        height: 80,
                        fit: BoxFit.cover,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    'DigiLH',
                    style: TextStyle(
                      fontSize: 28,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                      letterSpacing: 0.5,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Sistem Presensi Digital\nDinas Lingkungan Hidup',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.white.withValues(alpha: 0.6),
                      height: 1.4,
                    ),
                  ),
                  const SizedBox(height: 32),

                  // ── Form Card ───────────────────────────────────
                  LoginFormCard(
                    loading: _loading,
                    retryAfterSeconds: _retryAfterSeconds,
                    rateLimitUntil: _rateLimitUntil,
                    usernameController: _usernameController,
                    passwordController: _passwordController,
                    onLogin: _handleLogin,
                  ),
                  const SizedBox(height: 16),
                  
                  // ── Lupa Password Link ──────────────────────────
                  TextButton(
                    onPressed: () => context.push('/lupa-password'),
                    child: const Text(
                      'Lupa Password?',
                      style: TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // ── Footer ──────────────────────────────────────
                  Text(
                    _appVersion.isEmpty ? 'DigiLH' : 'DigiLH v$_appVersion',
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.white.withValues(alpha: 0.3),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
