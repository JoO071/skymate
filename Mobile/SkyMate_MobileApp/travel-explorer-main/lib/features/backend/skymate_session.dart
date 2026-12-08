import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'skymate_api_client.dart';

final skyMateApiProvider = Provider<SkyMateApiClient>((ref) {
  final api = SkyMateApiClient();
  ref.onDispose(api.dispose);
  return api;
});

final skyMateAccountProvider =
    AsyncNotifierProvider<SkyMateSession, SkyMateAccount?>(SkyMateSession.new);

class SkyMateAccount {
  const SkyMateAccount({this.firstName = '', this.lastName = ''});

  factory SkyMateAccount.fromJson(JsonMap json) => SkyMateAccount(
    firstName: (json['firstName'] as String?)?.trim() ?? '',
    lastName: (json['lastName'] as String?)?.trim() ?? '',
  );

  final String firstName;
  final String lastName;

  String get displayName =>
      [firstName, lastName].where((name) => name.isNotEmpty).join(' ');
  String get greetingName => firstName.isEmpty ? lastName : firstName;
}

class SkyMateSession extends AsyncNotifier<SkyMateAccount?> {
  SkyMateApiClient get _api => ref.read(skyMateApiProvider);

  @override
  Future<SkyMateAccount?> build() async {
    final api = ref.watch(skyMateApiProvider);
    try {
      if (!await api.hasSession) return null;
    } on MissingPluginException {
      return null;
    } on PlatformException catch (error) {
      debugPrint('Could not read the SkyMate session: $error');
      return null;
    }

    try {
      return SkyMateAccount.fromJson(await api.getAuthenticatedAccount());
    } on SkyMateApiException catch (error) {
      if (error.statusCode == 401) return null;
      debugPrint('Could not load the SkyMate account: $error');
    } on Exception catch (error) {
      debugPrint('Could not load the SkyMate account: $error');
    }
    return const SkyMateAccount();
  }

  Future<void> signIn({required String email, required String password}) async {
    await _accept(await _api.login(email: email, password: password));
  }

  Future<void> signInWithGoogle(String idToken) async {
    await _accept(await _api.signInWithGoogle(idToken: idToken));
  }

  Future<void> _accept(JsonMap response) async {
    final user = response['user'];
    final account = user is JsonMap
        ? user
        : await _api.getAuthenticatedAccount();
    state = AsyncData(SkyMateAccount.fromJson(account));
  }

  Future<void> updateName({
    required String firstName,
    required String lastName,
  }) async {
    final account = state.value;
    if (account == null) {
      throw const SkyMateApiException(
        401,
        'Sign in to edit your SkyMate account name.',
      );
    }
    if (account.firstName == firstName && account.lastName == lastName) return;
    final updated = await _api.updateUserProfile(
      firstName: firstName,
      lastName: lastName,
    );
    if (identical(state.value, account)) {
      state = AsyncData(SkyMateAccount.fromJson(updated));
    }
  }

  Future<void> signOut() async {
    await _api.logout();
    state = const AsyncData(null);
  }

  Future<void> deleteAccount({String? password, String? googleIdToken}) async {
    if (state.value == null) {
      throw const SkyMateApiException(401, 'Sign in to delete your account.');
    }
    await _api.deleteAccount(password: password, googleIdToken: googleIdToken);
    state = const AsyncData(null);
  }
}
