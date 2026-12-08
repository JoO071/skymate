import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:travel_explorer/application/providers.dart';
import 'package:travel_explorer/core/theme/app_theme.dart';
import 'package:travel_explorer/core/widgets/media.dart';
import 'package:travel_explorer/core/widgets/scene_art.dart';
import 'package:travel_explorer/features/onboarding/intro_screen.dart';

void main() {
  testWidgets('onboarding advances through all three intro pages', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(440, 956);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [remoteImagesEnabledProvider.overrideWithValue(false)],
        child: MaterialApp(theme: AppTheme.light(), home: const IntroScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(tester.getSize(find.byType(SceneArt).first), const Size(440, 956));
    expect(find.byType(PhotoCredit), findsOneWidget);
    expect(find.text('Find places worth the trip'), findsOneWidget);
    expect(find.text('Next'), findsOneWidget);

    await tester.tap(find.text('Next'));
    await tester.pumpAndSettle();
    expect(find.text('Plan your next adventure'), findsOneWidget);

    await tester.tap(find.text('Next'));
    await tester.pumpAndSettle();
    expect(find.text('Keep every travel memory'), findsOneWidget);
    expect(find.text('Get started'), findsOneWidget);
  });

  testWidgets('intro content scrolls without overflow on a small phone', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 568);
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.textScaleFactorTestValue = 2;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [remoteImagesEnabledProvider.overrideWithValue(false)],
        child: MaterialApp(theme: AppTheme.light(), home: const IntroScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(tester.takeException(), isNull);
    await tester.ensureVisible(find.text('Next'));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });
}
