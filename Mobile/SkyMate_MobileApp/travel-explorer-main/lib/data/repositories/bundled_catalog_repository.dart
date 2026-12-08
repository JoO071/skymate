import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/services.dart';

import '../../domain/entities/common.dart';
import '../../domain/entities/geography.dart';
import '../../domain/entities/media.dart';
import '../../domain/entities/place.dart';
import '../../domain/entities/season.dart';
import '../../domain/repositories/repositories.dart';
import '../mock/dishes.dart';
import '../mock/egypt_data.dart';
import '../mock/egypt_media.dart';
import '../mock/geo_data.dart';
import '../mock/places_kerala.dart';
import '../mock/places_north.dart';
import '../mock/places_south.dart';
import '../mock/wiki_media.dart';

/// Serves the curated catalog and open-data snapshots bundled with the app.
///
/// The generated Wikidata/Wikivoyage snapshot is read from assets, so browsing
/// remains available offline. It can be refreshed with
/// `python tool/fetch_open_travel_catalog.py`.
class BundledCatalogRepository implements CatalogRepository {
  const BundledCatalogRepository({
    this.simulatedLatency = const Duration(milliseconds: 450),
  });

  final Duration simulatedLatency;

  @override
  Future<CatalogData> load() async {
    await Future<void>.delayed(simulatedLatency);
    final openEntries = await _loadOpenTravelEntries();
    final media = {...wikiMedia, ...egyptMedia};
    final catalogDestinations = [
      for (final destination in destinations)
        destination.withMedia(
          media[destination.id]?.photo,
          media[destination.id]?.about,
        ),
    ];
    final guideRegions = _guideRegions(openEntries);

    for (final entry in openEntries.where(
      (item) => item['kind'] == 'destination',
    )) {
      final about = _sourceText(entry);
      final countryId = entry['countryId'] as String;
      final name = entry['name'] as String;
      final existingIndex = catalogDestinations.indexWhere(
        (destination) =>
            destination.countryId == countryId &&
            _normalizeName(destination.name) == _normalizeName(name),
      );
      if (existingIndex >= 0) {
        final existing = catalogDestinations[existingIndex];
        catalogDestinations[existingIndex] = existing.withMedia(
          existing.photo,
          about ?? existing.about,
        );
        continue;
      }

      final description = entry['description'] as String;
      final point = _entryPoint(entry);
      catalogDestinations.add(
        Destination(
          id: 'wikidata-${(entry['id'] as String).toLowerCase()}',
          countryId: countryId,
          regionId: _regionIdFor(countryId, point),
          name: name,
          tagline: description,
          intro: description,
          center: point,
          theme: _themeFor('$name $description'),
          season: const SeasonGuide(
            bestMonths: [],
            recommendedSeason: 'Check locally',
            summary:
                'Seasonal conditions vary. Check a current local forecast before travelling.',
          ),
          recommendedDuration: 'Varies by destination',
          climate: 'Climate varies by area; check current local conditions.',
          popularity: 50,
          about: about,
        ),
      );
    }

    final catalogPlaces = [
      for (final place in [
        ...egyptPlaces,
        ...keralaPlaces,
        ...southPlaces,
        ...northAndWorldPlaces,
      ])
        place.withMedia(media[place.id]?.photo, media[place.id]?.about),
    ];
    for (final entry in openEntries.where((item) => item['kind'] == 'place')) {
      final countryId = entry['countryId'] as String;
      final name = entry['name'] as String;
      final point = _entryPoint(entry);
      final about = _sourceText(entry);
      final existingIndex = catalogPlaces.indexWhere(
        (place) =>
            place.countryId == countryId &&
            _normalizeName(place.name) == _normalizeName(name),
      );
      if (existingIndex >= 0) {
        final existing = catalogPlaces[existingIndex];
        catalogPlaces[existingIndex] = existing.withMedia(
          existing.photo,
          about ?? existing.about,
        );
        continue;
      }

      final nearest = _nearestDestination(
        catalogDestinations,
        countryId,
        point,
      );
      catalogPlaces.add(
        Place(
          id: 'wikidata-${(entry['id'] as String).toLowerCase()}',
          kind: PlaceKind.attraction,
          countryId: countryId,
          regionId: _regionIdFor(countryId, point),
          destinationId: nearest?.id,
          name: name,
          description: entry['description'] as String,
          location: point,
          categories: _categoriesFor(
            '$name ${entry['description'] as String}',
          ),
          source: DataSource.wikidata,
          photo: _photoFromEntry(entry),
          about: about,
        ),
      );
    }

    return CatalogData(
      countries: countries,
      regions: [...regions, ...guideRegions.values],
      destinations: catalogDestinations,
      places: catalogPlaces,
      dishes: [...dishes, ...egyptDishes],
    );
  }
}

Future<List<Map<String, dynamic>>> _loadOpenTravelEntries() async {
  final source = await rootBundle.loadString(
    'assets/data/wikivoyage_catalog.json',
  );
  final decoded = jsonDecode(source);
  if (decoded is! Map<String, dynamic> || decoded['entries'] is! List) {
    throw const FormatException(
      'The bundled Wikivoyage catalog has an invalid format.',
    );
  }
  return (decoded['entries'] as List)
      .map((entry) {
        if (entry is! Map) {
          throw const FormatException(
            'The bundled Wikivoyage catalog contains an invalid entry.',
          );
        }
        return entry.cast<String, dynamic>();
      })
      .toList(growable: false);
}

