import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:travel_explorer/features/auth/google_auth_service.dart';

void main() {
  test('offers Google sign-in only on Android with a server client ID', () {
    addTearDown(() => debugDefaultTargetPlatformOverride = null);
    debugDefaultTargetPlatformOverride = TargetPlatform.android;
    expect(GoogleAuthService(serverClientId: '').isAvailable, isFalse);
    final configured = GoogleAuthService(
      serverClientId: 'test.apps.googleusercontent.com',
    );
    expect(configured.isAvailable, isTrue);

    debugDefaultTargetPlatformOverride = TargetPlatform.windows;
    expect(configured.isAvailable, isFalse);
  });
  test(
    'reports when Android closes the picker without returning a credential',
    () async {
      addTearDown(() => debugDefaultTargetPlatformOverride = null);
      debugDefaultTargetPlatformOverride = TargetPlatform.android;
      final service = GoogleAuthService(
        serverClientId: 'test.apps.googleusercontent.com',
        googleSignIn: _CanceledGoogleSignIn(),
      );

      await expectLater(
        service.authenticate(),
        throwsA(
          isA<GoogleAuthException>().having(
            (error) => error.message,
            'message',
            contains('before SkyMate received an account credential'),
          ),
        ),
      );
    },
  );

  test('requires an OAuth server client ID before Google sign-in', () async {
    final service = GoogleAuthService(serverClientId: '');

    await expectLater(
      service.authenticate(),
      throwsA(
        isA<GoogleAuthException>().having(
          (error) => error.message,
          'message',
          contains('GOOGLE_SERVER_CLIENT_ID'),
        ),
      ),
    );
  });
}

class _CanceledGoogleSignIn extends Fake implements GoogleSignIn {
  @override
  Future<void> initialize({
    String? clientId,
    String? serverClientId,
    String? nonce,
    String? hostedDomain,
  }) async {}

  @override
  bool supportsAuthenticate() => true;

  @override
  Future<GoogleSignInAccount> authenticate({
    List<String> scopeHint = const [],
  }) async {
    throw const GoogleSignInException(code: GoogleSignInExceptionCode.canceled);
  }
}
