import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

import '../backend/skymate_api_client.dart';

class ChatMessage {
  static const tripContextStartMarker = '[[Travel Explorer trip context]]';
  static const tripContextEndMarker = '[[End trip context]]';

  const ChatMessage({
    required this.role,
    required this.content,
    required this.createdAt,
  });

  final String role;
  final String content;
  final DateTime createdAt;

  Map<String, dynamic> toJson() => {
    'role': role,
    'content': content,
    'createdAt': createdAt.toIso8601String(),
  };

  factory ChatMessage.fromJson(Map<String, dynamic> json) {
    final role = json['role'];
    final content = json['content'];
    final createdAt = json['createdAtUtc'] ?? json['createdAt'];
    final normalizedRole = role is String ? role.toLowerCase() : 'user';
    final normalizedContent = content is String ? content : '';
    return ChatMessage(
      role: normalizedRole == 'assistant' ? 'assistant' : 'user',
      content: _visibleContent(normalizedContent),
      createdAt:
          DateTime.tryParse(createdAt is String ? createdAt : '') ??
          DateTime.now(),
    );
  }

  static String _visibleContent(String content) {
    final start = content.indexOf(tripContextStartMarker);
    if (start < 0) return content;
    final end = content.indexOf(tripContextEndMarker, start);
    if (end < 0) return content;
    return content.substring(end + tripContextEndMarker.length).trimLeft();
  }
}

class SkyMateChatService {
  factory SkyMateChatService({
    http.Client? client,
    FlutterSecureStorage? storage,
    SkyMateCredentialStore? credentialStore,
    SkyMateApiClient? api,
  }) {
    final httpClient = client ?? http.Client();
    final credentials =
        credentialStore ??
        _SecureChatCredentialStore(storage ?? const FlutterSecureStorage());
    return SkyMateChatService._(
      httpClient,
      credentials,
      api ?? SkyMateApiClient(client: httpClient, credentialStore: credentials),
    );
  }

  SkyMateChatService._(this._client, this._credentials, this._api);

  static const _localGeminiProxyUrl = String.fromEnvironment(
    'LOCAL_GEMINI_PROXY_URL',
  );
  static const _localGeminiProxyUri = 'http://localhost:5080';
  static const _lovableAssistantUrl =
      'https://71b50851-7e10-43c6-a663-5c3824217ad0.lovableproject.com'
      '/api/public/assistant/chat';
  static const _lovableTokenKey = 'travel_chat_token';

  final http.Client _client;
  final SkyMateCredentialStore _credentials;
  final SkyMateApiClient _api;
  String? _lovableThreadId;
  bool _usesLovableAssistant = false;

  bool get usesLocalGeminiProxy => _localGeminiProxyUrl.isNotEmpty;
  bool get usesLovableAssistant => _usesLovableAssistant;

  void dispose() => _client.close();

  Future<bool> get hasSession async {
    if (_localGeminiProxyUrl.isNotEmpty) {
      _validateLocalProxy();
      return true;
    }
    if (await hasLovableToken) {
      _usesLovableAssistant = true;
      return true;
    }
    _usesLovableAssistant = false;
    return _api.hasSession;
  }

  Future<bool> get hasLovableToken async =>
      _normalizeLovableToken(await _credentials.read(_lovableTokenKey) ?? '')
          .isNotEmpty;

  Future<void> saveLovableToken(String token) async {
    final normalized = _normalizeLovableToken(token);
    if (normalized.isEmpty) {
      throw const SkyMateChatException('Enter the assistant token first.');
    }
    await _credentials.write(_lovableTokenKey, normalized);
    _lovableThreadId = null;
    _usesLovableAssistant = true;
  }

  Future<void> clearLovableToken() async {
    await _credentials.delete(_lovableTokenKey);
    _lovableThreadId = null;
    _usesLovableAssistant = false;
  }

  void newLovableConversation() => _lovableThreadId = null;

  Future<List<ChatMessage>> loadHistory() async {
    try {
      return (await _api.loadChatHistory())
          .map(ChatMessage.fromJson)
          .toList(growable: false);
    } on SkyMateApiException catch (error) {
      throw SkyMateChatException(error.message);
    }
  }

  Future<void> clearHistory() async {
    try {
      await _api.clearChatHistory();
    } on SkyMateApiException catch (error) {
      throw SkyMateChatException(error.message);
    }
  }

  Future<String> send({required String message}) async {
    if (_localGeminiProxyUrl.isNotEmpty) {
      _validateLocalProxy();
      return _sendToLocalGemini(message);
    }
    if (await hasLovableToken) {
      _usesLovableAssistant = true;
      return _sendToLovableAssistant(message);
    }
    _usesLovableAssistant = false;
    if (!await _api.hasSession) {
      throw const SkyMateChatException('Enter the assistant token first.');
    }
    try {
      return await _api.sendChatMessage(content: message);
    } on SkyMateApiException catch (error) {
      throw SkyMateChatException(error.message);
    }
  }

