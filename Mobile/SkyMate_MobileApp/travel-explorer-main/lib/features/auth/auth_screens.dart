import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/router/routes.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/scene_art.dart';
import '../../domain/entities/geography.dart';
import '../backend/skymate_api_client.dart';
import '../backend/skymate_session.dart';
import 'google_auth_service.dart';

class AuthWelcomeScreen extends StatelessWidget {
  const AuthWelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: Column(
        children: [
          Expanded(
            child: Stack(
              fit: StackFit.expand,
              children: [
                const SceneArt(
                  theme: SceneTheme.mountains,
                  seed: 'travel-explorer-auth',
                ),
                DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [
                        AppColors.deepTeal.withValues(alpha: 0.1),
                        AppColors.deepTeal.withValues(alpha: 0.88),
                      ],
                    ),
                  ),
                ),
                Positioned(
                  top: top + AppSpace.sm,
                  left: AppSpace.gutter,
                  right: AppSpace.gutter,
                  child: Row(
                    children: [
                      Image.asset(
                        'assets/branding/splash_logo.png',
                        width: 48,
                        height: 48,
                        fit: BoxFit.contain,
                      ),
                      const SizedBox(width: AppSpace.sm),
                      Text(
                        'Travel Explorer',
                        style: context.text.titleLarge?.copyWith(
                          color: Colors.white,
                        ),
                      ),
                    ],
                  ),
                ),
                Positioned(
                  left: AppSpace.gutter,
                  right: AppSpace.gutter,
                  bottom: AppSpace.xl,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Your next story\nstarts here.',
                        style: context.text.displaySmall?.copyWith(
                          color: Colors.white,
                          height: 1.08,
                        ),
                      ),
                      const SizedBox(height: AppSpace.sm),
                      Text(
                        'Sign in to your account, or keep exploring as a guest.',
                        style: context.text.bodyLarge?.copyWith(
                          color: Colors.white.withValues(alpha: 0.9),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpace.gutter,
                AppSpace.xl,
                AppSpace.gutter,
                AppSpace.md,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  FilledButton(
                    onPressed: () => context.go(Routes.authRegister),
                    child: const Text('Create account'),
                  ),
                  const SizedBox(height: AppSpace.sm),
                  OutlinedButton(
                    onPressed: () => context.go(Routes.authLogin),
                    child: const Text('Sign in'),
                  ),
                  const SizedBox(height: AppSpace.xs),
                  TextButton(
                    onPressed: () => context.go(Routes.home),
                    child: const Text('Continue as guest'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _googleAuth = GoogleAuthService();
  bool _loading = false;
  bool _googleLoading = false;
  bool _obscurePassword = true;
  bool _needsEmailConfirmation = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_loading || _googleLoading || !_formKey.currentState!.validate()) {
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
      _needsEmailConfirmation = false;
    });
    try {
      await ref
          .read(skyMateAccountProvider.notifier)
          .signIn(email: _email.text.trim(), password: _password.text);
      if (mounted) context.go(Routes.home);
    } catch (error) {
      debugPrint('SkyMate sign-in failed: $error');
      if (mounted) {
        setState(() {
          _loading = false;
          _error = _authError(error);
          _needsEmailConfirmation =
              error is SkyMateApiException &&
              error.statusCode == 403 &&
              error.message == 'Confirm your email address before signing in.';
        });
      }
    }
  }

  Future<void> _signInWithGoogle() async {
    setState(() {
      _googleLoading = true;
      _error = null;
      _needsEmailConfirmation = false;
    });
    try {
      final idToken = await _googleAuth.authenticate();
      if (!mounted) return;
      await ref.read(skyMateAccountProvider.notifier).signInWithGoogle(idToken);
      if (mounted) context.go(Routes.home);
    } catch (error) {
      debugPrint('Google sign-in failed: $error');
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(_authError(error))));
      }
    } finally {
      if (mounted) setState(() => _googleLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return _AuthPage(
      title: 'Welcome back',
      subtitle: 'Sign in to continue to your account.',
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_error != null) _ErrorMessage(_error!),
            if (_needsEmailConfirmation)
              TextButton(
                onPressed: () =>
                    context.push(_confirmationLocation(_email.text.trim())),
                child: const Text('Resend confirmation link'),
              ),
            TextFormField(
              controller: _email,
              keyboardType: TextInputType.emailAddress,
              autofillHints: const [AutofillHints.email],
              textInputAction: TextInputAction.next,
              decoration: const InputDecoration(
                labelText: 'Email',
                prefixIcon: Icon(Icons.email_outlined),
              ),
              validator: _validateEmail,
            ),
            const SizedBox(height: AppSpace.md),
            TextFormField(
              controller: _password,
              obscureText: _obscurePassword,
              autofillHints: const [AutofillHints.password],
              textInputAction: TextInputAction.done,
              onFieldSubmitted: (_) => _submit(),
              decoration: InputDecoration(
                labelText: 'Password',
                prefixIcon: const Icon(Icons.lock_outline_rounded),
                suffixIcon: IconButton(
                  tooltip: _obscurePassword ? 'Show password' : 'Hide password',
                  onPressed: () =>
                      setState(() => _obscurePassword = !_obscurePassword),
                  icon: Icon(
                    _obscurePassword
                        ? Icons.visibility_outlined
                        : Icons.visibility_off_outlined,
                  ),
                ),
              ),
              validator: _validateRequired,
            ),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(
                onPressed: () => context.push(Routes.authForgotPassword),
                child: const Text('Forgot password?'),
              ),
            ),
            FilledButton(
              onPressed: _loading || _googleLoading ? null : _submit,
              child: _loading ? const _ButtonProgress() : const Text('Sign in'),
            ),
            if (_googleAuth.isAvailable) ...[
              const SizedBox(height: AppSpace.md),
              Row(
                children: [
                  const Expanded(child: Divider()),
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AppSpace.md,
                    ),
                    child: Text(
                      'OR',
                      style: Theme.of(context).textTheme.labelMedium?.copyWith(
                        color: Theme.of(context).colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ),
                  const Expanded(child: Divider()),
                ],
              ),
              const SizedBox(height: AppSpace.md),
              OutlinedButton.icon(
                onPressed: _loading || _googleLoading
                    ? null
                    : _signInWithGoogle,
                icon: _googleLoading
                    ? const _ButtonProgress()
                    : const Icon(Icons.account_circle_outlined),
                label: Text(
                  _googleLoading
                      ? 'Connecting to Google...'
                      : 'Continue with Google',
                ),
              ),
            ],
            const SizedBox(height: AppSpace.sm),
            TextButton(
              onPressed: () => context.go(Routes.authRegister),
              child: const Text('New here? Create an account'),
            ),
          ],
        ),
      ),
    );
  }
}

