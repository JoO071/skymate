import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

typedef JsonMap = Map<String, dynamic>;

abstract interface class SkyMateCredentialStore {
  Future<String?> read(String key);
  Future<void> write(String key, String value);
  Future<void> delete(String key);
}

class SkyMateApiClient {
  SkyMateApiClient({
    http.Client? client,
    SkyMateCredentialStore? credentialStore,
    FlutterSecureStorage? secureStorage,
  }) : _client = client ?? http.Client(),
       _credentials =
           credentialStore ??
           _SecureSkyMateCredentialStore(
             secureStorage ?? const FlutterSecureStorage(),
           );

  static const defaultBaseUrl = String.fromEnvironment(
    'SKYMATE_API_BASE_URL',
    defaultValue: 'https://skymate-api.runasp.net',
  );
  static const _buildBaseUrl = String.fromEnvironment('SKYMATE_API_BASE_URL');
  static const allowInsecureHttpForTesting = bool.fromEnvironment(
    'ALLOW_SKYMATE_HTTP_FOR_TESTING',
  );
  static const _baseUrlKey = 'skymate_api_base_url';
  static const _accessTokenKey = 'skymate_access_token';
  static const _refreshTokenKey = 'skymate_refresh_token';
  static const _conversationIdKey = 'skymate_conversation_id';

  final http.Client _client;
  final SkyMateCredentialStore _credentials;
  Future<bool>? _refreshInProgress;

  void dispose() => _client.close();

  Future<String> getBaseUrl() async {
    final savedBaseUrl = await _credentials.read(_baseUrlKey);
    if (kDebugMode && _buildBaseUrl.isNotEmpty) {
      if (savedBaseUrl != _buildBaseUrl) {
        if (savedBaseUrl != null) await clearSession();
        await _credentials.write(_baseUrlKey, _buildBaseUrl);
      }
      return _buildBaseUrl;
    }
    return savedBaseUrl ?? defaultBaseUrl;
  }

  Future<bool> get hasSession async {
    final baseUrl = await getBaseUrl();
    final token = await _credentials.read(_accessTokenKey);
    try {
      _validateBaseUrl(baseUrl);
      return token?.isNotEmpty == true;
    } on ArgumentError {
      return false;
    }
  }

  Future<void> configureBaseUrl(String baseUrl) async {
    final normalized = baseUrl.trim().replaceFirst(RegExp(r'/+$'), '');
    _validateBaseUrl(normalized);
    if (kDebugMode && _buildBaseUrl.isNotEmpty && normalized != _buildBaseUrl) {
      throw ArgumentError(
        'This Debug build is pinned to its configured SkyMate API origin.',
      );
    }
    final current = await getBaseUrl();
    if (normalized != current) await clearSession();
    await _credentials.write(_baseUrlKey, normalized);
  }

  Future<void> clearSession() async {
    await _credentials.delete(_accessTokenKey);
    await _credentials.delete(_refreshTokenKey);
    await _credentials.delete(_conversationIdKey);
  }

  Future<void> removeBackend() async {
    await clearSession();
    await _credentials.delete(_baseUrlKey);
  }

  Future<JsonMap> register({
    required String firstName,
    required String lastName,
    required String email,
    required String password,
    required String confirmPassword,
  }) async {
    final response = await _request(
      'POST',
      '/api/v1/auth/register',
      body: {
        'firstName': firstName,
        'lastName': lastName,
        'email': email.trim(),
        'password': password,
        'confirmPassword': confirmPassword,
      },
    );
    return _decodeMap(response);
  }

  Future<JsonMap> login({
    required String email,
    required String password,
  }) async {
    final response = await _request(
      'POST',
      '/api/v1/auth/login',
      body: {'email': email.trim(), 'password': password},
    );
    final result = _decodeMap(response);
    await _saveSession(result);
    return result;
  }

  Future<JsonMap> signInWithGoogle({required String idToken}) async {
    final response = await _request(
      'POST',
      '/api/v1/auth/google',
      body: {'idToken': idToken},
    );
    final result = _decodeMap(response);
    await _saveSession(result);
    return result;
  }

  Future<void> linkGoogleAccount({required String idToken}) async {
    await _request(
      'POST',
      '/api/v1/auth/google/link',
      body: {'idToken': idToken},
      authenticated: true,
    );
  }