  Future<String> _sendToLovableAssistant(String message) async {
    final token = _normalizeLovableToken(
      await _credentials.read(_lovableTokenKey) ?? '',
    );
    if (token.isEmpty) {
      throw const SkyMateChatException('Enter the assistant token first.');
    }
    final normalizedMessage = message.trim();
    if (normalizedMessage.isEmpty) {
      throw const SkyMateChatException('Write a message first.');
    }

    final http.Response response;
    try {
      response = await _client
          .post(
            Uri.parse(_lovableAssistantUrl),
            headers: {
              'authorization': 'Bearer $token',
              'content-type': 'application/json',
            },
            body: jsonEncode({
              'message': normalizedMessage,
              if (_lovableThreadId != null) 'threadId': _lovableThreadId,
            }),
          )
          .timeout(const Duration(seconds: 120));
    } on TimeoutException {
      throw const SkyMateChatException(
        'The travel assistant request timed out. Try again.',
      );
    } on http.ClientException {
      throw const SkyMateChatException(
        'Could not connect to the travel assistant. Check your connection.',
      );
    }

    if (response.statusCode == 401) {
      final detail = _responseError(response);
      throw SkyMateChatException(
        detail ??
            'Rahhal rejected this token (HTTP 401). The app adds Bearer '
                'automatically. Use an active Mobile token created for this '
                'Rahhal project, or generate a new one.',
      );
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      final detail = _responseError(response);
      throw SkyMateChatException(
        detail ??
            'The travel assistant request failed (${response.statusCode}).',
      );
    }

    final Object? decoded;
    try {
      decoded = jsonDecode(utf8.decode(response.bodyBytes));
    } on FormatException {
      throw const SkyMateChatException(
        'The travel assistant returned an invalid response.',
      );
    }
    if (decoded is! Map<String, dynamic>) {
      throw const SkyMateChatException(
        'The travel assistant returned an invalid response.',
      );
    }

    final reply = decoded['reply'];
    final threadId = decoded['threadId'];
    if (reply is! String ||
        reply.trim().isEmpty ||
        threadId is! String ||
        threadId.isEmpty) {
      throw const SkyMateChatException(
        'The travel assistant returned an incomplete response.',
      );
    }
    _lovableThreadId = threadId;
    return reply.trim();
  }

  static String _normalizeLovableToken(String token) => token
      .trim()
      .replaceFirst(RegExp(r'^Bearer\s+', caseSensitive: false), '')
      .trim();

  static String? _responseError(http.Response response) {
    try {
      final decoded = jsonDecode(utf8.decode(response.bodyBytes));
      if (decoded is Map<String, dynamic>) {
        for (final key in ['error', 'message', 'detail']) {
          final value = decoded[key];
          if (value is String && value.trim().isNotEmpty) {
            return value.trim();
          }
        }
      }
    } on FormatException {
      return null;
    }
    return null;
  }

  void _validateLocalProxy() {
    final uri = Uri.tryParse(_localGeminiProxyUrl);
    if (!kDebugMode ||
        _localGeminiProxyUrl != _localGeminiProxyUri ||
        uri == null ||
        uri.scheme != 'http' ||
        uri.host != 'localhost' ||
        uri.port != 5080 ||
        uri.path.isNotEmpty ||
        uri.hasQuery ||
        uri.hasFragment ||
        uri.userInfo.isNotEmpty) {
      throw const SkyMateChatException(
        'Local Gemini mode is available only in Debug at http://localhost:5080.',
      );
    }
  }

  Future<String> _sendToLocalGemini(String message) async {
    final http.Response response;
    try {
      response = await _client
          .post(
            Uri.parse('$_localGeminiProxyUrl/api/chat'),
            headers: const {'content-type': 'application/json'},
            body: jsonEncode({'message': message}),
          )
          .timeout(const Duration(seconds: 65));
    } on TimeoutException {
      throw const SkyMateChatException(
        'The local Gemini request timed out. Check that the proxy is running.',
      );
    } on http.ClientException {
      throw const SkyMateChatException(
        'Could not reach the local Gemini proxy. Start it and run adb reverse.',
      );
    }

    final Object? decoded;
    try {
      decoded = jsonDecode(response.body);
    } on FormatException {
      throw const SkyMateChatException(
        'The local Gemini proxy returned an invalid response.',
      );
    }
    if (decoded is! Map<String, dynamic>) {
      throw const SkyMateChatException(
        'The local Gemini proxy returned an invalid response.',
      );
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      final error = decoded['error'];
      throw SkyMateChatException(
        error is String && error.isNotEmpty
            ? error
            : 'Local Gemini request failed (${response.statusCode}).',
      );
    }

    final reply = decoded['reply'];
    if (reply is! String || reply.trim().isEmpty) {
      throw const SkyMateChatException(
        'The local Gemini proxy returned no reply.',
      );
    }
    return reply.trim();
  }
}

class _SecureChatCredentialStore implements SkyMateCredentialStore {
  const _SecureChatCredentialStore(this._storage);

  final FlutterSecureStorage _storage;

  @override
  Future<void> delete(String key) => _storage.delete(key: key);

  @override
  Future<String?> read(String key) => _storage.read(key: key);

  @override
  Future<void> write(String key, String value) =>
      _storage.write(key: key, value: value);
}

class SkyMateChatException implements Exception {
  const SkyMateChatException(this.message);

  final String message;

  @override
  String toString() => message;
}
