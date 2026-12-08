import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:travel_explorer/features/backend/skymate_api_client.dart';
import 'package:travel_explorer/features/chatbot/gemini_chat_service.dart';

void main() {
  test('requires a user-provided assistant token', () async {
    final service = SkyMateChatService(
      client: MockClient((_) async => throw StateError('Unexpected request')),
      credentialStore: _FakeCredentialStore(),
    );
    addTearDown(service.dispose);

    await expectLater(
      service.send(message: 'Hello'),
      throwsA(
        isA<SkyMateChatException>().having(
          (error) => error.message,
          'message',
          'Enter the assistant token first.',
        ),
      ),
    );
  });

  test('sends the saved token and continues the returned thread', () async {
    final credentials = _FakeCredentialStore();
    final requests = <http.Request>[];
    final service = SkyMateChatService(
      client: MockClient((request) async {
        requests.add(request);
        expect(request.method, 'POST');
        expect(
          request.url.toString(),
          'https://71b50851-7e10-43c6-a663-5c3824217ad0.lovableproject.com'
          '/api/public/assistant/chat',
        );
        expect(request.headers['authorization'], 'Bearer device-token');
        final body = jsonDecode(request.body) as Map<String, dynamic>;
        if (requests.length == 1) {
          expect(body, {'message': 'First message'});
          return http.Response.bytes(
            utf8.encode(
              jsonEncode({
                'reply': 'مرحبًا',
                'sources': ['Egypt travel guide'],
                'threadId': 'thread-1',
              }),
            ),
            200,
            headers: {'content-type': 'application/json; charset=utf-8'},
          );
        }
        if (requests.length == 2) {
          expect(body, {'message': 'Follow-up', 'threadId': 'thread-1'});
        } else {
          expect(body, {'message': 'New conversation'});
        }
        return http.Response(
          jsonEncode({'reply': 'Continued', 'threadId': 'thread-1'}),
          200,
          headers: {'content-type': 'application/json'},
        );
      }),
      credentialStore: credentials,
    );
    addTearDown(service.dispose);

    await service.saveLovableToken('  Bearer device-token  ');
    expect(await credentials.read('travel_chat_token'), 'device-token');
    expect(await service.hasSession, isTrue);
    expect(service.usesLovableAssistant, isTrue);
    expect(await service.send(message: '  First message  '), 'مرحبًا');
    expect(await service.send(message: 'Follow-up'), 'Continued');
    expect(requests, hasLength(2));

    service.newLovableConversation();
    expect(await service.send(message: 'New conversation'), 'Continued');
    expect(jsonDecode(requests.last.body), {'message': 'New conversation'});
  });

  test('clearing the token removes it from secure storage', () async {
    final credentials = _FakeCredentialStore();
    final service = SkyMateChatService(
      client: MockClient((_) async => http.Response('', 200)),
      credentialStore: credentials,
    );
    addTearDown(service.dispose);

    await service.saveLovableToken('device-token');
    await service.clearLovableToken();

    expect(await credentials.read('travel_chat_token'), isNull);
    expect(await service.hasLovableToken, isFalse);
    expect(service.usesLovableAssistant, isFalse);
  });

  test(
    'surfaces an invalid-token response without parsing it as success',
    () async {
      final service = SkyMateChatService(
        client: MockClient((request) async {
          expect(request.headers['authorization'], 'Bearer expired-token');
          return http.Response('', 401);
        }),
        credentialStore: _FakeCredentialStore()
          ..values['travel_chat_token'] = 'expired-token',
      );
      addTearDown(service.dispose);

      await expectLater(
        service.send(message: 'Hello'),
        throwsA(
          isA<SkyMateChatException>().having(
            (error) => error.message,
            'message',
            'Rahhal rejected this token (HTTP 401). The app adds Bearer '
                'automatically. Use an active Mobile token created for this '
                'Rahhal project, or generate a new one.',
          ),
        ),
      );
    },
  );
}

class _FakeCredentialStore implements SkyMateCredentialStore {
  final Map<String, String> values = {};

  @override
  Future<void> delete(String key) async => values.remove(key);

  @override
  Future<String?> read(String key) async => values[key];

  @override
  Future<void> write(String key, String value) async {
    values[key] = value;
  }
}
