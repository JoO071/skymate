import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../application/catalog.dart';
import '../../application/providers.dart';
import '../../core/router/routes.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/labels.dart';
import '../../core/widgets/common.dart';
import '../../core/widgets/media.dart';
import '../../domain/entities/place.dart';
import '../../domain/entities/user_activity.dart';

class TripDetailScreen extends ConsumerWidget {
  const TripDetailScreen({super.key, required this.tripId});
  final String tripId;

  Future<void> _update(
    WidgetRef ref,
    Trip t,
    int dayIndex,
    List<TripActivity> acts,
  ) {
    final days = [...t.days];
    days[dayIndex] = days[dayIndex].copyWith(activities: acts);
    return ref.read(tripsProvider.notifier).put(t.copyWith(days: days));
  }

  Future<void> _updateDay(WidgetRef ref, Trip t, int dayIndex, TripDay day) {
    final days = [...t.days];
    days[dayIndex] = day;
    return ref.read(tripsProvider.notifier).put(t.copyWith(days: days));
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final trip = ref.watch(tripProvider(tripId));
    final cat = ref.watch(catalogProvider).value;
    if (trip == null || cat == null) {
      return Scaffold(
        appBar: AppBar(),
        body: trip == null
            ? const EmptyState(
                icon: Icons.event_busy_rounded,
                title: 'Trip not found',
                message: '',
              )
            : const SkeletonList(),
      );
    }
    final dest = cat.destination(trip.destinationId);
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 200,
            pinned: true,
            actions: [
              IconButton(
                tooltip: 'Edit trip',
                icon: const Icon(Icons.edit_rounded),
                onPressed: () => context.push('/trip/${trip.id}/edit'),
              ),
              IconButton(
                tooltip: 'Delete trip',
                icon: const Icon(Icons.delete_outline_rounded),
                onPressed: () async {
                  final ok = await confirmAction(
                    context,
                    title: 'Delete trip?',
                    message: 'The plan will be removed. Your visits are not affected.',
                    confirmLabel: 'Delete',
                    destructive: true,
                  );
                  if (!ok) return;
                  await ref.read(tripsProvider.notifier).delete(trip.id);
                  if (context.mounted) context.pop();
                },
              ),
            ],
            flexibleSpace: FlexibleSpaceBar(
              title: Text(
                trip.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              background: Stack(
                fit: StackFit.expand,
                children: [
                  if (dest != null) DestinationCover(destination: dest),
                  const BottomScrim(),
                  if (dest?.photo != null)
                    Positioned(
                      right: AppSpace.md,
                      top: 72,
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 180),
                        child: PhotoCredit(photo: dest!.photo!),
                      ),
                    ),
                ],
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(
              AppSpace.gutter,
              AppSpace.lg,
              AppSpace.gutter,
              0,
            ),
            sliver: SliverList.list(
              children: [
                Text(
                  '${dest?.name ?? ''} · Duration: ${_tripDurationLabel(trip.days.length)}',
                  style: context.text.titleMedium,
                ),
                Text(
                  '${formatDate(trip.startDate)} – ${formatDate(trip.endDate)}',
                  style: context.text.bodySmall,
                ),
                if (trip.totalBudgetPerPerson > 0 ||
                    trip.estimatedCostPerPerson > 0) ...[
                  const SizedBox(height: AppSpace.md),
                  SurfaceCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Budget estimate', style: context.text.titleSmall),
                        const SizedBox(height: AppSpace.xs),
                        Text(
                          '${_tripMoney(trip.estimatedCostPerPerson, trip.currencySymbol)} per traveler · '
                          '${_tripMoney(trip.estimatedGroupCost, trip.currencySymbol)} for ${trip.travelers}',
                        ),
                        if (trip.dailyBudgetPerPerson > 0)
                          Text(
                            'Daily budget: ${_tripMoney(trip.dailyBudgetPerPerson, trip.currencySymbol)} per traveler',
                            style: context.text.bodySmall,
                          ),
                        if (trip.totalBudgetPerPerson > 0) ...[
                          Text(
                            'Full trip budget: ${_tripMoney(trip.totalBudgetPerPerson, trip.currencySymbol)} per traveler',
                            style: context.text.bodySmall,
                          ),
                          Text(
                            'Group budget: ${_tripMoney(trip.totalBudget, trip.currencySymbol)} for ${trip.travelers} travelers',
                            style: context.text.bodySmall,
                          ),
                        ],
                        Text(
                          'Meals, transport and entry costs are estimates; confirm locally.',
                          style: context.text.bodySmall,
                        ),
                      ],
                    ),
                  ),
                ],
                if (trip.travelNotes.isNotEmpty) ...[
                  const SizedBox(height: AppSpace.sm),
                  Text(
                    'Travel notes: ${trip.travelNotes}',
                    style: context.text.bodyMedium,
                  ),
                ],
                const SizedBox(height: AppSpace.md),
                AnimatedProgressBar(
                  value: trip.totalActivities == 0
                      ? 0
                      : trip.completedActivities / trip.totalActivities,
                ),
                const SizedBox(height: AppSpace.sm),
                const SampleDataNote(
                  text:
                      'Ticking an activity marks the plan item done — it does not mark the place as visited. '
                      'Use "Mark as Visited" on the place page for that.',
                ),
              ],
            ),
          ),
          for (var i = 0; i < trip.days.length; i++)
            SliverToBoxAdapter(
              child: _DayCard(
                trip: trip,
                dayIndex: i,
                catalog: cat,
                onChanged: (acts) => _update(ref, trip, i, acts),
                onDayUpdated: (day) => _updateDay(ref, trip, i, day),
                onMove: (act, to) async {
                  final days = [...trip.days];
                  days[i] = days[i].copyWith(
                    activities: days[i].activities
                        .where((a) => a.id != act.id)
                        .toList(),
                  );
                  days[to] = days[to].copyWith(
                    activities: [...days[to].activities, act],
                  );
                  await ref
                      .read(tripsProvider.notifier)
                      .put(trip.copyWith(days: days));
                },
              ),
            ),
          const SliverToBoxAdapter(child: SizedBox(height: AppSpace.xxxl)),
        ],
      ),
    );
  }
}

