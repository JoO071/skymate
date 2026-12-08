import 'package:flutter/foundation.dart';
import 'package:google_sign_in/google_sign_in.dart';

class GoogleAuthException implements Exception {
  const GoogleAuthException(this.message);

  final String message;

  @override
  String toString() => message;
}

class GoogleAuthService {
  GoogleAuthService({String? serverClientId, GoogleSignIn? googleSignIn})
    : _serverClientId =
          serverClientId ??
          const String.fromEnvironment(
            'GOOGLE_SERVER_CLIENT_ID',
            defaultValue: '256224150429-vpbghjbkqddvqpvic7qnld6nfqodpsu8.apps.googleusercontent.com',
          ),
      _googleSignIn = googleSignIn ?? GoogleSignIn.instance;

  static Future<void>? _initialization;

  final String _serverClientId;
  final GoogleSignIn _googleSignIn;

  bool get isAvailable =>
      !kIsWeb &&
      defaultTargetPlatform == TargetPlatform.android &&
      _serverClientId.trim().isNotEmpty;

  Future<String> authenticate() async {
    final serverClientId = _serverClientId.trim();
    if (serverClientId.isEmpty) {
      throw const GoogleAuthException(
        'Google sign-in is not configured. Set '
        'GOOGLE_SERVER_CLIENT_ID to the Google OAuth Web client ID.',
      );
    }

    if (kIsWeb || defaultTargetPlatform != TargetPlatform.android) {
      throw const GoogleAuthException(
        'Google sign-in is currently configured for Android only.',
      );
    }

    try {
      final initialization = _initialization ??= _googleSignIn.initialize(
        serverClientId: serverClientId,
      );
      await initialization;

      if (!_googleSignIn.supportsAuthenticate()) {
        throw const GoogleAuthException(
          'Google sign-in is not available on this device.',
        );
      }

      final account = await _googleSignIn.authenticate();
      final idToken = account.authentication.idToken;
      if (idToken == null || idToken.isEmpty) {
        throw const GoogleAuthException(
          'Google did not return an ID token. Check the OAuth configuration.',
        );
      }
      return idToken;
    } on GoogleSignInException catch (error) {
      final message = switch (error.code) {
        // Android can report an OAuth configuration error as a cancellation.
        GoogleSignInExceptionCode.canceled => 'Google sign-in ended before SkyMate received an account credential. Try again.',
        GoogleSignInExceptionCode.clientConfigurationError =>
          'Google sign-in is misconfigured for this Android build.',
        _ => error.description ?? 'Google sign-in failed (${error.code.name}).',
      };
      throw GoogleAuthException(message);
    }
  }
}