  Future<void> confirmEmail({
    required String email,
    required String token,
  }) async {
    await _request(
      'POST',
      '/api/v1/auth/confirm-email',
      body: {'email': email.trim(), 'token': token},
    );
  }

  Future<void> resendConfirmation({required String email}) async {
    await _request(
      'POST',
      '/api/v1/auth/resend-confirmation',
      body: {'email': email.trim()},
    );
  }

  Future<void> requestPasswordReset({required String email}) async {
    await _request(
      'POST',
      '/api/v1/auth/forgot-password',
      body: {'email': email.trim()},
    );
  }

  Future<void> resetPassword({
    required String email,
    required String token,
    required String newPassword,
    required String confirmPassword,
  }) async {
    await _request(
      'POST',
      '/api/v1/auth/reset-password',
      body: {
        'email': email.trim(),
        'token': token,
        'newPassword': newPassword,
        'confirmPassword': confirmPassword,
      },
    );
  }

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
    required String confirmPassword,
  }) async {
    await _request(
      'POST',
      '/api/v1/auth/change-password',
      authenticated: true,
      body: {
        'currentPassword': currentPassword,
        'newPassword': newPassword,
        'confirmPassword': confirmPassword,
      },
    );
    await clearSession();
  }

  Future<JsonMap> refreshSession() async {
    final token = await _credentials.read(_refreshTokenKey);
    if (token == null || token.isEmpty) {
      throw const SkyMateApiException(
        401,
        'Your SkyMate session expired. Sign in again.',
      );
    }
    final response = await _request(
      'POST',
      '/api/v1/auth/refresh',
      body: {'refreshToken': token},
      retryAuthentication: false,
    );
    final result = _decodeMap(response);
    await _saveSession(result, clearConversation: false);
    return result;
  }

  Future<void> logout() async {
    final refreshToken = await _credentials.read(_refreshTokenKey);
    if (refreshToken == null || refreshToken.isEmpty) {
      await clearSession();
      return;
    }
    await _request(
      'POST',
      '/api/v1/auth/logout',
      authenticated: true,
      body: {'refreshToken': refreshToken},
    );
    await clearSession();
  }

  Future<void> logoutAll() async {
    await _request('POST', '/api/v1/auth/logout-all', authenticated: true);
    await clearSession();
  }

  Future<void> deleteAccount({String? password, String? googleIdToken}) async {
    await _request(
      'DELETE',
      '/api/v1/auth/account',
      authenticated: true,
      body: {'password': ?password, 'googleIdToken': ?googleIdToken},
    );
    await clearSession();
  }

  Future<JsonMap> getAuthenticatedAccount() async =>
      _decodeMap(await _request('GET', '/api/v1/auth/me', authenticated: true));

  Future<void> changeEmail({
    required String newEmail,
    String? currentPassword,
  }) async {
    await _request(
      'PUT',
      '/api/v1/auth/email',
      authenticated: true,
      body: {'newEmail': newEmail.trim(), 'currentPassword': ?currentPassword},
    );
  }

  Future<void> confirmEmailChange({
    required int userId,
    required String newEmail,
    required String token,
  }) async {
    await _request(
      'POST',
      '/api/v1/auth/confirm-email-change',
      body: {'userId': userId, 'newEmail': newEmail.trim(), 'token': token},
    );
  }

  Future<List<JsonMap>> listTrips() async =>
      _decodeList(await _request('GET', '/api/v1/trips', authenticated: true));

  Future<JsonMap> getTrip(int tripId) async => _decodeMap(
    await _request('GET', '/api/v1/trips/$tripId', authenticated: true),
  );

  Future<JsonMap> getUserProfile() async => _decodeMap(
    await _request('GET', '/api/v1/users/me', authenticated: true),
  );

  Future<JsonMap> updateUserProfile({
    required String firstName,
    required String lastName,
  }) async => _decodeMap(
    await _request(
      'PUT',
      '/api/v1/users/me',
      authenticated: true,
      body: {'firstName': firstName, 'lastName': lastName},
    ),
  );

  Future<void> setPhoneNumber(String phoneNumber) async {
    await _request(
      'PUT',
      '/api/v1/users/me/phone-number',
      authenticated: true,
      body: {'phoneNumber': phoneNumber},
    );
  }

  Future<void> removePhoneNumber() async {
    await _request(
      'DELETE',
      '/api/v1/users/me/phone-number',
      authenticated: true,
    );
  }

  Future<List<JsonMap>> listPreferences() async => _decodeList(
    await _request('GET', '/api/v1/users/me/preferences', authenticated: true),
  );

  Future<JsonMap> addPreference({
    required String type,
    required String interest,
    String? pace,
  }) async => _decodeMap(
    await _request(
      'POST',
      '/api/v1/users/me/preferences',
      authenticated: true,
      body: {'type': type, 'interest': interest, 'pace': ?pace},
    ),
  );

  Future<JsonMap> updatePreference(
    int preferenceId, {
    required String type,
    required String interest,
    String? pace,
  }) async => _decodeMap(
    await _request(
      'PUT',
      '/api/v1/users/me/preferences/$preferenceId',
      authenticated: true,
      body: {'type': type, 'interest': interest, 'pace': ?pace},
    ),
  );

  Future<void> deletePreference(int preferenceId) async {
    await _request(
      'DELETE',
      '/api/v1/users/me/preferences/$preferenceId',
      authenticated: true,
    );
  }

  Future<List<JsonMap>> listConversations({
    int? tripId,
    bool? generalOnly,
  }) async {
    if (tripId != null && generalOnly != null) {
      throw ArgumentError('Choose either tripId or generalOnly, not both.');
    }
    final response = await _request(
      'GET',
      '/api/v1/conversations',
      authenticated: true,
      query: {
        if (tripId != null) 'tripId': '$tripId',
        if (generalOnly != null) 'generalOnly': '$generalOnly',
      },
    );
    return _decodeList(response);
  }

  Future<JsonMap> createConversation({String? title, int? tripId}) async =>
      _decodeMap(
        await _request(
          'POST',
          '/api/v1/conversations',
          authenticated: true,
          body: {'title': ?title, 'tripId': ?tripId},
        ),
      );

  Future<JsonMap> getConversation(int conversationId) async => _decodeMap(
    await _request(
      'GET',
      '/api/v1/conversations/$conversationId',
      authenticated: true,
    ),
  );

  Future<List<JsonMap>> listConversationMessages(int conversationId) async =>
      _decodeList(
        await _request(
          'GET',
          '/api/v1/conversations/$conversationId/messages',
          authenticated: true,
        ),
      );

  Future<JsonMap> sendMessage(
    int conversationId, {
    required String content,
  }) async {
    final trimmed = content.trim();
    if (trimmed.isEmpty || trimmed.length > 1000) {
      throw ArgumentError(
        'A message must contain between 1 and 1,000 characters.',
      );
    }
    return _decodeMap(
      await _request(
        'POST',
        '/api/v1/conversations/$conversationId/messages',
        authenticated: true,
        body: {'content': trimmed},
      ),
    );
  }

  Future<String> sendChatMessage({required String content}) async {
    final trimmed = content.trim();
    if (trimmed.isEmpty) throw ArgumentError('Enter a message.');
    final conversationId =
        await _currentConversationId(createIfMissing: true) ??
        (throw StateError('A conversation ID is required to send a message.'));
    final turn = await sendMessage(conversationId, content: trimmed);
    final assistant = turn['assistantMessage'];
    if (assistant is Map<String, dynamic>) {
      final reply = assistant['content'];
      if (reply is String && reply.trim().isNotEmpty) return reply.trim();
    }
    throw const FormatException('SkyMate returned no assistant reply.');
  }

  Future<List<JsonMap>> loadChatHistory() async {
    final conversationId = await _currentConversationId();
    if (conversationId == null) return const [];
    return listConversationMessages(conversationId);
  }

  Future<void> clearChatHistory() async {
    final conversationId = await _currentConversationId();
    if (conversationId == null) return;
    await deleteConversation(conversationId);
  }

  Future<int?> _currentConversationId({bool createIfMissing = false}) async {
    final savedId = await _credentials.read(_conversationIdKey);
    if (savedId != null) {
      final parsedId = int.tryParse(savedId);
      if (parsedId == null || parsedId <= 0) {
        throw const FormatException(
          'SkyMate stored an invalid conversation ID.',
        );
      }
      return parsedId;
    }

    final conversations = await listConversations(generalOnly: true);
    if (conversations.isNotEmpty) {
      final id = conversations.first['id'];
      if (id is! int || id <= 0) {
        throw const FormatException(
          'SkyMate returned an invalid conversation ID.',
        );
      }
      await _credentials.write(_conversationIdKey, '$id');
      return id;
    }

    if (createIfMissing) {
      final conversation = await createConversation(
        title: 'Travel Explorer chat',
      );
      final id = conversation['id'];
      if (id is! int || id <= 0) {
        throw const FormatException(
          'SkyMate did not return a valid conversation ID.',
        );
      }
      await _credentials.write(_conversationIdKey, '$id');
      return id;
    }

    return null;
  }

  Future<void> deleteConversation(int conversationId) async {
    await _request(
      'DELETE',
      '/api/v1/conversations/$conversationId',
      authenticated: true,
    );
    final storedId = await _credentials.read(_conversationIdKey);
    if (storedId == '$conversationId') {
      await _credentials.delete(_conversationIdKey);
    }
  }

  Future<List<JsonMap>> listAdminKnowledgeBase() async => _decodeList(
    await _request(
      'GET',
      '/api/v1/admin/assistant/knowledge-base',
      authenticated: true,
    ),
  );

  Future<JsonMap> getAdminKnowledgeBaseEntry(int entryId) async => _decodeMap(
    await _request(
      'GET',
      '/api/v1/admin/assistant/knowledge-base/$entryId',
      authenticated: true,
    ),
  );

  Future<JsonMap> createAdminKnowledgeBaseEntry({
    required String title,
    required String content,
    required bool isActive,
  }) async => _decodeMap(
    await _request(
      'POST',
      '/api/v1/admin/assistant/knowledge-base',
      authenticated: true,
      body: {'title': title, 'content': content, 'isActive': isActive},
    ),
  );

  Future<JsonMap> updateAdminKnowledgeBaseEntry(
    int entryId, {
    required String title,
    required String content,
    required bool isActive,
  }) async => _decodeMap(
    await _request(
      'PUT',
      '/api/v1/admin/assistant/knowledge-base/$entryId',
      authenticated: true,
      body: {'title': title, 'content': content, 'isActive': isActive},
    ),
  );

  Future<void> deleteAdminKnowledgeBaseEntry(int entryId) async {
    await _request(
      'DELETE',
      '/api/v1/admin/assistant/knowledge-base/$entryId',
      authenticated: true,
    );
  }

  Future<JsonMap> seedAdminKnowledgeBaseDefaults() async => _decodeMap(
    await _request(
      'POST',
      '/api/v1/admin/assistant/knowledge-base/seed-defaults',
      authenticated: true,
    ),
  );

  Future<http.Response> _request(
    String method,
    String path, {
    JsonMap? body,
    Map<String, String> query = const {},
    bool authenticated = false,
    bool retryAuthentication = true,
  }) async {
    final baseUrl = await getBaseUrl();
    _validateBaseUrl(baseUrl);
    final uri = Uri.parse('$baseUrl$path')
        .replace(queryParameters: query.isEmpty ? null : query);
    final headers = <String, String>{'Accept': 'application/json'};
    if (body != null) headers['Content-Type'] = 'application/json';
    if (authenticated) {
      final token = await _credentials.read(_accessTokenKey);
      if (token == null || token.isEmpty) {
        throw const SkyMateApiException(401, 'Sign in to SkyMate first.');
      }
      headers['Authorization'] = 'Bearer $token';
    }

    final request = http.Request(method, uri)..headers.addAll(headers);
    if (body != null) request.body = jsonEncode(body);
    final streamed = await _client
        .send(request)
        .timeout(const Duration(seconds: 50));
    final response = await http.Response.fromStream(streamed);

    if (authenticated && response.statusCode == 401 && retryAuthentication) {
      if (await _refreshTokens()) {
        return _request(
          method,
          path,
          body: body,
          query: query,
          authenticated: true,
          retryAuthentication: false,
        );
      }
      await clearSession();
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _apiException(response);
    }
    return response;
  }

  Future<bool> _refreshTokens() async {
    final activeRefresh = _refreshInProgress;
    if (activeRefresh != null) return activeRefresh;
    final operation = _performRefresh();
    _refreshInProgress = operation;
    try {
      return await operation;
    } finally {
      _refreshInProgress = null;
    }
  }

  Future<bool> _performRefresh() async {
    final refreshToken = await _credentials.read(_refreshTokenKey);
    if (refreshToken == null || refreshToken.isEmpty) return false;
    final baseUrl = await getBaseUrl();
    _validateBaseUrl(baseUrl);
    final response = await _client
        .post(
          Uri.parse('$baseUrl/api/v1/auth/refresh'),
          headers: const {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: jsonEncode({'refreshToken': refreshToken}),
        )
        .timeout(const Duration(seconds: 30));
    if (response.statusCode == 401) {
      await clearSession();
      return false;
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _apiException(response);
    }
    await _saveSession(_decodeMap(response), clearConversation: false);
    return true;
  }

  Future<void> _saveSession(
    JsonMap response, {
    bool clearConversation = true,
  }) async {
    final accessToken = response['accessToken'];
    final refreshToken = response['refreshToken'];
    if (accessToken is! String || accessToken.isEmpty) {
      throw const FormatException('SkyMate did not return an access token.');
    }
    if (refreshToken is! String || refreshToken.isEmpty) {
      throw const FormatException('SkyMate did not return a refresh token.');
    }
    await _credentials.write(_accessTokenKey, accessToken);
    await _credentials.write(_refreshTokenKey, refreshToken);
    if (clearConversation) await _credentials.delete(_conversationIdKey);
  }

  static JsonMap _decodeMap(http.Response response) {
    final decoded = _decode(response);
    if (decoded is Map<String, dynamic>) return decoded;
    throw const FormatException('SkyMate returned an invalid object.');
  }

  static List<JsonMap> _decodeList(http.Response response) {
    final decoded = _decode(response);
    if (decoded is! List) {
      throw const FormatException('SkyMate returned an invalid list.');
    }
    return decoded
        .map((item) {
          if (item is Map<String, dynamic>) return item;
          throw const FormatException('SkyMate returned an invalid list item.');
        })
        .toList(growable: false);
  }

  static dynamic _decode(http.Response response) {
    if (response.body.isEmpty) return null;
    try {
      return jsonDecode(response.body);
    } on FormatException {
      throw const FormatException('SkyMate returned invalid JSON.');
    }
  }

  static SkyMateApiException _apiException(http.Response response) {
    var message = 'SkyMate request failed (HTTP ${response.statusCode}).';
    try {
      final body = jsonDecode(response.body);
      if (body is Map<String, dynamic>) {
        final detail = body['detail'];
        final title = body['title'];
        final code = body['code'];
        if (detail is String && detail.isNotEmpty) {
          message = detail;
        } else if (title is String && title.isNotEmpty) {
          message = title;
        } else if (code is String && code.isNotEmpty) {
          message = code;
        }
      }
    } on FormatException {
      // Keep the status-based message for non-JSON responses.
    }
    if (response.statusCode == 401 &&
        message.startsWith('SkyMate request failed')) {
      message = 'Your SkyMate session expired. Sign in again.';
    }
    return SkyMateApiException(response.statusCode, message);
  }

  static void _validateBaseUrl(String baseUrl) {
    final uri = Uri.tryParse(baseUrl);
    if (uri == null ||
        !uri.hasAuthority ||
        uri.host.isEmpty ||
        uri.userInfo.isNotEmpty ||
        uri.query.isNotEmpty ||
        uri.fragment.isNotEmpty ||
        (uri.path.isNotEmpty && uri.path != '/')) {
      throw ArgumentError(
        'Enter the SkyMate API origin, without a path, query, or credentials.',
      );
    }
    final isLocalHost =
        uri.host == 'localhost' || uri.host == '127.0.0.1' || uri.host == '::1';
    final isTemporarySkyMateHttp =
        kDebugMode &&
        allowInsecureHttpForTesting &&
        uri.scheme == 'http' &&
        uri.host == 'skymate-api.runasp.net';
    if (uri.scheme != 'https' &&
        !(uri.scheme == 'http' && isLocalHost) &&
        !isTemporarySkyMateHttp) {
      throw ArgumentError(
        'HTTPS is required for SkyMate. Remote HTTP is allowed only in an explicitly enabled debug build for the SkyMate host.',
      );
    }
  }
}

class SkyMateApiException implements Exception {
  const SkyMateApiException(this.statusCode, this.message);

  final int statusCode;
  final String message;

  @override
  String toString() => message;
}

class _SecureSkyMateCredentialStore implements SkyMateCredentialStore {
  const _SecureSkyMateCredentialStore(this._storage);

  final FlutterSecureStorage _storage;

  @override
  Future<String?> read(String key) => _storage.read(key: key);

  @override
  Future<void> write(String key, String value) =>
      _storage.write(key: key, value: value);

  @override
  Future<void> delete(String key) => _storage.delete(key: key);
}