class _DayCard extends StatelessWidget {
  const _DayCard({
    required this.trip,
    required this.dayIndex,
    required this.catalog,
    required this.onChanged,
    required this.onDayUpdated,
    required this.onMove,
  });

  final Trip trip;
  final int dayIndex;
  final Catalog catalog;
  final ValueChanged<List<TripActivity>> onChanged;
  final ValueChanged<TripDay> onDayUpdated;
  final void Function(TripActivity act, int toDay) onMove;

  @override
  Widget build(BuildContext context) {
    final day = trip.days[dayIndex];
    final date = trip.startDate.add(Duration(days: dayIndex));
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpace.gutter,
        AppSpace.lg,
        AppSpace.gutter,
        0,
      ),
      child: SurfaceCard(
        padding: const EdgeInsets.fromLTRB(
          AppSpace.lg,
          AppSpace.md,
          AppSpace.sm,
          AppSpace.sm,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: context.colors.primary,
                    borderRadius: BorderRadius.circular(100),
                  ),
                  child: Text(
                    'Day ${dayIndex + 1}',
                    style: context.text.labelLarge?.copyWith(
                      color: context.colors.onPrimary,
                    ),
                  ),
                ),
                const SizedBox(width: AppSpace.sm),
                Expanded(
                  child: Text(
                    formatDayMonth(date),
                    style: context.text.bodySmall,
                  ),
                ),
                IconButton(
                  tooltip: 'Edit daily costs',
                  onPressed: () => _editDayCosts(context),
                  icon: const Icon(Icons.edit_outlined, size: 19),
                ),
                IconButton(
                  tooltip: 'Add activity',
                  onPressed: () => _addActivity(context),
                  icon: const Icon(Icons.add_rounded),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.only(bottom: AppSpace.sm),
              child: Wrap(
                spacing: AppSpace.md,
                runSpacing: AppSpace.xs,
                children: [
                  Text(
                    'Total · ${_tripMoney(day.estimatedCost, trip.currencySymbol)}',
                    style: context.text.labelMedium,
                  ),
                  Text(
                    'Meals · ${_tripMoney(day.mealEstimate, trip.currencySymbol)}',
                    style: context.text.bodySmall,
                  ),
                  Text(
                    'Transport · ${_tripMoney(day.transportEstimate, trip.currencySymbol)}',
                    style: context.text.bodySmall,
                  ),
                ],
              ),
            ),
            if (day.activities.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: AppSpace.md),
                child: Text(
                  'Nothing planned yet',
                  style: context.text.bodySmall,
                ),
              )
            else
              ReorderableListView(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                buildDefaultDragHandles: false,
                onReorderItem: (from, to) {
                  final list = [...day.activities];
                  list.insert(to, list.removeAt(from));
                  onChanged(list);
                },
                children: [
                  for (final (i, a) in day.activities.indexed)
                    _ActivityTile(
                      key: ValueKey(a.id),
                      index: i,
                      activity: a,
                      place: catalog.place(a.placeId),
                      currencySymbol: trip.currencySymbol,
                      days: trip.days.length,
                      dayIndex: dayIndex,
                      onToggle: () => onChanged([
                        for (final x in day.activities)
                          x.id == a.id ? x.copyWith(done: !x.done) : x,
                      ]),
                      onDelete: () => onChanged(
                        day.activities.where((x) => x.id != a.id).toList(),
                      ),
                      onEdit: () => _editActivity(context, a),
                      onMove: (to) => onMove(a, to),
                    ),
                ],
              ),
          ],
        ),
      ),
    );
  }

  Future<void> _addActivity(BuildContext context) async {
    final result = await showModalBottomSheet<TripActivity>(
      context: context,
      isScrollControlled: true,
      builder: (_) => _AddActivitySheet(
        catalog: catalog,
        destinationId: trip.destinationId,
        currencyCode: trip.currencyCode,
      ),
    );
    if (result != null) onChanged([...trip.days[dayIndex].activities, result]);
  }

  Future<void> _editActivity(
    BuildContext context,
    TripActivity activity,
  ) async {
    final result = await showModalBottomSheet<TripActivity>(
      context: context,
      isScrollControlled: true,
      builder: (_) => _ActivityEditorSheet(
        activity: activity,
        currencyCode: trip.currencyCode,
      ),
    );
    if (result != null) {
      onChanged([
        for (final item in trip.days[dayIndex].activities)
          if (item.id == activity.id) result else item,
      ]);
    }
  }

  Future<void> _editDayCosts(BuildContext context) async {
    final updatedDay = await showModalBottomSheet<TripDay>(
      context: context,
      isScrollControlled: true,
      builder: (_) => _DayBudgetSheet(
        day: trip.days[dayIndex],
        currencyCode: trip.currencyCode,
      ),
    );
    if (updatedDay != null) onDayUpdated(updatedDay);
  }
}