Map<String, Region> _guideRegions(List<Map<String, dynamic>> entries) {
  final countryIds = entries
      .map((entry) => entry['countryId'] as String)
      .where((countryId) => countryId != 'eg')
      .toSet();
  return {
    for (final countryId in countryIds)
      'wikivoyage-$countryId': Region(
        id: 'wikivoyage-$countryId',
        countryId: countryId,
        name: 'Wikivoyage guide entries',
        kind: 'Open-data guide',
        tagline:
            'Offline destinations and places sourced from Wikidata and Wikivoyage.',
      ),
  };
}

String _regionIdFor(
  String countryId,
  GeoPoint point,
) {
  if (countryId != 'eg') return 'wikivoyage-$countryId';
  final egyptianRegions = regions.where(
    (region) => region.countryId == 'eg' && region.center != null,
  );
  Region? nearest;
  var nearestDistance = double.infinity;
  for (final region in egyptianRegions) {
    final distance = _distanceKm(point, region.center!);
    if (distance < nearestDistance) {
      nearest = region;
      nearestDistance = distance;
    }
  }
  return nearest?.id ?? 'eg-main';
}

Destination? _nearestDestination(
  List<Destination> destinations,
  String countryId,
  GeoPoint point,
) {
  Destination? nearest;
  var nearestDistance = double.infinity;
  for (final destination in destinations) {
    if (destination.countryId != countryId) continue;
    final distance = _distanceKm(point, destination.center);
    if (distance < nearestDistance) {
      nearest = destination;
      nearestDistance = distance;
    }
  }
  return nearestDistance <= 150 ? nearest : null;
}

double _distanceKm(GeoPoint a, GeoPoint b) {
  const radius = 6371.0;
  double radians(double degrees) => degrees * math.pi / 180;
  final latDelta = radians(b.lat - a.lat);
  final lngDelta = radians(b.lng - a.lng);
  final h =
      math.sin(latDelta / 2) * math.sin(latDelta / 2) +
      math.cos(radians(a.lat)) *
          math.cos(radians(b.lat)) *
          math.sin(lngDelta / 2) *
          math.sin(lngDelta / 2);
  return 2 * radius * math.asin(math.sqrt(h));
}

GeoPoint _entryPoint(Map<String, dynamic> entry) {
  final latitude = entry['lat'];
  final longitude = entry['lng'];
  if (latitude is! num || longitude is! num) {
    throw const FormatException(
      'A bundled Wikidata entry has invalid coordinates.',
    );
  }
  return GeoPoint(latitude.toDouble(), longitude.toDouble());
}

SourcedText? _sourceText(Map<String, dynamic> entry) {
  final intro = entry['wikivoyageIntro'] as String? ?? '';
  if (intro.isNotEmpty) {
    return SourcedText(
      text: intro,
      history: '',
      sourceTitle: entry['wikivoyageTitle'] as String,
      sourceUrl: entry['wikivoyageUrl'] as String,
      sourceName: 'Wikivoyage',
      license: 'CC BY-SA 4.0',
    );
  }
  final description = entry['description'] as String? ?? '';
  if (description.isEmpty) return null;
  return SourcedText(
    text: description,
    history: '',
    sourceTitle: entry['name'] as String,
    sourceUrl: entry['wikidataUrl'] as String,
    sourceName: 'Wikidata',
    license: 'CC0 1.0',
  );
}

RemotePhoto? _photoFromEntry(Map<String, dynamic> entry) {
  final photo = entry['photo'];
  if (photo is! Map) return null;
  return RemotePhoto.fromJson(photo.cast<String, dynamic>());
}

String _normalizeName(String value) =>
    value.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]+'), '');

SceneTheme _themeFor(String value) {
  final text = value.toLowerCase();
  if (RegExp(r'desert|oasis|pyramid|dune').hasMatch(text)) {
    return SceneTheme.desert;
  }
  if (RegExp(r'beach|coast|island|sea|reef').hasMatch(text)) {
    return SceneTheme.beach;
  }
  if (RegExp(r'mountain|hill|peak').hasMatch(text)) {
    return SceneTheme.mountains;
  }
  if (RegExp(r'forest|woodland|jungle').hasMatch(text)) {
    return SceneTheme.forest;
  }
  if (RegExp(r'waterfall|river|lake').hasMatch(text)) {
    return SceneTheme.waterfall;
  }
  if (RegExp(r'temple|mosque|church|monastery').hasMatch(text)) {
    return SceneTheme.temple;
  }
  if (RegExp(r'historic|historical|archaeological|museum|ancient|monument')
      .hasMatch(text)) {
    return SceneTheme.heritage;
  }
  return SceneTheme.city;
}

List<PlaceCategory> _categoriesFor(String value) {
  final text = value.toLowerCase();
  final categories = <PlaceCategory>{};
  if (RegExp(r'historic|historical|archaeological|temple|tomb|pyramid|museum|monument|heritage')
      .hasMatch(text)) {
    categories.add(PlaceCategory.historical);
    categories.add(PlaceCategory.culture);
  }
  if (RegExp(r'beach|coast|island|reef').hasMatch(text)) {
    categories.add(PlaceCategory.beaches);
  }
  if (RegExp(r'mountain|hill|peak').hasMatch(text)) {
    categories.add(PlaceCategory.mountains);
  }
  if (RegExp(r'forest|wildlife|national park|nature reserve|cave')
      .hasMatch(text)) {
    categories.add(PlaceCategory.wildlife);
    categories.add(PlaceCategory.adventure);
  }
  if (RegExp(r'lake|viewpoint|lookout').hasMatch(text)) {
    categories.add(PlaceCategory.viewpoints);
  }
  if (categories.isEmpty) categories.add(PlaceCategory.culture);
  return categories.toList(growable: false);
}