class SkyMateAccountScreen extends ConsumerStatefulWidget {
  const SkyMateAccountScreen({super.key});

  @override
  ConsumerState<SkyMateAccountScreen> createState() =>
      _SkyMateAccountScreenState();
}

enum _AccountAction { signOut, deleteAccount }

class _SkyMateAccountScreenState extends ConsumerState<SkyMateAccountScreen> {
  final _googleAuth = GoogleAuthService();
  _AccountAction? _action;
  String? _error;

  Future<void> _runAccountAction(
    _AccountAction action,
    Future<void> Function() run,
  ) async {
    setState(() {
      _action = action;
      _error = null;
    });
    try {
      await run();
      if (!mounted) return;
      if (action == _AccountAction.deleteAccount) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('SkyMate account deleted.')),
        );
      }
      context.go(Routes.profile);
    } catch (error) {
      if (mounted) setState(() => _error = _authError(error));
    } finally {
      if (mounted) setState(() => _action = null);
    }
  }

  Future<void> _signOut() => _runAccountAction(
    _AccountAction.signOut,
    ref.read(skyMateAccountProvider.notifier).signOut,
  );

  Future<void> _deleteAccount() async {
    final verification = await showDialog<({String? password})>(
      context: context,
      builder: (_) =>
          _DeleteAccountDialog(allowGoogle: _googleAuth.isAvailable),
    );
    if (!mounted || verification == null || _action != null) return;

    await _runAccountAction(_AccountAction.deleteAccount, () async {
      final password = verification.password;
      final googleIdToken = password == null
          ? await _googleAuth.authenticate()
          : null;
      if (!mounted) return;
      await ref
          .read(skyMateAccountProvider.notifier)
          .deleteAccount(password: password, googleIdToken: googleIdToken);
    });
  }

  @override
  Widget build(BuildContext context) {
    final name = ref.watch(skyMateAccountProvider).value?.displayName ?? '';
    final errorColor = Theme.of(context).colorScheme.error;
    return _AuthPage(
      title: 'SkyMate account',
      subtitle: name.isEmpty ? 'Signed in on this device.' : name,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_error != null) _ErrorMessage(_error!),
          FilledButton(
            onPressed: _action == null ? _signOut : null,
            child: _action == _AccountAction.signOut
                ? const _ButtonProgress()
                : const Text('Sign out'),
          ),
          TextButton(
            onPressed: _action == null
                ? () => context.go(Routes.profile)
                : null,
            child: const Text('Back to Profile'),
          ),
          const SizedBox(height: AppSpace.md),
          TextButton(
            onPressed: _action == null ? _deleteAccount : null,
            style: TextButton.styleFrom(foregroundColor: errorColor),
            child: _action == _AccountAction.deleteAccount
                ? const _ButtonProgress()
                : const Text('Delete account'),
          ),
        ],
      ),
    );
  }
}

