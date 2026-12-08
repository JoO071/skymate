import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:travel_explorer/core/theme/app_theme.dart';
import 'package:travel_explorer/domain/entities/user_activity.dart';
import 'package:travel_explorer/features/backend/skymate_api_client.dart';
import 'package:travel_explorer/features/chatbot/chatbot_overlay.dart';
import 'package:travel_explorer/features/chatbot/gemini_chat_service.dart';

void main() {
  test('invalid saved chat fields do not throw during history restore', () {
    final message = ChatMessage.fromJson({
      'role': 42,
      'content': null,
      'createdAt': false,
    });

    expect(message.role, 'user');
    expect(message.content, isEmpty);
  });

  test(
    'cloud assistant messages normalize role, date and hidden trip context',
    () {
      final message = ChatMessage.fromJson({
        'role': 'Assistant',
        'content':
            '${ChatMessage.tripContextStartMarker}\nDestination: Cairo.\n'
            '${ChatMessage.tripContextEndMarker}\n\nHere is your plan.',
        'createdAtUtc': '2026-12-03T10:00:00Z',
      });

      expect(message.role, 'assistant');
      expect(message.content, 'Here is your plan.');
      expect(message.createdAt, DateTime.utc(2026, 12, 3, 10));
    },
  );

  testWidgets('assistant panel fits a small phone with large text', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    tester.view.physicalSize = const Size(320, 568);
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.textScaleFactorTestValue = 1.3;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    final trip = Trip(
      id: 'trip-1',
      title: 'Cairo weekend',
      destinationId: 'cairo',
      startDate: DateTime(2026, 12, 10),
      days: [
        TripDay(
          id: 'day-1',
          activities: [
            TripActivity(id: 'activity-1', title: 'Visit the Citadel'),
          ],
        ),
      ],
      createdAt: DateTime(2026, 12, 3),
    );

    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.light(),
        home: Scaffold(body: ChatbotOverlay(trips: [trip])),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.byKey(const ValueKey('assistant-avatar')), findsOneWidget);
    expect(find.byType(Image), findsOneWidget);
    expect(tester.takeException(), isNull);

    await tester.tap(find.byTooltip('Open Travel Assistant'));
    await tester.pumpAndSettle();

    expect(find.text('Travel Assistant'), findsOneWidget);
    await tester.tap(find.byTooltip('Select trip context'));
    await tester.pumpAndSettle();
    expect(find.text('Cairo weekend'), findsOneWidget);
    expect(find.textContaining('Private notes'), findsOneWidget);
    await tester.ensureVisible(find.text('Cairo weekend'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Cairo weekend'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Trip context: cairo'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('saves the Lovable assistant token from the options menu', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    final credentials = _FakeCredentialStore();
    final service = SkyMateChatService(
      client: MockClient((_) async => throw StateError('Unexpected request')),
      credentialStore: credentials,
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
    await tester.tap(find.byTooltip('Assistant options'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Assistant token'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).last, 'device-token');
    await tester.tap(find.widgetWithText(FilledButton, 'Save'));
    await tester.pumpAndSettle();

    expect(await credentials.read('travel_chat_token'), 'device-token');
    expect(find.text('Lovable assistant connected'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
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