class _ActivityTile extends StatelessWidget {
  const _ActivityTile({
    super.key,
    required this.index,
    required this.activity,
    required this.place,
    required this.currencySymbol,
    required this.days,
    required this.dayIndex,
    required this.onToggle,
    required this.onDelete,
    required this.onEdit,
    required this.onMove,
  });

  final int index;
  final TripActivity activity;
  final Place? place;
  final String currencySymbol;
  final int days;
  final int dayIndex;
  final VoidCallback onToggle;
  final VoidCallback onDelete;
  final VoidCallback onEdit;
  final ValueChanged<int> onMove;

  @override
  Widget build(BuildContext context) {
    return Material(
      type: MaterialType.transparency,
      child: ListTile(
        contentPadding: EdgeInsets.zero,
        leading: Checkbox(value: activity.done, onChanged: (_) => onToggle()),
        title: Text(
          activity.title,
          style: TextStyle(
            decoration: activity.done ? TextDecoration.lineThrough : null,
            color: activity.done ? context.palette.muted : null,
          ),
        ),
        subtitle: Text(
          [
            if (activity.startTime != null) activity.startTime!,
            if (activity.durationMinutes != null)
              _tripDuration(activity.durationMinutes!),
            if (activity.estimatedCost > 0)
              _tripMoney(activity.estimatedCost, currencySymbol),
            if (place != null) place!.kind.label,
          ].join(' · '),
          style: TextStyle(color: place?.kind.color ?? context.palette.muted),
        ),
        onTap: place == null
            ? null
            : () => context.push(Routes.place(place!.id)),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            PopupMenuButton<String>(
              tooltip: 'More',
              onSelected: (v) {
                if (v == 'edit') onEdit();
                if (v == 'delete') onDelete();
                if (v.startsWith('day')) onMove(int.parse(v.substring(3)));
              },
              itemBuilder: (_) => [
                const PopupMenuItem(
                  value: 'edit',
                  child: Text('Edit activity'),
                ),
                for (var d = 0; d < days; d++)
                  if (d != dayIndex)
                    PopupMenuItem(
                      value: 'day$d',
                      child: Text('Move to Day ${d + 1}'),
                    ),
                const PopupMenuItem(value: 'delete', child: Text('Remove')),
              ],
            ),
            ReorderableDragStartListener(
              index: index,
              child: const Padding(
                padding: EdgeInsets.all(8),
                child: Icon(
                  Icons.drag_indicator_rounded,
                  semanticLabel: 'Drag to reorder',
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

String _tripMoney(double amount, String symbol) =>
    '$symbol ${amount.round().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',')}';

String _tripDuration(int minutes) {
  if (minutes < 60) return '$minutes min';
  final hours = minutes ~/ 60;
  final remainder = minutes % 60;
  return remainder == 0 ? '$hours hr' : '$hours hr $remainder min';
}

String _tripDurationLabel(int days) {
  return plural(days, 'day');
}

class _AddActivitySheet extends StatefulWidget {
  const _AddActivitySheet({
    required this.catalog,
    required this.destinationId,
    required this.currencyCode,
  });
  final Catalog catalog;
  final String destinationId;
  final String currencyCode;

  @override
  State<_AddActivitySheet> createState() => _AddActivitySheetState();
}

class _AddActivitySheetState extends State<_AddActivitySheet> {
  final _custom = TextEditingController();
  final _cost = TextEditingController();
  final _time = TextEditingController();
  final _duration = TextEditingController();

  @override
  void dispose() {
    _custom.dispose();
    _cost.dispose();
    _time.dispose();
    _duration.dispose();
    super.dispose();
  }

  void _addCustom() {
    final title = _custom.text.trim();
    final costText = _cost.text.trim();
    final cost = costText.isEmpty ? 0.0 : double.tryParse(costText);
    final durationText = _duration.text.trim();
    final duration = durationText.isEmpty ? null : int.tryParse(durationText);
    if (title.isEmpty) {
      showSnack(context, 'Enter an activity name');
      return;
    }
    if (cost == null || !cost.isFinite || cost < 0) {
      showSnack(context, 'Enter a valid activity cost');
      return;
    }
    if (durationText.isNotEmpty && (duration == null || duration < 1)) {
      showSnack(context, 'Enter a valid duration in minutes');
      return;
    }
    Navigator.pop(
      context,
      TripActivity(
        id: uuid.v4(),
        title: title,
        estimatedCost: cost,
        startTime: _time.text.trim().isEmpty ? null : _time.text.trim(),
        durationMinutes: duration,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final places = widget.catalog.placesAt(widget.destinationId)
      ..sort((a, b) => a.kind.index.compareTo(b.kind.index));
    return DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.75,
      maxChildSize: 0.95,
      builder: (ctx, sc) => ListView(
        controller: sc,
        padding: EdgeInsets.fromLTRB(
          AppSpace.gutter,
          0,
          AppSpace.gutter,
          MediaQuery.viewInsetsOf(ctx).bottom + AppSpace.lg,
        ),
        children: [
          Text('Add activity', style: ctx.text.titleLarge),
          const SizedBox(height: AppSpace.md),
          TextField(
            controller: _custom,
            textCapitalization: TextCapitalization.sentences,
            decoration: const InputDecoration(
              labelText: 'Custom activity',
              hintText: 'Shopping, return journey…',
            ),
          ),
          const SizedBox(height: AppSpace.sm),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _time,
                  decoration: const InputDecoration(
                    labelText: 'Start time',
                    hintText: '9:00 AM',
                  ),
                ),
              ),
              const SizedBox(width: AppSpace.sm),
              Expanded(
                child: TextField(
                  controller: _duration,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Minutes',
                    hintText: 'Optional',
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpace.sm),
          TextField(
            controller: _cost,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            decoration: InputDecoration(
              labelText: 'Estimated cost per traveler',
              suffixText: widget.currencyCode,
            ),
          ),
          const SizedBox(height: AppSpace.sm),
          FilledButton.icon(
            onPressed: _addCustom,
            icon: const Icon(Icons.add_rounded),
            label: const Text('Add custom activity'),
          ),
          const SizedBox(height: AppSpace.lg),
          Text('Attractions & food spots here', style: ctx.text.titleSmall),
          for (final p in places)
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: SizedBox(
                width: 56,
                height: 56,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(AppRadius.md),
                  child: PlaceCover(place: p),
                ),
              ),
              title: Text(p.name),
              subtitle: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(p.visitDuration ?? p.kind.label),
                  if (p.photo != null) PhotoCredit(photo: p.photo!),
                ],
              ),
              trailing: const Icon(
                Icons.add_circle_outline_rounded,
                color: AppColors.deepTeal,
              ),
              onTap: () => Navigator.pop(
                context,
                TripActivity(id: uuid.v4(), title: p.name, placeId: p.id),
              ),
            ),
        ],
      ),
    );
  }
}

class _ActivityEditorSheet extends StatefulWidget {
  const _ActivityEditorSheet({
    required this.activity,
    required this.currencyCode,
  });

  final TripActivity activity;
  final String currencyCode;

  @override
  State<_ActivityEditorSheet> createState() => _ActivityEditorSheetState();
}

class _ActivityEditorSheetState extends State<_ActivityEditorSheet> {
  late final _title = TextEditingController(text: widget.activity.title);
  late final _cost = TextEditingController(
    text: widget.activity.estimatedCost == 0
        ? ''
        : widget.activity.estimatedCost.toString(),
  );
  late final _time = TextEditingController(
    text: widget.activity.startTime ?? '',
  );
  late final _duration = TextEditingController(
    text: widget.activity.durationMinutes?.toString() ?? '',
  );

  @override
  void dispose() {
    _title.dispose();
    _cost.dispose();
    _time.dispose();
    _duration.dispose();
    super.dispose();
  }

  void _save() {
    final title = _title.text.trim();
    final costText = _cost.text.trim();
    final cost = costText.isEmpty ? 0.0 : double.tryParse(costText);
    final durationText = _duration.text.trim();
    final duration = durationText.isEmpty ? null : int.tryParse(durationText);
    if (title.isEmpty) {
      showSnack(context, 'Enter an activity name');
      return;
    }
    if (cost == null || !cost.isFinite || cost < 0) {
      showSnack(context, 'Enter a valid activity cost');
      return;
    }
    if (durationText.isNotEmpty && (duration == null || duration < 1)) {
      showSnack(context, 'Enter a valid duration in minutes');
      return;
    }
    Navigator.pop(
      context,
      TripActivity(
        id: widget.activity.id,
        title: title,
        placeId: widget.activity.placeId,
        done: widget.activity.done,
        estimatedCost: cost,
        startTime: _time.text.trim().isEmpty ? null : _time.text.trim(),
        durationMinutes: duration,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          AppSpace.gutter,
          AppSpace.md,
          AppSpace.gutter,
          MediaQuery.viewInsetsOf(context).bottom + AppSpace.lg,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Edit activity', style: context.text.titleLarge),
            const SizedBox(height: AppSpace.md),
            TextField(
              controller: _title,
              textCapitalization: TextCapitalization.sentences,
              decoration: const InputDecoration(labelText: 'Activity name'),
            ),
            const SizedBox(height: AppSpace.sm),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _time,
                    decoration: const InputDecoration(
                      labelText: 'Start time',
                      hintText: '9:00 AM',
                    ),
                  ),
                ),
                const SizedBox(width: AppSpace.sm),
                Expanded(
                  child: TextField(
                    controller: _duration,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Minutes',
                      hintText: 'Optional',
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpace.sm),
            TextField(
              controller: _cost,
              keyboardType: const TextInputType.numberWithOptions(
                decimal: true,
              ),
              decoration: InputDecoration(
                labelText: 'Estimated cost per traveler',
                suffixText: widget.currencyCode,
              ),
            ),
            const SizedBox(height: AppSpace.md),
            FilledButton.icon(
              onPressed: _save,
              icon: const Icon(Icons.check_rounded),
              label: const Text('Save activity'),
            ),
          ],
        ),
      ),
    );
  }
}

