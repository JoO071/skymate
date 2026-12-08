import 'package:uuid/uuid.dart';

import '../../application/catalog.dart';
import '../../domain/entities/geography.dart';
import '../../domain/entities/place.dart';
import '../../domain/entities/user_activity.dart';

enum PlannerPace {
  relaxed('Relaxed', 2),
  balanced('Balanced', 3),
  full('Full', 4);

  const PlannerPace(this.label, this.stopsPerDay);
  final String label;
  final int stopsPerDay;
}

enum PlannerBudget { any, preferFree }

List<TripDay> generateAiItinerary({
  required Catalog catalog,
  required Destination destination,
  required int dayCount,
  required PlannerPace pace,
  required Set<PlaceCategory> interests,
  required PlannerBudget budget,
  required Set<String> visitedPlaceIds,
  required Set<String> savedPlaceIds,
  double budgetPerPerson = 1000,
  String currencyCode = 'USD',
}) {
  final candidates = catalog.placesAt(destination.id).toList()
    ..sort((a, b) {
      final score =
          _score(
            b,
            interests: interests,
            budget: budget,
            visitedPlaceIds: visitedPlaceIds,
            savedPlaceIds: savedPlaceIds,
          ).compareTo(
            _score(
              a,
              interests: interests,
              budget: budget,
              visitedPlaceIds: visitedPlaceIds,
              savedPlaceIds: savedPlaceIds,
            ),
          );
      return score != 0 ? score : a.name.compareTo(b.name);
    });

  var nextPlace = 0;
  final days = <TripDay>[];
  for (var dayIndex = 0; dayIndex < dayCount; dayIndex++) {
    final dailyBudget = budgetPerPerson / dayCount;
    final mealEstimate = dailyBudget * 0.25;
    final transportEstimate = dailyBudget * 0.15;
    var activitiesBudget = dailyBudget - mealEstimate - transportEstimate;
    final activities = <TripActivity>[];
    var clockMinutes = 9 * 60;

    while (nextPlace < candidates.length &&
        activities.length < pace.stopsPerDay) {
      final place = candidates[nextPlace++];
      final cost = estimatePlaceCost(
        place,
        dailyBudget: dailyBudget,
        currencyCode: currencyCode,
      );
      if (cost > activitiesBudget) continue;

      activitiesBudget -= cost;
      final duration = _durationMinutes(place);
      activities.add(
        TripActivity(
          id: const Uuid().v4(),
          title: place.name,
          placeId: place.id,
          estimatedCost: cost,
          startTime: _clockLabel(clockMinutes),
          durationMinutes: duration,
        ),
      );
      clockMinutes += duration + 45;
    }

    if (activities.isEmpty) {
      activities.add(
        TripActivity(
          id: const Uuid().v4(),
          title: 'Free time to explore ${destination.name}',
        ),
      );
    }
    days.add(
      TripDay(
        id: const Uuid().v4(),
        activities: activities,
        mealEstimate: mealEstimate,
        transportEstimate: transportEstimate,
      ),
    );
  }
  return days;
}

double estimatePlaceCost(
  Place place, {
  required double dailyBudget,
  required String currencyCode,
}) {
  if (place.isFood) return 0;
  if (place.estimatedCost != null) {
    return place.estimatedCost!.clamp(0, double.infinity).toDouble();
  }
  return switch (place.entry) {
    EntryType.free => 0,
    EntryType.paid => dailyBudget * 0.15,
    EntryType.unknown => dailyBudget * (currencyCode == 'EGP' ? 0.08 : 0.05),
  };
}

int _durationMinutes(Place place) {
  if (place.isFood) return 60;
  final duration = place.visitDuration?.toLowerCase() ?? '';
  if (duration.contains('half day')) return 180;
  if (duration.contains('full day')) return 300;
  if (duration.contains('hour')) {
    final value = RegExp(r'\d+').firstMatch(duration)?.group(0);
    if (value != null) return int.parse(value) * 60;
  }
  return 90;
}

String _clockLabel(int minutes) {
  final hour = minutes ~/ 60;
  final minute = minutes % 60;
  final period = hour < 12 ? 'AM' : 'PM';
  final displayHour = hour % 12 == 0 ? 12 : hour % 12;
  return '$displayHour:${minute.toString().padLeft(2, '0')} $period';
}

int _score(
  Place place, {
  required Set<PlaceCategory> interests,
  required PlannerBudget budget,
  required Set<String> visitedPlaceIds,
  required Set<String> savedPlaceIds,
}) {
  var score = place.popularity;
  score += place.categories.where(interests.contains).length * 40;
  if (place.isFood && interests.contains(PlaceCategory.food)) score += 40;
  if (place.isHiddenGem) score += 8;
  if (savedPlaceIds.contains(place.id)) score += 24;
  if (visitedPlaceIds.contains(place.id)) score -= 18;
  if (budget == PlannerBudget.preferFree) {
    score += switch (place.entry) {
      EntryType.free => 12,
      EntryType.paid => -12,
      EntryType.unknown => 0,
    };
  }
  return score;
}