class _DeleteAccountDialog extends StatefulWidget {
  const _DeleteAccountDialog({required this.allowGoogle});

  final bool allowGoogle;

  @override
  State<_DeleteAccountDialog> createState() => _DeleteAccountDialogState();
}

class _DeleteAccountDialogState extends State<_DeleteAccountDialog> {
  final _formKey = GlobalKey<FormState>();
  String _password = '';

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final deleteStyle = TextButton.styleFrom(foregroundColor: colors.error);
    return AlertDialog(
      scrollable: true,
      title: const Text('Delete your SkyMate account?'),
      content: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'This permanently deletes your SkyMate account and its data.',
            ),
            if (widget.allowGoogle) ...[
              const SizedBox(height: AppSpace.sm),
              const Text(
                'Use your current password or verify with Google if your '
                'account has no password.',
              ),
            ],
            const SizedBox(height: AppSpace.md),
            TextFormField(
              decoration: const InputDecoration(labelText: 'Current password'),
              obscureText: true,
              autocorrect: false,
              enableSuggestions: false,
              onSaved: (value) => _password = value ?? '',
              validator: (value) => value == null || value.isEmpty
                  ? 'Enter your current password'
                  : null,
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
        if (widget.allowGoogle)
          TextButton(
            onPressed: () => Navigator.of(context).pop((password: null)),
            style: deleteStyle,
            child: const Text('Delete with Google'),
          ),
        FilledButton(
          onPressed: () {
            final form = _formKey.currentState!;
            if (!form.validate()) return;
            form.save();
            Navigator.of(context).pop((password: _password));
          },
          style: FilledButton.styleFrom(
            backgroundColor: colors.error,
            foregroundColor: colors.onError,
          ),
          child: const Text('Delete permanently'),
        ),
      ],
    );
  }
}

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _firstName = TextEditingController();
  final _lastName = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _confirmPassword = TextEditingController();
  bool _loading = false;
  bool _obscurePassword = true;
  String? _error;

  @override
  void dispose() {
    _firstName.dispose();
    _lastName.dispose();
    _email.dispose();
    _password.dispose();
    _confirmPassword.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    final email = _email.text.trim();
    try {
      final registration = await ref
          .read(skyMateApiProvider)
          .register(
            firstName: _firstName.text.trim(),
            lastName: _lastName.text.trim(),
            email: email,
            password: _password.text,
            confirmPassword: _confirmPassword.text,
          );
      if (mounted) {
        context.go(
          _confirmationLocation(email),
          extra: registration['confirmationEmailSent'] == false,
        );
      }
    } catch (error) {
      debugPrint('SkyMate registration failed: $error');
      if (mounted) {
        setState(() {
          _loading = false;
          _error = _authError(error);
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return _AuthPage(
      title: 'Create your account',
      subtitle: 'A few details and you’re ready to go.',
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_error != null) _ErrorMessage(_error!),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _firstName,
                    textCapitalization: TextCapitalization.words,
                    textInputAction: TextInputAction.next,
                    decoration: const InputDecoration(labelText: 'First name'),
                    validator: _validateRequired,
                  ),
                ),
                const SizedBox(width: AppSpace.sm),
                Expanded(
                  child: TextFormField(
                    controller: _lastName,
                    textCapitalization: TextCapitalization.words,
                    textInputAction: TextInputAction.next,
                    decoration: const InputDecoration(labelText: 'Last name'),
                    validator: _validateRequired,
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpace.md),
            TextFormField(
              controller: _email,
              keyboardType: TextInputType.emailAddress,
              autofillHints: const [AutofillHints.email],
              textInputAction: TextInputAction.next,
              decoration: const InputDecoration(
                labelText: 'Email',
                prefixIcon: Icon(Icons.email_outlined),
              ),
              validator: _validateEmail,
            ),
            const SizedBox(height: AppSpace.md),
            TextFormField(
              controller: _password,
              obscureText: _obscurePassword,
              autofillHints: const [AutofillHints.newPassword],
              textInputAction: TextInputAction.next,
              decoration: InputDecoration(
                labelText: 'Password',
                prefixIcon: const Icon(Icons.lock_outline_rounded),
                suffixIcon: IconButton(
                  tooltip: _obscurePassword ? 'Show password' : 'Hide password',
                  onPressed: () =>
                      setState(() => _obscurePassword = !_obscurePassword),
                  icon: Icon(
                    _obscurePassword
                        ? Icons.visibility_outlined
                        : Icons.visibility_off_outlined,
                  ),
                ),
              ),
              validator: _validatePassword,
            ),
            const SizedBox(height: AppSpace.md),
            TextFormField(
              controller: _confirmPassword,
              obscureText: true,
              autofillHints: const [AutofillHints.newPassword],
              textInputAction: TextInputAction.done,
              onFieldSubmitted: (_) => _submit(),
              decoration: const InputDecoration(
                labelText: 'Confirm password',
                prefixIcon: Icon(Icons.lock_outline_rounded),
              ),
              validator: (value) {
                if (value != _password.text) return 'Passwords do not match';
                return null;
              },
            ),
            const SizedBox(height: AppSpace.lg),
            FilledButton(
              onPressed: _loading ? null : _submit,
              child: _loading
                  ? const _ButtonProgress()
                  : const Text('Create account'),
            ),
            TextButton(
              onPressed: () => context.go(Routes.authLogin),
              child: const Text('Already have an account? Sign in'),
            ),
          ],
        ),
      ),
    );
  }
}

