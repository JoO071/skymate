import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:travel_explorer/app.dart';
import 'package:travel_explorer/application/providers.dart';
import 'package:travel_explorer/core/router/app_router.dart';
import 'package:travel_explorer/core/router/routes.dart';
import 'package:travel_explorer/data/repositories/bundled_catalog_repository.dart';
import 'package:travel_explorer/data/repositories/local_database.dart';
import 'package:travel_explorer/domain/entities/user_activity.dart';
import 'package:travel_explorer/features/auth/auth_screens.dart';
import 'package:travel_explorer/features/backend/skymate_api_client.dart';
import 'package:travel_explorer/features/backend/skymate_session.dart';

const _user = {'firstName': 'Mina', 'lastName': 'Farid'};

void main() {
  testWidgets('editing the account name updates Home and Profile', (
    tester,
  ) async {
    final dir = Directory.systemTemp.createTempSync('te_account_ui');
    addTearDown(() => dir.deleteSync(recursive: true));
    final db = (await tester.runAsync(
      () => LocalDatabase.openForTest(dir.path),
    ))!;
    addTearDown(db.close);
    await tester.runAsync(
      () => db.settings.write(const AppSettings(countryId: 'eg')),
    );
    tester.view.physicalSize = const Size(1080, 2040);
    tester.view.devicePixelRatio = 2;
    addTearDown(tester.view.reset);

    var nameUpdates = 0;
    final api = _api((request) async {
      switch (request.url.path) {
        case '/api/v1/auth/login':
          expect(jsonDecode(request.body), {
            'email': 'mina@example.com',
            'password': 'ExamplePass1',
          });
          return _json({
            'accessToken': 'test-access',
            'refreshToken': 'test-refresh',
            'user': _user,
          });
        case '/api/v1/conversations':
          return _json([]);
        case '/api/v1/users/me':
          expect(request.method, 'PUT');
          expect(request.headers['authorization'], 'Bearer test-access');
          expect(jsonDecode(request.body), {
            'firstName': 'Noor',
            'lastName': 'Hassan',
          });
          nameUpdates++;
          if (nameUpdates == 1) {
            return http.Response('{"title":"Try again shortly"}', 503);
          }
          return _json({'firstName': 'Noor', 'lastName': 'Hassan'});
        case '/api/v1/auth/logout':
          return http.Response('', 204);
        default:
          fail('Unexpected request ${request.url.path}');
      }
    });
    final container = ProviderContainer(
      overrides: [
        skyMateApiProvider.overrideWithValue(api),
        localDatabaseProvider.overrideWithValue(db),
        catalogRepositoryProvider.overrideWithValue(
          const BundledCatalogRepository(simulatedLatency: Duration.zero),
        ),
        remoteImagesEnabledProvider.overrideWithValue(false),
      ],
    );
    addTearDown(container.dispose);
    container.read(startupFlowProvider.notifier).complete();
    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: container,
        child: const TravelExplorerApp(),
      ),
    );
    await _settle(tester);
    expect(find.textContaining('Explorer!'), findsOneWidget);

    final router = container.read(routerProvider);
    router.go(Routes.profile);
    await _settle(tester);
    await tester.tap(find.text('Sign in or create an account'));
    await _settle(tester);
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Email'),
      'mina@example.com',
    );
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Password'),
      'ExamplePass1',
    );
    final submit = find.widgetWithText(FilledButton, 'Sign in');
    await tester.ensureVisible(submit);
    await tester.tap(submit);
    await _settle(tester);
    expect(find.text('Welcome, Mina!'), findsOneWidget);

    router.go(Routes.authWelcome);
    await _settle(tester);
    expect(router.routeInformationProvider.value.uri.path, Routes.home);
    router.go(Routes.authLogin);
    await _settle(tester);
    expect(router.routeInformationProvider.value.uri.path, Routes.home);
    expect(find.text('Welcome, Mina!'), findsOneWidget);
    expect(find.byType(SkyMateAccountScreen), findsNothing);

    router.go(Routes.profile);
    await _settle(tester);
    expect(find.text('Mina Farid'), findsOneWidget);
    expect(find.text('Sign in or create an account'), findsNothing);
    await tester.tap(find.widgetWithText(OutlinedButton, 'Edit profile'));
    await _settle(tester);
    final firstName = find.widgetWithText(TextFormField, 'First name');
    final lastName = find.widgetWithText(TextFormField, 'Last name');
    final save = find.widgetWithText(FilledButton, 'Save');
    expect(tester.widget<TextFormField>(firstName).controller?.text, 'Mina');
    expect(tester.widget<TextFormField>(lastName).controller?.text, 'Farid');
    await tester.enterText(firstName, '');
    await tester.ensureVisible(save);
    await tester.tap(save);
    await _settle(tester);
    expect(find.text('Enter a name'), findsOneWidget);
    expect(nameUpdates, 0);

    await tester.enterText(firstName, ' Noor ');
    await tester.enterText(lastName, ' Hassan ');
    await tester.ensureVisible(save);
    await tester.tap(save);
    await _settle(tester);
    expect(find.text('Try again shortly'), findsOneWidget);
    expect(
      container.read(skyMateAccountProvider).value?.displayName,
      'Mina Farid',
    );

    await tester.ensureVisible(save);
    await tester.tap(save);
    await _settle(tester);
    expect(find.text('Noor Hassan'), findsOneWidget);
    router.go(Routes.home);
    await _settle(tester);
    expect(find.text('Welcome, Noor!'), findsOneWidget);
    router.go(Routes.profile);
    await _settle(tester);
    await tester.tap(find.text('Manage SkyMate account'));
    await _settle(tester);
    expect(find.byType(SkyMateAccountScreen), findsOneWidget);
    expect(find.text('Back to Profile'), findsOneWidget);
    await tester.tap(find.text('Sign out'));
    await _settle(tester);
    expect(router.routeInformationProvider.value.uri.path, Routes.profile);
    expect(find.text('Sign in or create an account'), findsOneWidget);
    expect(find.text('Noor Hassan'), findsNothing);

    router.go(Routes.authAccount);
    await _settle(tester);
    expect(router.routeInformationProvider.value.uri.path, Routes.authLogin);
    expect(find.byType(LoginScreen), findsOneWidget);
    await tester.pumpWidget(const SizedBox());
  });

  test('restores the name for an existing authenticated session', () async {
    final api = _api((request) async {
      expect(request.url.path, '/api/v1/auth/me');
      expect(request.headers['authorization'], 'Bearer saved-access');
      return _json(_user);
    }, savedSession: true);
    final container = ProviderContainer(
      overrides: [skyMateApiProvider.overrideWithValue(api)],
    );
    addTearDown(container.dispose);
    final account = await container.read(skyMateAccountProvider.future);
    expect(account?.displayName, 'Mina Farid');
  });

  testWidgets(
    'account deletion requires confirmation and clears the session on success',
    (tester) async {
      var deleteRequests = 0;
      final api = _api((request) async {
        if (request.url.path == '/api/v1/auth/me') return _json(_user);
        expect(request.url.path, '/api/v1/auth/account');
        expect(request.method, 'DELETE');
        expect(request.headers['authorization'], 'Bearer saved-access');
        deleteRequests++;
        if (deleteRequests == 1) {
          expect(jsonDecode(request.body), {'password': 'wrong'});
          return http.Response(
            '{"title":"The current password is incorrect."}',
            400,
          );
        }
        expect(jsonDecode(request.body), {'password': 'CurrentPassword1'});
        return http.Response('', 204);
      }, savedSession: true);
      final container = ProviderContainer(
        overrides: [skyMateApiProvider.overrideWithValue(api)],
      );
      addTearDown(container.dispose);
      final router = GoRouter(
        initialLocation: Routes.authAccount,
        routes: [
          GoRoute(
            path: Routes.authAccount,
            builder: (_, _) => const SkyMateAccountScreen(),
          ),
          GoRoute(
            path: Routes.profile,
            builder: (_, _) => const Scaffold(body: Text('Profile')),
          ),
        ],
      );
      addTearDown(router.dispose);
      await tester.pumpWidget(
        UncontrolledProviderScope(
          container: container,
          child: MaterialApp.router(routerConfig: router),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.text('Mina Farid'), findsOneWidget);

      final deleteButton = find.text('Delete account');
      await tester.tap(deleteButton);
      await tester.pumpAndSettle();
      final confirm = find.text('Delete permanently');
      await tester.tap(confirm);
      await tester.pumpAndSettle();
      expect(find.text('Enter your current password'), findsOneWidget);
      await tester.tap(find.text('Cancel'));
      await tester.pumpAndSettle();
      expect(deleteRequests, 0);

      await tester.tap(deleteButton);
      await tester.pumpAndSettle();
      final password = find.widgetWithText(TextFormField, 'Current password');
      await tester.enterText(password, 'wrong');
      await tester.tap(confirm);
      await tester.pumpAndSettle();
      expect(deleteRequests, 1);
      expect(find.text('The current password is incorrect.'), findsOneWidget);
      expect(
        container.read(skyMateAccountProvider).value?.displayName,
        'Mina Farid',
      );
      expect(await api.hasSession, isTrue);

      await tester.tap(deleteButton);
      await tester.pumpAndSettle();
      await tester.enterText(password, 'CurrentPassword1');
      await tester.tap(confirm);
      await tester.pumpAndSettle();
      expect(deleteRequests, 2);
      expect(find.text('Profile'), findsOneWidget);
      expect(find.text('SkyMate account deleted.'), findsOneWidget);
      expect(container.read(skyMateAccountProvider).value, isNull);
      expect(await api.hasSession, isFalse);
    },
  );

  test(
    'account deletion sends the Google ID token with the current session',
    () async {
      final api = _api((request) async {
        if (request.url.path == '/api/v1/auth/me') return _json(_user);
        expect(request.url.path, '/api/v1/auth/account');
        expect(request.method, 'DELETE');
        expect(request.headers['authorization'], 'Bearer saved-access');
        expect(jsonDecode(request.body), {
          'googleIdToken': 'recent-test-token',
        });
        return http.Response('', 204);
      }, savedSession: true);
      final container = ProviderContainer(
        overrides: [skyMateApiProvider.overrideWithValue(api)],
      );
      addTearDown(container.dispose);
      await container.read(skyMateAccountProvider.future);
      await container
          .read(skyMateAccountProvider.notifier)
          .deleteAccount(googleIdToken: 'recent-test-token');
      expect(container.read(skyMateAccountProvider).value, isNull);
      expect(await api.hasSession, isFalse);
    },
  );

  testWidgets('forgot password requests an email link without reset fields', (
    tester,
  ) async {
    var linkRequests = 0;
    final api = _api((request) async {
      expect(request.method, 'POST');
      expect(request.url.path, '/api/v1/auth/forgot-password');
      expect(jsonDecode(request.body), {'email': 'mina@example.com'});
      linkRequests++;
      return http.Response('', 202);
    });
    final router = GoRouter(
      initialLocation: Routes.authForgotPassword,
      routes: [
        GoRoute(
          path: Routes.authForgotPassword,
          builder: (_, _) => const ForgotPasswordScreen(),
        ),
        GoRoute(
          path: Routes.authLogin,
          builder: (_, _) => const Scaffold(body: Text('Login route')),
        ),
      ],
    );
    addTearDown(router.dispose);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [skyMateApiProvider.overrideWithValue(api)],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Email'),
      'mina@example.com',
    );
    await tester.tap(find.text('Send reset link'));
    await tester.pumpAndSettle();
    expect(linkRequests, 1);
    expect(find.text('Check your email'), findsOneWidget);
    expect(find.byType(TextFormField), findsOneWidget);
    expect(find.text('Reset code'), findsNothing);
    expect(find.text('New password'), findsNothing);
    expect(find.text('Confirm new password'), findsNothing);
    await tester.tap(find.text('Resend reset link'));
    await tester.pumpAndSettle();
    expect(linkRequests, 2);
    await tester.tap(find.text('Go to sign in'));
    await tester.pumpAndSettle();
    expect(find.text('Login route'), findsOneWidget);
  });

  testWidgets('email confirmation asks for the link and can resend it', (
    tester,
  ) async {
    final api = _api((request) async {
      expect(request.url.path, '/api/v1/auth/resend-confirmation');
      expect(jsonDecode(request.body), {'email': 'mina@example.com'});
      return http.Response('', 202);
    });
    final router = GoRouter(
      initialLocation: Routes.authConfirmEmail,
      routes: [
        GoRoute(
          path: Routes.authConfirmEmail,
          builder: (_, _) =>
              const ConfirmEmailScreen(email: 'mina@example.com'),
        ),
        GoRoute(
          path: Routes.authLogin,
          builder: (_, _) => const Scaffold(body: Text('Login route')),
        ),
      ],
    );
    addTearDown(router.dispose);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [skyMateApiProvider.overrideWithValue(api)],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.textContaining('Open the confirmation link'), findsOneWidget);
    expect(find.text('Confirmation code'), findsNothing);
    await tester.tap(find.text('Resend confirmation link'));
    await tester.pumpAndSettle();
    expect(find.textContaining('a link will be emailed'), findsOneWidget);
    await tester.tap(find.text('Go to sign in'));
    await tester.pumpAndSettle();
    expect(find.text('Login route'), findsOneWidget);
  });
}

Future<void> _settle(WidgetTester tester) async {
  for (var i = 0; i < 3; i++) {
    await tester.runAsync(
      () => Future<void>.delayed(const Duration(milliseconds: 50)),
    );
    await tester.pump(const Duration(milliseconds: 400));
  }
}

http.Response _json(Object body) => http.Response(jsonEncode(body), 200);

SkyMateApiClient _api(
  Future<http.Response> Function(http.Request) handler, {
  bool savedSession = false,
}) {
  final credentials = _MemoryCredentials();
  if (savedSession) credentials.values['skymate_access_token'] = 'saved-access';
  final api = SkyMateApiClient(
    client: MockClient(handler),
    credentialStore: credentials,
  );
  addTearDown(api.dispose);
  return api;
}

class _MemoryCredentials implements SkyMateCredentialStore {
  final values = <String, String>{};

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
