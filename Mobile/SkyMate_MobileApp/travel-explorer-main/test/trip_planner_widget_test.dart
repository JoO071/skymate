import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:travel_explorer/application/providers.dart';
import 'package:travel_explorer/core/theme/app_theme.dart';
import 'package:travel_explorer/data/repositories/bundled_catalog_repository.dart';
import 'package:travel_explorer/data/repositories/local_database.dart';
import 'package:travel_explorer/data/services/photo_storage.dart';
import 'package:travel_explorer/features/trips/ai_trip_planner_screen.dart';
import 'package:travel_explorer/features/trips/trip_form_screen.dart';

void main() {
  testWidgets(
    'manual planner supports editable trip days and EGP/USD on mobile',
    (tester) async {
      final dir = Directory.systemTemp.createTempSync('te_trip_planner');
      late final LocalDatabase db;
      await tester.runAsync(
        () async => db = await LocalDatabase.openForTest(dir.path),
      );
      final container = ProviderContainer(
        overrides: [
          localDatabaseProvider.overrideWithValue(db),
          photoStorageProvider.overrideWithValue(PhotoStorage(dir)),
          catalogRepositoryProvider.overrideWithValue(
            const BundledCatalogRepository(simulatedLatency: Duration.zero),
          ),
          remoteImagesEnabledProvider.overrideWithValue(false),
        ],
      );
      addTearDown(() async {
        container.dispose();
        await db.close();
        if (dir.existsSync()) dir.deleteSync(recursive: true);
      });
      tester.view.physicalSize = const Size(960, 1704);
      tester.view.devicePixelRatio = 3;
      addTearDown(tester.view.reset);

      await tester.runAsync(
        () => container.read(settingsProvider.notifier).selectCountry('eg'),
      );
      await tester.runAsync(
        () async => container.read(catalogDataProvider.future),
      );
      await tester.pumpWidget(
        UncontrolledProviderScope(
          container: container,
          child: MaterialApp(
            theme: AppTheme.light(),
            home: const TripFormScreen(destinationId: 'cairo'),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 350));

      await tester.scrollUntilVisible(
        find.textContaining('7 days'),
        200,
        scrollable: find.byType(Scrollable).last,
      );
      expect(find.textContaining('7 days'), findsOneWidget);
      final fewerDaysButton = find.ancestor(
        of: find.byTooltip('Fewer days'),
        matching: find.byType(IconButton),
      );
      expect(tester.widget<IconButton>(fewerDaysButton).onPressed, isNotNull);
      await tester.tap(find.byTooltip('Fewer days'));
      await tester.pump(const Duration(milliseconds: 350));
      expect(find.textContaining('6 days'), findsOneWidget);

      await tester.scrollUntilVisible(
        find.byTooltip('More days'),
        200,
        scrollable: find.byType(Scrollable).last,
      );
      await tester.tap(find.byTooltip('More days'));
      await tester.pump(const Duration(milliseconds: 350));
      await tester.tap(find.byTooltip('More days'));
      await tester.pump(const Duration(milliseconds: 350));
      expect(find.textContaining('8 days'), findsOneWidget);
      await tester.scrollUntilVisible(
        find.byType(TextField).at(1),
        200,
        scrollable: find.byType(Scrollable).last,
      );
      final budgetField = find.byType(TextField).at(1);
      final budgetController = tester
          .widget<TextField>(budgetField)
          .controller!;
      await tester.enterText(budgetField, '10000');
      await tester.pump();
      expect(budgetController.text, '10000');

      await tester.scrollUntilVisible(
        find.text('EGP · Egyptian pound'),
        200,
        scrollable: find.byType(Scrollable).last,
      );
      await tester.tap(find.text('EGP · Egyptian pound'));
      await tester.pump(const Duration(milliseconds: 350));
      await tester.tap(find.text('USD · US dollar').last);
      await tester.pump(const Duration(milliseconds: 350));
      expect(find.text('USD · US dollar'), findsOneWidget);
    },
  );

  testWidgets('AI planner offers day-based duration and daily budget', (
    tester,
  ) async {
    final dir = Directory.systemTemp.createTempSync('te_ai_trip_planner');
    late final LocalDatabase db;
    await tester.runAsync(
      () async => db = await LocalDatabase.openForTest(dir.path),
    );
    final container = ProviderContainer(
      overrides: [
        localDatabaseProvider.overrideWithValue(db),
        photoStorageProvider.overrideWithValue(PhotoStorage(dir)),
        catalogRepositoryProvider.overrideWithValue(
          const BundledCatalogRepository(simulatedLatency: Duration.zero),
        ),
        remoteImagesEnabledProvider.overrideWithValue(false),
      ],
    );
    addTearDown(() async {
      container.dispose();
      await db.close();
      if (dir.existsSync()) dir.deleteSync(recursive: true);
    });
    tester.view.physicalSize = const Size(960, 1704);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);

    await tester.runAsync(
      () => container.read(settingsProvider.notifier).selectCountry('eg'),
    );
    await tester.runAsync(
      () async => container.read(catalogDataProvider.future),
    );
    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: container,
        child: MaterialApp(
          theme: AppTheme.light(),
          home: const AiTripPlannerScreen(),
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 350));

    await tester.scrollUntilVisible(
      find.textContaining('7 days'),
      200,
      scrollable: find.byType(Scrollable).last,
    );
    expect(find.textContaining('7 days'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Daily budget per traveler'),
      200,
      scrollable: find.byType(Scrollable).last,
    );
    expect(find.text('Daily budget per traveler'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('EGP · Egyptian pound'),
      200,
      scrollable: find.byType(Scrollable).last,
    );
    await tester.tap(find.text('EGP · Egyptian pound'));
    await tester.pump(const Duration(milliseconds: 350));
    await tester.tap(find.text('USD · US dollar').last);
    await tester.pump(const Duration(milliseconds: 350));
    expect(find.text('USD · US dollar'), findsOneWidget);
  });
}