class _DayBudgetSheet extends StatefulWidget {
  const _DayBudgetSheet({required this.day, required this.currencyCode});

  final TripDay day;
  final String currencyCode;

  @override
  State<_DayBudgetSheet> createState() => _DayBudgetSheetState();
}

class _DayBudgetSheetState extends State<_DayBudgetSheet> {
  late final _meals = TextEditingController(
    text: _amountText(widget.day.mealEstimate),
  );
  late final _transport = TextEditingController(
    text: _amountText(widget.day.transportEstimate),
  );

  @override
  void dispose() {
    _meals.dispose();
    _transport.dispose();
    super.dispose();
  }

  void _save() {
    final mealsText = _meals.text.trim();
    final transportText = _transport.text.trim();
    final meals = mealsText.isEmpty ? 0.0 : double.tryParse(mealsText);
    final transport = transportText.isEmpty
        ? 0.0
        : double.tryParse(transportText);
    if (meals == null ||
        !meals.isFinite ||
        meals < 0 ||
        transport == null ||
        !transport.isFinite ||
        transport < 0) {
      showSnack(context, 'Enter valid daily estimates');
      return;
    }
    Navigator.pop(
      context,
      widget.day.copyWith(mealEstimate: meals, transportEstimate: transport),
    );
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          AppSpace.gutter,
          AppSpace.md,
          AppSpace.gutter,
          MediaQuery.viewInsetsOf(context).bottom + AppSpace.lg,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Edit daily costs', style: context.text.titleLarge),
            const SizedBox(height: AppSpace.md),
            TextField(
              controller: _meals,
              keyboardType: const TextInputType.numberWithOptions(
                decimal: true,
              ),
              decoration: InputDecoration(
                labelText: 'Meals estimate per traveler',
                suffixText: widget.currencyCode,
              ),
            ),
            const SizedBox(height: AppSpace.sm),
            TextField(
              controller: _transport,
              keyboardType: const TextInputType.numberWithOptions(
                decimal: true,
              ),
              decoration: InputDecoration(
                labelText: 'Transport estimate per traveler',
                suffixText: widget.currencyCode,
              ),
            ),
            const SizedBox(height: AppSpace.md),
            FilledButton.icon(
              onPressed: _save,
              icon: const Icon(Icons.check_rounded),
              label: const Text('Save daily costs'),
            ),
          ],
        ),
      ),
    );
  }
}

String _amountText(double amount) => amount == amount.roundToDouble()
    ? amount.toStringAsFixed(0)
    : amount.toString();
