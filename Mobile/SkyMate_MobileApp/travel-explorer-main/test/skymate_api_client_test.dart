import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:travel_explorer/features/backend/skymate_api_client.dart';

void main() {
  group('SkyMateApiClient', () {
    test(
      'allows remote HTTP only with the explicit SkyMate debug flag',
      () async {
        final credentials = _FakeCredentialStore();
        final api = SkyMateApiClient(
          client: MockClient((_) async => http.Response('', 200)),
          credentialStore: credentials,
        );
        addTearDown(api.dispose);

        if (SkyMateApiClient.allowInsecureHttpForTesting) {
          await api.configureBaseUrl('http://skymate-api.runasp.net');
          expect(
            await credentials.read('skymate_api_base_url'),
            'http://skymate-api.runasp.net',
          );
          await expectLater(
            api.configureBaseUrl('http://example.com'),
            throwsArgumentError,
          );
        } else {
          await expectLater(
            api.configureBaseUrl('http://skymate-api.runasp.net'),
            throwsArgumentError,
          );
          expect(credentials.values, isEmpty);
        }
      },
    );

    test(
      'explicit debug origin replaces a stale saved origin and session',
      () async {
        if (!SkyMateApiClient.allowInsecureHttpForTesting ||
            !SkyMateApiClient.defaultBaseUrl.startsWith('http://')) {
          return;
        }
        final credentials = _FakeCredentialStore()
          ..values['skymate_api_base_url'] = 'https://skymate-api.runasp.net'
          ..values['skymate_access_token'] = 'old-access'
          ..values['skymate_refresh_token'] = 'old-refresh'
          ..values['skymate_conversation_id'] = '18';
        final api = SkyMateApiClient(
          client: MockClient((_) async => http.Response('', 200)),
          credentialStore: credentials,
        );
        addTearDown(api.dispose);

        expect(await api.getBaseUrl(), SkyMateApiClient.defaultBaseUrl);
        expect(
          await credentials.read('skymate_api_base_url'),
          SkyMateApiClient.defaultBaseUrl,
        );
        expect(credentials.values.containsKey('skymate_access_token'), isFalse);
        expect(
          credentials.values.containsKey('skymate_refresh_token'),
          isFalse,
        );
        expect(
          credentials.values.containsKey('skymate_conversation_id'),
          isFalse,
        );
      },
    );

    test('sends opted-in requests to the configured HTTP scheme', () async {
      if (!SkyMateApiClient.allowInsecureHttpForTesting ||
          !SkyMateApiClient.defaultBaseUrl.startsWith('http://')) {
        return;
      }
      final api = SkyMateApiClient(
        client: MockClient((request) async {
          expect(request.url.host, 'skymate-api.runasp.net');
          expect(request.url.scheme, 'http');
          // Deliberately show only the URL, never request headers or credentials.
          // ignore: avoid_print
          print('SkyMate test URI: ${request.url}');
          return http.Response(
            jsonEncode({
              'id': 42,
              'email': 'traveler@example.com',
              'firstName': 'Test',
              'lastName': 'Traveler',
              'roles': ['User'],
              'confirmationEmailSent': true,
            }),
            201,
          );
        }),
        credentialStore: _FakeCredentialStore(),
      );
      addTearDown(api.dispose);

      await api.register(
        firstName: 'Test',
        lastName: 'Traveler',
        email: 'traveler@example.com',
        password: 'SafePassword1',
        confirmPassword: 'SafePassword1',
      );
    });

    test('stores both tokens after login', () async {
      final credentials = _FakeCredentialStore();
      final api = SkyMateApiClient(
        client: MockClient((request) async {
          expect(request.method, 'POST');
          expect(request.url.path, '/api/v1/auth/login');
          expect(jsonDecode(request.body), {
            'email': 'traveler@example.com',
            'password': 'SafePassword1',
          });
          return http.Response(
            jsonEncode({
              'accessToken': 'access-1',
              'refreshToken': 'refresh-1',
              'tokenType': 'Bearer',
              'expiresInSeconds': 3600,
            }),
            200,
            headers: {'content-type': 'application/json'},
          );
        }),
        credentialStore: credentials,
      );
      addTearDown(api.dispose);

      await api.login(
        email: ' traveler@example.com ',
        password: 'SafePassword1',
      );

      expect(await credentials.read('skymate_access_token'), 'access-1');
      expect(await credentials.read('skymate_refresh_token'), 'refresh-1');
      expect(await api.hasSession, isTrue);
    });

    test('refreshes an expired access token once before retrying', () async {
      final credentials = _FakeCredentialStore()
        ..values['skymate_access_token'] = 'expired-access'
        ..values['skymate_refresh_token'] = 'refresh-1'
        ..values['skymate_conversation_id'] = '18';
      var tripRequests = 0;
      final api = SkyMateApiClient(
        client: MockClient((request) async {
          if (request.url.path == '/api/v1/trips') {
            tripRequests++;
            if (tripRequests == 1) {
              expect(request.headers['authorization'], 'Bearer expired-access');
              return http.Response('', 401);
            }
            expect(request.headers['authorization'], 'Bearer access-2');
            return http.Response(
              jsonEncode([
                {
                  'id': 42,
                  'destination': 'Cairo',
                  'daysNumber': 3,
                  'travellersCount': 2,
                },
              ]),
              200,
            );
          }
          expect(request.url.path, '/api/v1/auth/refresh');
          expect(jsonDecode(request.body), {'refreshToken': 'refresh-1'});
          return http.Response(
            jsonEncode({
              'accessToken': 'access-2',
              'refreshToken': 'refresh-2',
            }),
            200,
          );
        }),
        credentialStore: credentials,
      );
      addTearDown(api.dispose);

      final trips = await api.listTrips();

      expect(trips.single['destination'], 'Cairo');
      expect(tripRequests, 2);
      expect(await credentials.read('skymate_refresh_token'), 'refresh-2');
      expect(await credentials.read('skymate_conversation_id'), '18');
    });

    test(
      'creates a conversation then returns the persisted assistant reply',
      () async {
        final credentials = _FakeCredentialStore()
          ..values['skymate_access_token'] = 'access-1'
          ..values['skymate_refresh_token'] = 'refresh-1';
        final api = SkyMateApiClient(
          client: MockClient((request) async {
            expect(request.headers['authorization'], 'Bearer access-1');
            if (request.url.path == '/api/v1/conversations') {
              if (request.method == 'GET') {
                expect(request.url.queryParameters['generalOnly'], 'true');
                return http.Response('[]', 200);
              }
              expect(request.method, 'POST');
              return http.Response(
                jsonEncode({'id': 18, 'title': 'Travel Explorer chat'}),
                201,
              );
            }
            expect(request.url.path, '/api/v1/conversations/18/messages');
            expect(request.method, 'POST');
            expect(jsonDecode(request.body), {'content': 'Plan a Cairo trip'});
            return http.Response(
              jsonEncode({
                'userMessage': {'content': 'Plan a Cairo trip'},
                'assistantMessage': {
                  'content': 'Here is a suggested itinerary.',
                },
              }),
              201,
            );
          }),
          credentialStore: credentials,
        );
        addTearDown(api.dispose);

        final reply = await api.sendChatMessage(content: ' Plan a Cairo trip ');

        expect(reply, 'Here is a suggested itinerary.');
        expect(await credentials.read('skymate_conversation_id'), '18');
      },
    );

    test('loads the latest account conversation and its messages', () async {
      final credentials = _FakeCredentialStore()
        ..values['skymate_access_token'] = 'access-1'
        ..values['skymate_refresh_token'] = 'refresh-1';
      final api = SkyMateApiClient(
        client: MockClient((request) async {
          expect(request.headers['authorization'], 'Bearer access-1');
          if (request.url.path == '/api/v1/conversations') {
            expect(request.method, 'GET');
            expect(request.url.queryParameters['generalOnly'], 'true');
            return http.Response(
              jsonEncode([
                {
                  'id': 42,
                  'title': 'Latest chat',
                  'updatedAtUtc': '2026-12-03T10:00:00Z',
                },
              ]),
              200,
            );
          }
          expect(request.url.path, '/api/v1/conversations/42/messages');
          expect(request.method, 'GET');
          return http.Response(
            jsonEncode([
              {
                'id': 1,
                'role': 'User',
                'content': 'Plan a trip',
                'createdAtUtc': '2026-12-03T10:00:00Z',
              },
              {
                'id': 2,
                'role': 'Assistant',
                'content': 'Sure.',
                'createdAtUtc': '2026-12-03T10:01:00Z',
              },
            ]),
            200,
          );
        }),
        credentialStore: credentials,
      );
      addTearDown(api.dispose);

      final messages = await api.loadChatHistory();

      expect(messages, hasLength(2));
      expect(messages.last['role'], 'Assistant');
      expect(await credentials.read('skymate_conversation_id'), '42');
    });

    test(
      'deletes the current account conversation when clearing history',
      () async {
        final credentials = _FakeCredentialStore()
          ..values['skymate_access_token'] = 'access-1'
          ..values['skymate_conversation_id'] = '42';
        final api = SkyMateApiClient(
          client: MockClient((request) async {
            expect(request.method, 'DELETE');
            expect(request.url.path, '/api/v1/conversations/42');
            return http.Response('', 204);
          }),
          credentialStore: credentials,
        );
        addTearDown(api.dispose);

        await api.clearChatHistory();

        expect(await credentials.read('skymate_conversation_id'), isNull);
      },
    );

    test('rejects mutually exclusive conversation filters locally', () async {
      final api = SkyMateApiClient(
        client: MockClient((_) async => http.Response('', 200)),
        credentialStore: _FakeCredentialStore()
          ..values['skymate_access_token'] = 'access-1',
      );
      addTearDown(api.dispose);

      await expectLater(
        api.listConversations(tripId: 7, generalOnly: true),
        throwsArgumentError,
      );
    });
  });
}

class _FakeCredentialStore implements SkyMateCredentialStore {
  final Map<String, String> values = {};

  @override
  Future<String?> read(String key) async => values[key];

  @override
  Future<void> write(String key, String value) async {
    values[key] = value;
  }

  @override
  Future<void> delete(String key) async {
    values.remove(key);
  }
}