class ForgotPasswordScreen extends ConsumerStatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  ConsumerState<ForgotPasswordScreen> createState() =>
      _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends ConsumerState<ForgotPasswordScreen> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  bool _loading = false;
  bool _resetRequested = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    super.dispose();
  }

  Future<void> _requestReset() async {
    if (_loading || !_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await ref
          .read(skyMateApiProvider)
          .requestPasswordReset(email: _email.text.trim());
      if (mounted) setState(() => _resetRequested = true);
    } catch (error) {
      debugPrint('SkyMate password reset request failed: $error');
      if (mounted) setState(() => _error = _authError(error));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return _AuthPage(
      title: _resetRequested ? 'Check your email' : 'Reset your password',
      subtitle: _resetRequested
          ? 'If an account exists for this email, you’ll receive a password reset link. Open it to choose a new password.'
          : 'Enter your email address to request a password reset link.',
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_error != null) _ErrorMessage(_error!),
            TextFormField(
              controller: _email,
              enabled: !_loading,
              keyboardType: TextInputType.emailAddress,
              autofillHints: const [AutofillHints.email],
              textInputAction: TextInputAction.done,
              onFieldSubmitted: (_) => _requestReset(),
              decoration: const InputDecoration(
                labelText: 'Email',
                prefixIcon: Icon(Icons.email_outlined),
              ),
              validator: _validateEmail,
            ),
            const SizedBox(height: AppSpace.lg),
            FilledButton(
              onPressed: _loading ? null : _requestReset,
              child: _loading
                  ? const _ButtonProgress()
                  : Text(
                      _resetRequested ? 'Resend reset link' : 'Send reset link',
                    ),
            ),
            TextButton(
              onPressed: _loading ? null : () => context.go(Routes.authLogin),
              child: const Text('Go to sign in'),
            ),
          ],
        ),
      ),
    );
  }
}

String _confirmationLocation(String email) => Uri(
  path: Routes.authConfirmEmail,
  queryParameters: {'email': email},
).toString();

class ConfirmEmailScreen extends ConsumerStatefulWidget {
  const ConfirmEmailScreen({
    super.key,
    required this.email,
    this.deliveryFailed = false,
  });

