import 'package:flutter/foundation.dart';
import 'package:hive_ce/hive.dart';
import 'package:path/path.dart' as path;
import 'package:path_provider/path_provider.dart';

import '../../domain/entities/place.dart';
import '../../domain/entities/translation_history.dart';
import '../../domain/entities/user_activity.dart';
import 'hive_stores.dart';

/// Opens every local box once at startup and exposes typed stores.
class LocalDatabase {
  LocalDatabase._(this._boxes);

  static const _names = [
    'visits',
    'memories',
    'notes',
    'bucket',
    'dishes',
    'trips',
    'custom_places',
    'links',
    'translations',
    'prefs',
  ];

  final Map<String, Box<String>> _boxes;

  static Future<LocalDatabase> open() async {
    final directory = kIsWeb ? null : await getApplicationDocumentsDirectory();
    Hive.init(
      directory == null ? null : path.join(directory.path, 'travel_explorer'),
    );
    final boxes = <String, Box<String>>{};
    for (final n in _names) {
      boxes[n] = await Hive.openBox<String>(n);
    }
    return LocalDatabase._(boxes);
  }

  /// In-memory database for tests.
  static Future<LocalDatabase> openForTest(String path) async {
    Hive.init(path);
    final boxes = <String, Box<String>>{};
    for (final n in _names) {
      boxes[n] = await Hive.openBox<String>(
        '${n}_${DateTime.now().microsecondsSinceEpoch}',
      );
    }
    return LocalDatabase._(boxes);
  }

  Future<void> close() async {
    for (final box in _boxes.values) {
      await box.close();
    }
  }

  late final visits = HiveEntityStore<Visit>(_boxes['visits']!, Visit.fromJson);
  late final memories = HiveEntityStore<TravelMemory>(
    _boxes['memories']!,
    TravelMemory.fromJson,
  );
  late final notes = HiveEntityStore<PlaceNote>(
    _boxes['notes']!,
    PlaceNote.fromJson,
  );
  late final bucket = HiveEntityStore<BucketItem>(
    _boxes['bucket']!,
    BucketItem.fromJson,
  );
  late final dishWishes = HiveEntityStore<DishWish>(
    _boxes['dishes']!,
    DishWish.fromJson,
  );
  late final trips = HiveEntityStore<Trip>(_boxes['trips']!, Trip.fromJson);
  late final links = HiveEntityStore<PlaceLinks>(
    _boxes['links']!,
    PlaceLinks.fromJson,
  );
  late final customPlaces = HiveEntityStore<Place>(
    _boxes['custom_places']!,
    Place.fromJson,
  );
  late final translations = HiveEntityStore<TranslationHistory>(
    _boxes['translations']!,
    TranslationHistory.fromJson,
  );

  late final settings = HiveValueStore<AppSettings>(
    _boxes['prefs']!,
    'settings',
    AppSettings.fromJson,
    (v) => v.toJson(),
    const AppSettings(),
  );
  late final profile = HiveValueStore<UserProfile>(
    _boxes['prefs']!,
    'profile',
    UserProfile.fromJson,
    (v) => v.toJson(),
    const UserProfile(),
  );

  /// Wipes every piece of user data (catalog content is bundled, so it stays).
  Future<void> clearAll() async {
    for (final b in _boxes.values) {
      await b.clear();
    }
  }
}
