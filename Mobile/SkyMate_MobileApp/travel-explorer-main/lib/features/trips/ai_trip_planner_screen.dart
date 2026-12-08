import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../application/catalog.dart';
import '../../application/providers.dart';
import '../../core/router/routes.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/directions.dart';
import '../../core/utils/labels.dart';
import '../../core/widgets/common.dart';
import '../../core/widgets/media.dart';
import '../../domain/entities/geography.dart';
import '../../domain/entities/place.dart';
import '../../domain/entities/trip_currency.dart';
import '../../domain/entities/user_activity.dart';
import 'ai_itinerary_generator.dart';

class AiTripPlannerScreen extends ConsumerStatefulWidget {
  const AiTripPlannerScreen({super.key});

  @override
  ConsumerState<AiTripPlannerScreen> createState() =>
      _AiTripPlannerScreenState();
}

class _AiTripPlannerScreenState extends ConsumerState<AiTripPlannerScreen> {
  String? _destinationId;
  DateTime _start = DateTime.now().add(const Duration(days: 7));
  int _days = 7;
  PlannerPace _pace = PlannerPace.balanced;
  PlannerBudget _budget = PlannerBudget.any;
  final _budgetController = TextEditingController(text: '1700');
  final _notesController = TextEditingController();
  int _travelers = 1;
  TripCurrency _currency = TripCurrency.egp;
  List<TripDay>? _preview;
  final Set<PlaceCategory> _interests = {
    PlaceCategory.food,
    PlaceCategory.viewpoints,
  };
  bool _generating = false;

