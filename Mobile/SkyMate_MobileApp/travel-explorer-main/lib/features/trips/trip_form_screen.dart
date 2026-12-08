import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../application/providers.dart';
import '../../core/router/routes.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/labels.dart';
import '../../core/widgets/common.dart';
import '../../core/widgets/media.dart';
import '../../domain/entities/trip_currency.dart';
import '../../domain/entities/user_activity.dart';

const _maxTripDays = 365;

/// Create a trip, or edit its itinerary brief and daily budget.
class TripFormScreen extends ConsumerStatefulWidget {
  const TripFormScreen({super.key, this.tripId, this.destinationId});
  final String? tripId;
  final String? destinationId;

  @override
  ConsumerState<TripFormScreen> createState() => _TripFormScreenState();
}

class _TripFormScreenState extends ConsumerState<TripFormScreen> {
  final _title = TextEditingController();
  final _dailyBudget = TextEditingController();
  final _notes = TextEditingController();
  String? _destId;
  DateTime _start = DateTime.now().add(const Duration(days: 7));
  int _days = 7;
  int _travelers = 1;
  TripCurrency _currency = TripCurrency.egp;
  Trip? _existing;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _destId = widget.destinationId;
    final t = widget.tripId == null
        ? null
        : ref.read(tripProvider(widget.tripId!));
    if (t != null) {
      _existing = t;
      _title.text = t.title;
      _destId = t.destinationId;
      _start = t.startDate;
      _days = t.days.length.clamp(1, _maxTripDays).toInt();
      _travelers = t.travelers.clamp(1, 20);
      _currency = TripCurrency.fromCode(t.currencyCode);
      _dailyBudget.text = _amountText(t.dailyBudgetPerPerson);
      _notes.text = t.travelNotes;
    }
  }

  @override
  void dispose() {
    _title.dispose();
    _dailyBudget.dispose();
    _notes.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (_saving) return;
    if (_destId == null) {
      showSnack(context, 'Choose a destination');
      return;
    }
    final budgetText = _dailyBudget.text.trim();
    final dailyBudget = budgetText.isEmpty ? 0.0 : double.tryParse(budgetText);
    if (dailyBudget == null || !dailyBudget.isFinite || dailyBudget < 0) {
      showSnack(context, 'Enter a valid daily budget or leave it empty');
      return;
    }

    final cat = ref.read(catalogProvider).value;
    final name = _title.text.trim().isEmpty
        ? '${cat?.destination(_destId)?.name ?? 'My'} Trip'
        : _title.text.trim();
    final dayCount = _days;
    final totalBudgetPerPerson = dailyBudget * _days;
    setState(() => _saving = true);
    final n = ref.read(tripsProvider.notifier);
    try {
      if (_existing == null) {
        final trip = await n.create(
          title: name,
          destinationId: _destId!,
          start: _start,
          days: dayCount,
          travelers: _travelers,
          budgetPerPerson: totalBudgetPerPerson,
          budgetPerPersonPerDay: dailyBudget,
          currencyCode: _currency.code,
          currencySymbol: _currency.symbol,
          travelNotes: _notes.text.trim(),
        );
        if (mounted) context.pushReplacement(Routes.trip(trip.id));
        return;
      }

      final days = [..._existing!.days];
      if (dayCount > days.length) {
        days.addAll([
          for (var i = days.length; i < dayCount; i++)
            TripDay(id: uuid.v4(), activities: const []),
        ]);
      } else if (dayCount < days.length) {
        final overflowDays = days.sublist(dayCount);
        final lastDay = days[dayCount - 1];
        days
          ..removeRange(dayCount, days.length)
          ..[dayCount - 1] = lastDay.copyWith(
            activities: [
              ...lastDay.activities,
              ...overflowDays.expand((day) => day.activities),
            ],
            mealEstimate:
                lastDay.mealEstimate +
                overflowDays.fold<double>(
                  0,
                  (sum, day) => sum + day.mealEstimate,
                ),
            transportEstimate:
                lastDay.transportEstimate +
                overflowDays.fold<double>(
                  0,
                  (sum, day) => sum + day.transportEstimate,
                ),
          );
      }
      if (_existing!.destinationId != _destId) {
        for (var dayIndex = 0; dayIndex < days.length; dayIndex++) {
          days[dayIndex] = days[dayIndex].copyWith(
            activities: [
              for (final activity in days[dayIndex].activities)
                TripActivity(
                  id: activity.id,
                  title: activity.title,
                  done: activity.done,
                  estimatedCost: activity.estimatedCost,
                  startTime: activity.startTime,
                  durationMinutes: activity.durationMinutes,
                ),
            ],
          );
        }
      }
      await n.put(
        _existing!.copyWith(
          title: name,
          destinationId: _destId,
          startDate: _start,
          days: days,
          travelers: _travelers,
          budgetPerPerson: totalBudgetPerPerson,
          budgetPerPersonPerWeek: 0,
          budgetPerPersonPerDay: dailyBudget,
          currencyCode: _currency.code,
          currencySymbol: _currency.symbol,
          travelNotes: _notes.text.trim(),
        ),
      );
      if (mounted) context.pop();
    } catch (error) {
      if (mounted) showSnack(context, 'Could not save your trip: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final countryId = ref.watch(selectedCountryIdProvider);
    return Scaffold(
      appBar: AppBar(
        title: Text(_existing == null ? 'Plan a trip' : 'Edit trip'),
      ),
      body: AsyncView(
        value: ref.watch(catalogProvider),
        builder: (cat) {
          final dests = cat.destinationsIn(countryId: countryId);
          if (_destId != null &&
              !dests.any((d) => d.id == _destId) &&
              cat.destination(_destId) != null) {
            dests.insert(0, cat.destination(_destId)!);
          }
          final destination = _destId == null
              ? null
              : cat.destination(_destId!);
          final dailyBudget = double.tryParse(_dailyBudget.text) ?? 0;
          final totalBudget = dailyBudget * _days;
          return ListView(
            padding: const EdgeInsets.all(AppSpace.gutter),
            children: [
              TextField(
                controller: _title,
                textCapitalization: TextCapitalization.words,
                decoration: const InputDecoration(
                  labelText: 'Trip name',
                  hintText: 'A few days in Cairo',
                ),
              ),
              const SizedBox(height: AppSpace.md),
              DropdownButtonFormField<String>(
                initialValue: _destId,
                isExpanded: true,
                decoration: const InputDecoration(labelText: 'Destination'),
                items: [
                  for (final d in dests)
                    DropdownMenuItem(
                      value: d.id,
                      child: Text(
                        '${d.name} · ${cat.region(d.regionId)?.name ?? ''}',
                      ),
                    ),
                ],
                onChanged: (v) => setState(() => _destId = v),
              ),
              if (destination != null) ...[
                const SizedBox(height: AppSpace.sm),
                Text(
                  'Recommended: ${destination.recommendedDuration} · '
                  'best ${monthRange(destination.season.bestMonths)}',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: AppSpace.md),
                ClipRRect(
                  borderRadius: BorderRadius.circular(20),
                  child: SizedBox(
                    height: 150,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        DestinationCover(destination: destination),
                        const BottomScrim(strength: 0.55),
                        Positioned(
                          left: AppSpace.md,
                          bottom: AppSpace.md,
                          child: Text(
                            destination.name,
                            style: Theme.of(context).textTheme.titleLarge
                                ?.copyWith(color: Colors.white),
                          ),
                        ),
                        if (destination.photo != null)
                          Positioned(
                            right: AppSpace.sm,
                            top: AppSpace.sm,
                            child: ConstrainedBox(
                              constraints: const BoxConstraints(maxWidth: 180),
                              child: PhotoCredit(photo: destination.photo!),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
              const SizedBox(height: AppSpace.md),
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: const Icon(Icons.event_rounded),
                title: const Text('Start date'),
                subtitle: Text(formatDate(_start)),
                trailing: const Icon(Icons.edit_calendar_rounded),
                onTap: () async {
                  final d = await showDatePicker(
                    context: context,
                    initialDate: _start,
                    firstDate: DateTime(2000),
                    lastDate: DateTime.now().add(const Duration(days: 365 * 5)),
                  );
                  if (d != null) setState(() => _start = d);
                },
              ),
              Padding(
                padding: const EdgeInsets.symmetric(vertical: AppSpace.sm),
                child: Row(
                  children: [
                    const Icon(Icons.date_range_rounded),
                    const SizedBox(width: AppSpace.md),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Duration', style: context.text.titleSmall),
                          Text(
                            '${plural(_days, 'day')} · '
                            'ends ${formatShortDate(_start.add(Duration(days: _days - 1)))}',
                            style: context.text.bodySmall,
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      tooltip: 'Fewer days',
                      onPressed: _days > 1
                          ? () => setState(() => _days--)
                          : null,
                      icon: const Icon(Icons.remove_circle_outline_rounded),
                    ),
                    Text('$_days'),
                    IconButton(
                      tooltip: 'More days',
                      onPressed: _days < _maxTripDays
                          ? () => setState(() => _days++)
                          : null,
                      icon: const Icon(Icons.add_circle_outline_rounded),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpace.md),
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
                        ? () => setState(() => _travelers--)
                        : null,
                    icon: const Icon(Icons.remove_circle_outline_rounded),
                  ),
                  Text('$_travelers'),
                  IconButton(
                    tooltip: 'More travelers',
                    onPressed: _travelers < 20
                        ? () => setState(() => _travelers++)
                        : null,
                    icon: const Icon(Icons.add_circle_outline_rounded),
                  ),
                ],
              ),
              const SizedBox(height: AppSpace.md),
              TextField(
                controller: _dailyBudget,
                keyboardType: const TextInputType.numberWithOptions(
                  decimal: true,
                ),
                decoration: const InputDecoration(
                  labelText: 'Daily budget per traveler (optional)',
                  hintText: 'Leave blank if you do not have a budget yet',
                  prefixIcon: Icon(Icons.account_balance_wallet_outlined),
                ),
                onChanged: (_) => setState(() {}),
              ),
              const SizedBox(height: AppSpace.md),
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
                  if (currency != null) setState(() => _currency = currency);
                },
              ),
              if (_existing != null &&
                  _currency.code != _existing!.currencyCode) ...[
                const SizedBox(height: AppSpace.xs),
                Text(
                  'Changing currency will not convert your saved cost estimates; review them after saving.',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
              const SizedBox(height: AppSpace.md),
              SurfaceCard(
                child: Column(
                  children: [
                    _BudgetSummaryRow(
                      label: 'Daily per traveler',
                      value: dailyBudget > 0
                          ? _money(dailyBudget, _currency.code)
                          : 'Not set',
                    ),
                    _BudgetSummaryRow(
                      label: 'Full trip per traveler',
                      value: dailyBudget > 0
                          ? _money(totalBudget, _currency.code)
                          : 'Not set',
                    ),
                    _BudgetSummaryRow(
                      label: 'Full trip for $_travelers travelers',
                      value: dailyBudget > 0
                          ? _money(totalBudget * _travelers, _currency.code)
                          : 'Not set',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpace.md),
              TextField(
                controller: _notes,
                minLines: 2,
                maxLines: 4,
                maxLength: 300,
                textCapitalization: TextCapitalization.sentences,
                decoration: const InputDecoration(
                  labelText: 'Travel notes',
                  hintText: 'Preferences, accessibility needs, or plans',
                  prefixIcon: Icon(Icons.notes_rounded),
                ),
              ),
              const SizedBox(height: AppSpace.xl),
              FilledButton.icon(
                onPressed: _saving ? null : _save,
                icon: _saving
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.check_rounded),
                label: Text(
                  _saving
                      ? 'Saving…'
                      : _existing == null
                      ? 'Create trip'
                      : 'Save changes',
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _BudgetSummaryRow extends StatelessWidget {
  const _BudgetSummaryRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpace.xs),
      child: Row(
        children: [
          Expanded(child: Text(label, style: context.text.bodyMedium)),
          Text(value, style: context.text.titleSmall),
        ],
      ),
    );
  }
}

String _amountText(double amount) => amount == amount.roundToDouble()
    ? amount.toStringAsFixed(0)
    : amount.toString();

String _money(double amount, String code) =>
    '$code ${amount.round().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',')}';