  final String email;
  final bool deliveryFailed;

  @override
  ConsumerState<ConfirmEmailScreen> createState() => _ConfirmEmailScreenState();
}

class _ConfirmEmailScreenState extends ConsumerState<ConfirmEmailScreen> {
  late final _email = TextEditingController(text: widget.email);
  late bool _deliveryFailed = widget.deliveryFailed;
  bool _loading = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    super.dispose();
  }

  Future<void> _resend() async {
    if (_loading) return;
    final validation = _validateEmail(_email.text);
    if (validation != null) {
      setState(() => _error = validation);
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await ref
          .read(skyMateApiProvider)
          .resendConfirmation(email: _email.text.trim());
      if (mounted) {
        setState(() => _deliveryFailed = false);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'If your account needs confirmation, a link will be emailed to you.',
            ),
          ),
        );
      }
    } catch (error) {
      debugPrint('SkyMate confirmation resend failed: $error');
      if (mounted) setState(() => _error = _authError(error));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return _AuthPage(
      title: _deliveryFailed ? 'Confirm your email' : 'Check your email',
      subtitle: _deliveryFailed
          ? 'Your account was created, but the confirmation email could not be sent. Request another link below.'
          : 'Open the confirmation link in your email. After confirming, return here to sign in.',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_error != null) _ErrorMessage(_error!),
          TextField(
            controller: _email,
            keyboardType: TextInputType.emailAddress,
            decoration: const InputDecoration(
              labelText: 'Email',
              prefixIcon: Icon(Icons.email_outlined),
            ),
          ),
          const SizedBox(height: AppSpace.lg),
          FilledButton(
            onPressed: _loading ? null : () => context.go(Routes.authLogin),
            child: const Text('Go to sign in'),
          ),
          TextButton(
            onPressed: _loading ? null : _resend,
            child: _loading
                ? const _ButtonProgress()
                : const Text('Resend confirmation link'),
          ),
        ],
      ),
    );
  }
}

class _AuthPage extends StatelessWidget {
  const _AuthPage({
    required this.title,
    required this.subtitle,
    required this.child,
  });

  final String title;
  final String subtitle;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(),
      body: SafeArea(
        top: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(
            AppSpace.gutter,
            AppSpace.md,
            AppSpace.gutter,
            AppSpace.xl,
          ),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 480),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Center(
                    child: Image.asset(
                      'assets/branding/splash_logo.png',
                      width: 64,
                      height: 64,
                      fit: BoxFit.contain,
                    ),
                  ),
                  const SizedBox(height: AppSpace.lg),
                  Text(
                    title,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.headlineSmall,
                  ),
                  const SizedBox(height: AppSpace.xs),
                  Text(
                    subtitle,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: Theme.of(context).colorScheme.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: AppSpace.xl),
                  child,
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _ErrorMessage extends StatelessWidget {
  const _ErrorMessage(this.message);

  final String message;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: AppSpace.md),
      padding: const EdgeInsets.all(AppSpace.md),
      decoration: BoxDecoration(
        color: colors.errorContainer,
        borderRadius: AppRadius.mdAll,
      ),
      child: Text(
        message,
        style: Theme.of(context).textTheme.bodyMedium
            ?.copyWith(color: colors.onErrorContainer),
      ),
    );
  }
}

class _ButtonProgress extends StatelessWidget {
  const _ButtonProgress();

  @override
  Widget build(BuildContext context) => const SizedBox(
    width: 20,
    height: 20,
    child: CircularProgressIndicator(strokeWidth: 2),
  );
}

String? _validateRequired(String? value) {
  if (value == null || value.trim().isEmpty) return 'This field is required';
  return null;
}

String? _validateEmail(String? value) {
  final email = value?.trim() ?? '';
  if (email.isEmpty) return 'Enter your email address';
  if (!RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(email)) {
    return 'Enter a valid email address';
  }
  return null;
}

String? _validatePassword(String? value) {
  if (value == null || value.length < 8) {
    return 'Use at least 8 characters';
  }
  return null;
}

String _authError(Object error) {
  if (error is SkyMateApiException) return error.message;
  if (error is GoogleAuthException) return error.message;
  if (error is FormatException) return error.message;
  return 'Could not reach the account service. Check your connection and try again.';
}
