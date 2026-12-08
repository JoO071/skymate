import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:travel_explorer/core/theme/app_theme.dart';
import 'package:travel_explorer/features/chatbot/chatbot_overlay.dart';
import 'package:travel_explorer/features/chatbot/gemini_chat_service.dart';

const _localProxyUrl = String.fromEnvironment('LOCAL_GEMINI_PROXY_URL');

void main() {
  test(
    'local Gemini mode sends chat only to the loopback proxy',
    () async {
      final client = MockClient((request) async {
        expect(request.method, 'POST');
        expect(request.url.toString(), 'http://localhost:5080/api/chat');
        expect(request.headers.containsKey('x-goog-api-key'), isFalse);
        expect(jsonDecode(request.body), {'message': 'Reply with OK'});
        return http.Response(
          jsonEncode({'reply': 'OK'}),
          200,
          headers: {'content-type': 'application/json'},
        );
      });
      final service = SkyMateChatService(client: client);
      addTearDown(service.dispose);

      expect(await service.hasSession, isTrue);
      expect(await service.send(message: 'Reply with OK'), 'OK');
    },
    skip: _localProxyUrl == 'http://localhost:5080'
        ? false
        : 'Run with LOCAL_GEMINI_PROXY_URL=http://localhost:5080.',
  );

  testWidgets(
    'keeps a failed local message in the input so it can be retried',
    (tester) async {
      SharedPreferences.setMockInitialValues({});
      final service = SkyMateChatService(
        client: MockClient((_) async {
          return http.Response(
            jsonEncode({
              'error': 'Gemini returned HTTP 503: This model is currently experiencing high demand.',
            }),
            502,
            headers: {'content-type': 'application/json'},
          );
        }),
      );
      addTearDown(service.dispose);

      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.light(),
          home: Scaffold(body: ChatbotOverlay(chatService: service)),
        ),
      );
      await tester.pumpAndSettle();
      await tester.tap(find.byTooltip('Open Travel Assistant'));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'Good morning');
      await tester.tap(find.byTooltip('Send'));
      await tester.pumpAndSettle();

      expect(find.textContaining('HTTP 503'), findsOneWidget);
      expect(
        tester.widget<TextField>(find.byType(TextField)).controller!.text,
        'Good morning',
      );
    },
    skip: _localProxyUrl != 'http://localhost:5080',
  );
}
