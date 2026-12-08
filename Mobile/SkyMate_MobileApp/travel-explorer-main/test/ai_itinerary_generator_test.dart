import 'package:flutter_test/flutter_test.dart';
import 'package:travel_explorer/application/catalog.dart';
import 'package:travel_explorer/domain/entities/common.dart';
import 'package:travel_explorer/domain/entities/geography.dart';
import 'package:travel_explorer/domain/entities/place.dart';
import 'package:travel_explorer/domain/entities/season.dart';
import 'package:travel_explorer/domain/entities/user_activity.dart';
import 'package:travel_explorer/domain/repositories/repositories.dart';
import 'package:travel_explorer/data/repositories/bundled_catalog_repository.dart';
import 'package:travel_explorer/features/trips/ai_itinerary_generator.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  const country = Country(
    id: 'country',
    name: 'Country',
    flag: '',
    tagline: '',
  );
  const region = Region(
    id: 'region',
    countryId: 'country',
    name: 'Region',
    tagline: '',
  );
  const destination = Destination(
    id: 'destination',
    countryId: 'country',
    regionId: 'region',
    name: 'Destination',
    tagline: '',
    intro: '',
    center: GeoPoint(0, 0),
    theme: SceneTheme.city,
    season: SeasonGuide(bestMonths: [], recommendedSeason: '', summary: ''),
    recommendedDuration: '2 days',
    climate: '',
  );
  const places = [
    Place(
      id: 'popular-paid',
      kind: PlaceKind.attraction,
      countryId: 'country',
      destinationId: 'destination',
      name: 'Popular paid',
      description: '',
      location: GeoPoint(0, 0),
      categories: [PlaceCategory.historical],
      popularity: 50,
      entry: EntryType.paid,
    ),
    Place(
      id: 'saved-free',
      kind: PlaceKind.hiddenGem,
      countryId: 'country',
      destinationId: 'destination',
      name: 'Saved free',
      description: '',
      location: GeoPoint(0, 0),
      categories: [PlaceCategory.beaches],
      popularity: 10,
      entry: EntryType.free,
    ),
    Place(
      id: 'another-free',
      kind: PlaceKind.attraction,
      countryId: 'country',
      destinationId: 'destination',
      name: 'Another free',
      description: '',
      location: GeoPoint(0, 0),
      popularity: 5,
      entry: EntryType.free,
    ),
  ];

  Catalog makeCatalog() => Catalog(
    const CatalogData(
      countries: [country],
      regions: [region],
      destinations: [destination],
      places: places,
      dishes: [],
    ),
    const [],
  );

  test('builds a non-repeating daily itinerary and fills extra days', () {
    final catalog = makeCatalog();
    final days = generateAiItinerary(
      catalog: catalog,
      destination: destination,
      dayCount: 5,
      pace: PlannerPace.relaxed,
      interests: {},
      budget: PlannerBudget.any,
      visitedPlaceIds: {},
      savedPlaceIds: {},
    );
    final placeIds = days
        .expand((day) => day.activities)
        .map((activity) => activity.placeId)
        .whereType<String>();

    expect(days, hasLength(5));
    expect(days.every((day) => day.activities.isNotEmpty), isTrue);
    expect(
      days.every(
        (day) => day.activities.length <= PlannerPace.relaxed.stopsPerDay,
      ),
      isTrue,
    );
    expect(placeIds.toSet(), hasLength(3));
    expect(
      days.last.activities.single.title,
      'Free time to explore Destination',
    );
  });

  test(
    'interests, saved places and free-entry preference influence ranking',
    () {
      final catalog = makeCatalog();
      final days = generateAiItinerary(
        catalog: catalog,
        destination: destination,
        dayCount: 1,
        pace: PlannerPace.relaxed,
        interests: {PlaceCategory.beaches},
        budget: PlannerBudget.preferFree,
        visitedPlaceIds: {},
        savedPlaceIds: {'saved-free'},
      );

      expect(days.single.activities.first.placeId, 'saved-free');
    },
  );

  test('keeps scheduled estimates within the per-traveler budget', () {
    final catalog = makeCatalog();
    const budget = 600.0;
    final days = generateAiItinerary(
      catalog: catalog,
      destination: destination,
      dayCount: 2,
      pace: PlannerPace.full,
      interests: {},
      budget: PlannerBudget.any,
      visitedPlaceIds: {},
      savedPlaceIds: {},
      budgetPerPerson: budget,
    );

    expect(days, hasLength(2));
    expect(
      days.fold<double>(0, (sum, day) => sum + day.estimatedCost),
      lessThanOrEqualTo(budget),
    );
    expect(
      days.every((day) => day.mealEstimate > 0 && day.transportEstimate > 0),
      isTrue,
    );
    expect(
      days
          .expand((day) => day.activities)
          .where((activity) => activity.placeId != null)
          .every(
            (activity) =>
                activity.startTime != null && activity.durationMinutes != null,
          ),
      isTrue,
    );
  });

  test('leaves unaffordable ticketed stops out of the itinerary', () {
    const costlyPlace = Place(
      id: 'costly',
      kind: PlaceKind.attraction,
      countryId: 'country',
      destinationId: 'destination',
      name: 'Costly ticket',
      description: '',
      location: GeoPoint(0, 0),
      entry: EntryType.paid,
      estimatedCost: 500,
    );
    final catalog = Catalog(
      const CatalogData(
        countries: [country],
        regions: [region],
        destinations: [destination],
        places: [costlyPlace],
        dishes: [],
      ),
      const [],
    );
    final days = generateAiItinerary(
      catalog: catalog,
      destination: destination,
      dayCount: 1,
      pace: PlannerPace.full,
      interests: {},
      budget: PlannerBudget.any,
      visitedPlaceIds: {},
      savedPlaceIds: {},
      budgetPerPerson: 100,
    );

    expect(days.single.activities.single.placeId, isNull);
    expect(days.single.estimatedCost, lessThanOrEqualTo(100));
  });

  test('reads older trip records and round-trips budget fields', () {
    final legacy = Trip.fromJson({
      'id': 'legacy',
      'title': 'Old trip',
      'destinationId': 'destination',
      'startDate': '2026-01-01T00:00:00.000',
      'createdAt': '2026-01-01T00:00:00.000',
      'days': [
        {
          'id': 'day',
          'activities': [
            {'id': 'activity', 'title': 'Old activity'},
          ],
        },
      ],
    });

    expect(legacy.travelers, 1);
    expect(legacy.estimatedCostPerPerson, 0);
    expect(legacy.budgetPerPersonPerWeek, 0);
    expect(legacy.durationWeeks, 1);
    final saved = legacy.copyWith(
      travelers: 2,
      budgetPerPerson: 5000,
      budgetPerPersonPerWeek: 5000,
      currencyCode: 'EGP',
      currencySymbol: 'ج.م.',
      days: [
        TripDay(
          id: 'day',
          mealEstimate: 100,
          transportEstimate: 50,
          activities: [
            TripActivity(
              id: 'activity',
              title: 'Stop',
              estimatedCost: 200,
              startTime: '9:00 AM',
              durationMinutes: 60,
            ),
          ],
        ),
      ],
    );
    final restored = Trip.fromJson(saved.toJson());
    expect(restored.estimatedCostPerPerson, 350);
    expect(restored.estimatedGroupCost, 700);
    expect(restored.currencyCode, 'EGP');
    expect(restored.budgetPerPersonPerWeek, 5000);
    expect(restored.totalBudgetPerPerson, 5000);
    expect(restored.totalBudget, 10000);
    expect(restored.dailyBudgetPerPerson, 5000);
    final clearedBudget = restored.copyWith(
      budgetPerPerson: 0,
      budgetPerPersonPerWeek: 0,
      budgetPerPersonPerDay: 0,
    );
    expect(clearedBudget.totalBudgetPerPerson, 0);
  });

  test('weekly budget totals scale by duration and travelers', () {
    final trip = Trip(
      id: 'weekly',
      title: 'Weekly trip',
      destinationId: 'destination',
      startDate: DateTime(2026, 1, 1),
      days: List.generate(
        14,
        (index) => TripDay(id: 'day-$index', activities: const []),
      ),
      createdAt: DateTime(2026, 1, 1),
      travelers: 3,
      budgetPerPerson: 20000,
      budgetPerPersonPerWeek: 10000,
    );

    expect(trip.durationWeeks, 2);
    expect(trip.totalBudgetPerPerson, 20000);
    expect(trip.totalBudget, 60000);
  });

  test('daily budget totals scale by exact days and travelers', () {
    final trip = Trip(
      id: 'daily',
      title: 'Daily budget trip',
      destinationId: 'destination',
      startDate: DateTime(2026, 1, 1),
      days: List.generate(
        3,
        (index) => TripDay(id: 'day-$index', activities: const []),
      ),
      createdAt: DateTime(2026, 1, 1),
      travelers: 2,
      budgetPerPerson: 7500,
      budgetPerPersonPerDay: 2500,
    );

    expect(trip.dailyBudgetPerPerson, 2500);
    expect(trip.totalBudgetPerPerson, 7500);
    expect(trip.totalBudget, 15000);
    expect(Trip.fromJson(trip.toJson()).budgetPerPersonPerDay, 2500);
  });

  test('bundled catalog includes Egyptian destinations, places and credited photos', () async {
    final data = await const BundledCatalogRepository(
      simulatedLatency: Duration.zero,
    ).load();
    final egyptDestinations = data.destinations
        .where((item) => item.countryId == 'eg')
        .toList();
    final egyptPlaces = data.places
        .where((item) => item.countryId == 'eg')
        .toList();
    final egyptGovernorates = data.regions
        .where(
          (region) => region.countryId == 'eg' && region.kind == 'Governorate',
        )
        .toList();

    expect(
      data.countries.any(
        (country) => country.id == 'eg' && country.currencyCode == 'EGP',
      ),
      isTrue,
    );
    expect(
      egyptDestinations.map((item) => item.id),
      containsAll(['cairo', 'giza', 'luxor-egypt', 'aswan', 'alexandria']),
    );
    expect(egyptGovernorates, hasLength(27));
    expect(egyptPlaces.length, greaterThanOrEqualTo(29));
    final importedEgyptPlaces = egyptPlaces
        .where((place) => place.source == DataSource.wikidata)
        .toList();
    expect(importedEgyptPlaces, isNotEmpty);
    expect(importedEgyptPlaces.every((place) => place.about != null), isTrue);
    expect(
      egyptDestinations.firstWhere((item) => item.id == 'giza').photo?.author,
      isNotEmpty,
    );
    expect(
      egyptPlaces
          .firstWhere((item) => item.id == 'giza.pyramids')
          .photo
          ?.license,
      contains('CC BY'),
    );
  });
}