  @override
  void dispose() {
    _budgetController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final date = await showDatePicker(
      context: context,
      initialDate: _start,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365 * 2)),
    );
    if (date != null) setState(() => _start = date);
  }

  Future<void> _generate(Catalog catalog, Destination destination) async {
    final budget = double.tryParse(_budgetController.text.trim());
    if (budget == null || !budget.isFinite || budget <= 0) {
      showSnack(
        context,
        'Enter a daily budget per traveler greater than zero.',
      );
      return;
    }

    setState(() => _generating = true);
    try {
      final visited = {
        for (final visit in ref.read(visitsProvider))
          if (catalog.place(visit.subjectId) != null) visit.subjectId,
      };
      final saved = {
        for (final item in ref.read(bucketProvider))
          if (catalog.place(item.subjectId) != null) item.subjectId,
      };
      final totalBudgetPerPerson = budget * _days;
      final days = generateAiItinerary(
        catalog: catalog,
        destination: destination,
        dayCount: _days,
        pace: _pace,
        interests: _interests,
        budget: _budget,
        visitedPlaceIds: visited,
        savedPlaceIds: saved,
        budgetPerPerson: totalBudgetPerPerson,
        currencyCode: _currency.code,
      );
      setState(() => _preview = days);
    } catch (error) {
      if (mounted) showSnack(context, 'Could not build your plan: $error');
    } finally {
      if (mounted) setState(() => _generating = false);
    }
  }

  Future<void> _save(Catalog catalog, Destination destination) async {
    final days = _preview;
    final dailyBudget = double.tryParse(_budgetController.text.trim());
    if (days == null ||
        dailyBudget == null ||
        !dailyBudget.isFinite ||
        dailyBudget <= 0) {
      return;
    }

    setState(() => _generating = true);
    try {
      final trips = ref.read(tripsProvider.notifier);
      final created = await trips.create(
        title: 'AI plan · ${destination.name}',
        destinationId: destination.id,
        start: _start,
        days: _days,
        travelers: _travelers,
        budgetPerPerson: dailyBudget * _days,
        budgetPerPersonPerDay: dailyBudget,
        currencyCode: _currency.code,
        currencySymbol: _currency.symbol,
        travelNotes: _notesController.text.trim(),
      );
      final trip = created.copyWith(days: days);
      await trips.put(trip);
      if (mounted) context.pushReplacement(Routes.trip(trip.id));
    } catch (error) {
      if (mounted) showSnack(context, 'Could not save your plan: $error');
    } finally {
      if (mounted) setState(() => _generating = false);
    }
  }

  Future<void> _swapStop(
    Catalog catalog,
    Destination destination,
    int dayIndex,
    TripActivity activity,
    List<TripDay> plan,
  ) async {
    final dailyBudget = double.tryParse(_budgetController.text.trim()) ?? 0;
    final totalBudgetPerPerson = dailyBudget * _days;
    final usedIds = plan
        .expand((day) => day.activities)
        .where((item) => item.id != activity.id)
        .map((item) => item.placeId)
        .whereType<String>()
        .toSet();
    final day = plan[dayIndex];
    final maxCost =
        (totalBudgetPerPerson / plan.length) -
        day.estimatedCost +
        activity.estimatedCost;
    final alternatives = catalog
        .placesAt(destination.id)
        .where(
          (place) =>
              !usedIds.contains(place.id) &&
              estimatePlaceCost(
                    place,
                    dailyBudget: totalBudgetPerPerson / plan.length,
                    currencyCode: _currency.code,
                  ) <=
                  maxCost,
        )
        .toList();
    if (alternatives.isEmpty) {
      showSnack(context, 'No alternative fits the remaining daily budget.');
      return;
    }
    final chosen = await showModalBottomSheet<Place>(
      context: context,
      isScrollControlled: true,
      builder: (context) => SafeArea(
        child: ListView(
          shrinkWrap: true,
          padding: const EdgeInsets.all(AppSpace.gutter),
          children: [
            Text('Swap stop', style: context.text.titleLarge),
            for (final place in alternatives)
              ListTile(
                leading: SizedBox(
                  width: 56,
                  height: 56,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(AppRadius.md),
                    child: PlaceCover(place: place),
                  ),
                ),
                title: Text(place.name),
                subtitle: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${place.kind.label} · ${place.visitDuration ?? 'Flexible visit'}',
                    ),
                    if (place.photo != null) PhotoCredit(photo: place.photo!),
                  ],
                ),
                onTap: () => Navigator.pop(context, place),
              ),
          ],
        ),
      ),
    );
    if (chosen == null || !mounted) return;
    final replacement = activity.copyWith(
      title: chosen.name,
      placeId: chosen.id,
      estimatedCost: estimatePlaceCost(
        chosen,
        dailyBudget: totalBudgetPerPerson / plan.length,
        currencyCode: _currency.code,
      ),
      durationMinutes: chosen.isFood ? 60 : 90,
    );
    final updated = [...plan];
    updated[dayIndex] = day.copyWith(
      activities: [
        for (final item in day.activities)
          if (item.id == activity.id) replacement else item,
      ],
    );
    setState(() => _preview = updated);
  }

  @override
  Widget build(BuildContext context) {
    final countryId = ref.watch(selectedCountryIdProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Plan with AI')),
      body: AsyncView(
        value: ref.watch(catalogProvider),
        builder: (catalog) {
          final destinations = catalog
              .destinationsIn(countryId: countryId)
              .where(
                (destination) => catalog.placesAt(destination.id).isNotEmpty,
              )
              .toList();
          if (destinations.isEmpty) {
            return EmptyState(
              icon: Icons.travel_explore_rounded,
              title: 'No destinations to plan yet',
              message: 'Choose a country with places in its guide.',
              actionLabel: 'Change country',
              onAction: () => context.push(Routes.countries),
            );
          }

          final selectedId = destinations.any((d) => d.id == _destinationId)
              ? _destinationId!
              : destinations.first.id;
          final selectedDestination = destinations.firstWhere(
            (d) => d.id == selectedId,
          );
          final currencyCode = _currency.code;
          final currencySymbol = _currency.symbol;
          final dailyBudget =
              double.tryParse(_budgetController.text.trim()) ?? 0;
          return ListView(
            padding: const EdgeInsets.fromLTRB(
              AppSpace.gutter,
              AppSpace.md,
              AppSpace.gutter,
              AppSpace.xxxl,
            ),
            children: [
              _PlannerIntro(),
              const SizedBox(height: AppSpace.lg),
              DropdownButtonFormField<String>(
                key: ValueKey(selectedId),
                initialValue: selectedId,
                isExpanded: true,
                decoration: const InputDecoration(
                  labelText: 'Destination',
                  prefixIcon: Icon(Icons.place_outlined),
                ),
                items: [
                  for (final destination in destinations)
                    DropdownMenuItem(
                      value: destination.id,
                      child: Text(
                        '${destination.name} · ${catalog.region(destination.regionId)?.name ?? ''}',
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                ],
                onChanged: (value) => setState(() {
                  _destinationId = value;
                  _preview = null;
                }),
              ),
              const SizedBox(height: AppSpace.md),
              _DateAndDuration(
                start: _start,
                days: _days,
                onPickDate: () async {
                  await _pickDate();
                  if (mounted) setState(() => _preview = null);
                },
                onDaysChanged: (value) => setState(() {
                  _days = value;
                  _preview = null;
                }),
              ),
              const SizedBox(height: AppSpace.lg),
              TextField(
                controller: _budgetController,
                keyboardType: const TextInputType.numberWithOptions(
                  decimal: true,
                ),
                decoration: InputDecoration(
                  labelText: 'Daily budget per traveler',
                  prefixText: '$currencySymbol ',
                  suffixText: currencyCode,
                  prefixIcon: const Icon(Icons.account_balance_wallet_outlined),
                ),
                onChanged: (_) => setState(() => _preview = null),
              ),
              const SizedBox(height: AppSpace.sm),
              Row(
                children: [
                  const Icon(Icons.people_outline_rounded),
                  const SizedBox(width: AppSpace.md),
                  Expanded(
                    child: Text('Travelers', style: context.text.titleSmall),
                  ),
                  IconButton(
                    tooltip: 'Fewer travelers',
                    onPressed: _travelers > 1
                        ? () => setState(() {
                            _travelers--;
                            _preview = null;
                          })
                        : null,
                    icon: const Icon(Icons.remove_circle_outline_rounded),
                  ),
                  Text('$_travelers', style: context.text.titleMedium),
                  IconButton(
                    tooltip: 'More travelers',
                    onPressed: _travelers < 20
                        ? () => setState(() {
                            _travelers++;
                            _preview = null;
                          })
                        : null,
                    icon: const Icon(Icons.add_circle_outline_rounded),
                  ),
                ],
              ),
              const SizedBox(height: AppSpace.sm),
              DropdownButtonFormField<TripCurrency>(
                key: ValueKey(_currency),
                initialValue: _currency,
                isExpanded: true,
                decoration: const InputDecoration(
                  labelText: 'Budget currency',
                  prefixIcon: Icon(Icons.currency_exchange_rounded),
                ),
                items: [
                  for (final currency in TripCurrency.values)
                    DropdownMenuItem(
                      value: currency,
                      child: Text('${currency.code} · ${currency.label}'),
                    ),
                ],
                onChanged: (currency) {
                  if (currency != null) {
                    setState(() {
                      _currency = currency;
                      _preview = null;
                    });
                  }
                },
              ),
              Text(
                'Total trip budget: ${_money(dailyBudget * _days * _travelers, currencySymbol)} '
                '(${_money(dailyBudget, currencySymbol)} × $_days days per traveler)',
                style: context.text.bodySmall,
              ),
              const SizedBox(height: AppSpace.md),
              TextField(
                controller: _notesController,
                minLines: 2,
                maxLines: 4,
                maxLength: 300,
                textCapitalization: TextCapitalization.sentences,
                decoration: const InputDecoration(
                  labelText: 'Anything else we should know?',
                  hintText: 'e.g. travelling with children, avoid long walks, vegetarian food',
                  prefixIcon: Icon(Icons.notes_rounded),
                ),
                onChanged: (_) => setState(() => _preview = null),
              ),
              const SizedBox(height: AppSpace.lg),
              Text('What are you into?', style: context.text.titleSmall),
              const SizedBox(height: AppSpace.sm),
              Wrap(
                spacing: AppSpace.sm,
                runSpacing: AppSpace.xs,
                children: [
                  for (final category in PlaceCategory.values)
                    FilterChip(
                      avatar: Icon(category.icon, size: 17),
                      label: Text(category.label),
                      selected: _interests.contains(category),
                      onSelected: (selected) => setState(() {
                        if (selected) {
                          _interests.add(category);
                        } else {
                          _interests.remove(category);
                        }
                        _preview = null;
                      }),
                    ),
                ],
              ),
              const SizedBox(height: AppSpace.lg),
              Text('Daily pace', style: context.text.titleSmall),
              const SizedBox(height: AppSpace.sm),
              Wrap(
                spacing: AppSpace.sm,
                children: [
                  for (final pace in PlannerPace.values)
                    ChoiceChip(
                      label: Text('${pace.label} · ${pace.stopsPerDay}/day'),
                      selected: _pace == pace,
                      onSelected: (_) => setState(() {
                        _pace = pace;
                        _preview = null;
                      }),
                    ),
                ],
              ),
              const SizedBox(height: AppSpace.lg),
              Text('Spending preference', style: context.text.titleSmall),
              const SizedBox(height: AppSpace.sm),
              Wrap(
                spacing: AppSpace.sm,
                children: [
                  ChoiceChip(
                    label: const Text('Any'),
                    selected: _budget == PlannerBudget.any,
                    onSelected: (_) => setState(() {
                      _budget = PlannerBudget.any;
                      _preview = null;
                    }),
                  ),
                  ChoiceChip(
                    label: const Text('Prefer free places'),
                    selected: _budget == PlannerBudget.preferFree,
                    onSelected: (_) => setState(() {
                      _budget = PlannerBudget.preferFree;
                      _preview = null;
                    }),
                  ),
                ],
              ),
              const SizedBox(height: AppSpace.xs),
              Text(
                'The planner uses your offline guide and prioritizes saved places and selected interests. '
                'Prices are rough planning estimates in $currencyCode; confirm tickets, meals and transport locally.',
                style: context.text.bodySmall,
              ),
              const SizedBox(height: AppSpace.xl),
              FilledButton.icon(
                onPressed: _generating
                    ? null
                    : () => _generate(catalog, selectedDestination),
                icon: _generating
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.auto_awesome_rounded),
                label: Text(
                  _generating
                      ? 'Building your itinerary…'
                      : _preview == null
                      ? 'Generate itinerary preview'
                      : 'Refresh itinerary preview',
                ),
              ),
              if (_preview case final plan?) ...[
                const SizedBox(height: AppSpace.xl),
                _PlanPreview(
                  catalog: catalog,
                  destination: selectedDestination,
                  days: plan,
                  startDate: _start,
                  travelers: _travelers,
                  currencySymbol: currencySymbol,
                  onSwap: (dayIndex, activity) => _swapStop(
                    catalog,
                    selectedDestination,
                    dayIndex,
                    activity,
                    plan,
                  ),
                ),
                const SizedBox(height: AppSpace.md),
                OutlinedButton.icon(
                  onPressed: _generating
                      ? null
                      : () => setState(() => _preview = null),
                  icon: const Icon(Icons.tune_rounded),
                  label: const Text('Tweak travel brief'),
                ),
                const SizedBox(height: AppSpace.sm),
                FilledButton.icon(
                  onPressed: _generating
                      ? null
                      : () => _save(catalog, selectedDestination),
                  icon: const Icon(Icons.bookmark_add_outlined),
                  label: const Text('Save this trip'),
                ),
              ],
              const SizedBox(height: AppSpace.sm),
              Text(
                'Runs on this device. No account, API key, or internet required.',
                textAlign: TextAlign.center,
                style: context.text.bodySmall,
              ),
            ],
          );
        },
      ),
    );
  }
}

class _PlannerIntro extends StatelessWidget {
  const _PlannerIntro();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpace.lg),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AppColors.deepTeal, AppColors.oceanBlue],
        ),
        borderRadius: AppRadius.lgAll,
      ),
      child: Row(
        children: [
          const Icon(Icons.auto_awesome_rounded, color: Colors.white, size: 30),
          const SizedBox(width: AppSpace.md),
          Expanded(
            child: Text(
              'Choose a destination and your travel style. The on-device planner will arrange guide places into days.',
              style: context.text.bodyMedium?.copyWith(color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }
}

class _PlanPreview extends StatelessWidget {
  const _PlanPreview({
    required this.catalog,
    required this.destination,
    required this.days,
    required this.startDate,
    required this.travelers,
    required this.currencySymbol,
    required this.onSwap,
  });

  final Catalog catalog;
  final Destination destination;
  final List<TripDay> days;
  final DateTime startDate;
  final int travelers;
  final String currencySymbol;
  final Future<void> Function(int dayIndex, TripActivity activity) onSwap;

  @override
  Widget build(BuildContext context) {
    final total = days.fold<double>(0, (sum, day) => sum + day.estimatedCost);
    final attractions = days.fold<double>(
      0,
      (sum, day) =>
          sum +
          day.activities.fold<double>(
            0,
            (daySum, activity) => daySum + activity.estimatedCost,
          ),
    );
    final meals = days.fold<double>(0, (sum, day) => sum + day.mealEstimate);
    final transport = days.fold<double>(
      0,
      (sum, day) => sum + day.transportEstimate,
    );
    final stops = days
        .expand((day) => day.activities)
        .map((activity) => catalog.place(activity.placeId))
        .whereType<Place>()
        .toList();
    final firstStop = stops.isEmpty ? null : stops.first;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Your plan · ${days.length} days', style: context.text.titleLarge),
        const SizedBox(height: AppSpace.md),
        SurfaceCard(
          padding: EdgeInsets.zero,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                height: 150,
                child: ClipRRect(
                  borderRadius: const BorderRadius.vertical(
                    top: Radius.circular(20),
                  ),
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      DestinationCover(destination: destination),
                      Container(color: Colors.black.withValues(alpha: 0.3)),
                      if (destination.photo != null)
                        Positioned(
                          right: AppSpace.sm,
                          top: AppSpace.sm,
                          child: ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 180),
                            child: PhotoCredit(photo: destination.photo!),
                          ),
                        ),
                      Positioned(
                        left: AppSpace.md,
                        right: AppSpace.md,
                        bottom: AppSpace.md,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              destination.name,
                              style: context.text.titleLarge?.copyWith(
                                color: Colors.white,
                              ),
                            ),
                            Text(
                              '${days.length} days · ${travelers == 1 ? '1 traveler' : '$travelers travelers'}',
                              style: context.text.bodyMedium?.copyWith(
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(AppSpace.md),
                child: Column(
                  children: [
                    _BudgetLine(
                      label: 'Tickets & planned stops',
                      amount: attractions,
                      currencySymbol: currencySymbol,
                    ),
                    _BudgetLine(
                      label: 'Meals',
                      amount: meals,
                      currencySymbol: currencySymbol,
                    ),
                    _BudgetLine(
                      label: 'Local transport',
                      amount: transport,
                      currencySymbol: currencySymbol,
                    ),
                    const Divider(),
                    _BudgetLine(
                      label: 'Estimated per traveler',
                      amount: total,
                      currencySymbol: currencySymbol,
                      emphasize: true,
                    ),
                    _BudgetLine(
                      label: 'Estimated group total',
                      amount: total * travelers,
                      currencySymbol: currencySymbol,
                      emphasize: true,
                    ),
                    const SizedBox(height: AppSpace.sm),
                    Text(
                      'Planning estimates only. Entry prices, meals and transport can change; confirm locally.',
                      style: context.text.bodySmall,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: AppSpace.md),
        OutlinedButton.icon(
          onPressed: () => openDirections(
            context,
            firstStop?.location ?? destination.center,
          ),
          icon: const Icon(Icons.map_outlined),
          label: const Text('Open destination map'),
        ),
        const SizedBox(height: AppSpace.lg),
        for (var dayIndex = 0; dayIndex < days.length; dayIndex++) ...[
          Text(
            'Day ${dayIndex + 1} · ${formatDayMonth(startDate.add(Duration(days: dayIndex)))} · '
            '${_money(days[dayIndex].estimatedCost, currencySymbol)}',
            style: context.text.titleMedium,
          ),
          const SizedBox(height: AppSpace.sm),
          SurfaceCard(
            padding: const EdgeInsets.symmetric(vertical: AppSpace.xs),
            child: Column(
              children: [
                for (final activity in days[dayIndex].activities)
                  Builder(
                    builder: (context) {
                      final place = catalog.place(activity.placeId);
                      return ListTile(
                        leading: place == null
                            ? CircleAvatar(
                                backgroundColor:
                                    context.colors.primaryContainer,
                                child: Text(
                                  activity.startTime ?? '–',
                                  style: context.text.labelSmall,
                                ),
                              )
                            : SizedBox(
                                width: 48,
                                height: 48,
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(
                                    AppRadius.md,
                                  ),
                                  child: PlaceCover(place: place),
                                ),
                              ),
                        title: Text(activity.title),
                        subtitle: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${activity.startTime ?? 'Flexible time'} · '
                              '${_durationLabel(activity.durationMinutes)}'
                              '${activity.estimatedCost > 0 ? ' · ${_money(activity.estimatedCost, currencySymbol)}' : ''}',
                            ),
                            if (place?.photo != null)
                              PhotoCredit(photo: place!.photo!),
                          ],
                        ),
                        trailing: IconButton(
                          tooltip: 'Swap this stop',
                          onPressed: () => onSwap(dayIndex, activity),
                          icon: const Icon(Icons.swap_horiz_rounded),
                        ),
                      );
                    },
                  ),
                const Divider(height: 1),
                Padding(
                  padding: const EdgeInsets.all(AppSpace.md),
                  child: Row(
                    children: [
                      const Icon(Icons.restaurant_outlined, size: 18),
                      const SizedBox(width: AppSpace.xs),
                      Expanded(
                        child: Text(
                          'Meals · ${_money(days[dayIndex].mealEstimate, currencySymbol)}',
                        ),
                      ),
                      const Icon(Icons.directions_transit_outlined, size: 18),
                      const SizedBox(width: AppSpace.xs),
                      Text(
                        _money(
                          days[dayIndex].transportEstimate,
                          currencySymbol,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpace.md),
        ],
      ],
    );
  }
}

class _BudgetLine extends StatelessWidget {
  const _BudgetLine({
    required this.label,
    required this.amount,
    required this.currencySymbol,
    this.emphasize = false,
  });

  final String label;
  final double amount;
  final String currencySymbol;
  final bool emphasize;

  @override
  Widget build(BuildContext context) {
    final style = emphasize ? context.text.titleSmall : context.text.bodyMedium;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Expanded(child: Text(label, style: style)),
          Text(_money(amount, currencySymbol), style: style),
        ],
      ),
    );
  }
}

String _money(double amount, String symbol) =>
    '$symbol ${amount.round().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',')}';

String _durationLabel(int? minutes) {
  if (minutes == null) return 'Flexible visit';
  if (minutes < 60) return '$minutes min';
  final hours = minutes ~/ 60;
  final remainingMinutes = minutes % 60;
  return remainingMinutes == 0
      ? '$hours hr'
      : '$hours hr $remainingMinutes min';
}

class _DateAndDuration extends StatelessWidget {
  const _DateAndDuration({
    required this.start,
    required this.days,
    required this.onPickDate,
    required this.onDaysChanged,
  });

  final DateTime start;
  final int days;
  final VoidCallback onPickDate;
  final ValueChanged<int> onDaysChanged;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        OutlinedButton.icon(
          onPressed: onPickDate,
          icon: const Icon(Icons.calendar_today_rounded),
          label: Text(formatDate(start), overflow: TextOverflow.ellipsis),
        ),
        Row(
          children: [
            IconButton(
              tooltip: 'Fewer days',
              onPressed: days > 1 ? () => onDaysChanged(days - 1) : null,
              icon: const Icon(Icons.remove_circle_outline_rounded),
            ),
            Expanded(
              child: Text(
                '$days ${days == 1 ? 'day' : 'days'}',
                textAlign: TextAlign.center,
                style: context.text.titleSmall,
              ),
            ),
            IconButton(
              tooltip: 'More days',
              onPressed: days < 365 ? () => onDaysChanged(days + 1) : null,
              icon: const Icon(Icons.add_circle_outline_rounded),
            ),
          ],
        ),
      ],
    );
  }
}
