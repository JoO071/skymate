import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

import '../../application/providers.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../domain/entities/translation_history.dart';
import 'language.dart';

class TranslationHistoryScreen extends ConsumerStatefulWidget {
  const TranslationHistoryScreen({super.key});

  @override
  ConsumerState<TranslationHistoryScreen> createState() =>
      _TranslationHistoryScreenState();
}

class _TranslationHistoryScreenState
    extends ConsumerState<TranslationHistoryScreen> {
  final _searchController = TextEditingController();
  String _query = '';
  bool _favoritesOnly = false;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _runHistoryAction(Future<void> Function() action) async {
    try {
      await action();
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Could not update translation history: $error')),
      );
    }
  }

  Future<void> _clearHistory() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Clear translation history?'),
        content: const Text(
          'This removes all saved translations and favorites.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Clear all'),
          ),
        ],
      ),
    );
    if (confirm == true) {
      await _runHistoryAction(
        () => ref.read(translationHistoryProvider.notifier).clearAll(),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final history = ref.watch(translationHistoryProvider);
    final filtered = history.where((item) {
      if (_favoritesOnly && !item.isFavorite) return false;
      final query = _query.toLowerCase();
      if (query.isEmpty) return true;
      return item.sourceText.toLowerCase().contains(query) ||
          item.translatedText.toLowerCase().contains(query) ||
          TranslationLanguage.byCode(item.sourceLanguageCode).name
              .toLowerCase()
              .contains(query) ||
          TranslationLanguage.byCode(item.targetLanguageCode).name
              .toLowerCase()
              .contains(query);
    }).toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Translation history'),
        actions: [
          if (history.isNotEmpty)
            IconButton(
              tooltip: 'Clear history',
              onPressed: _clearHistory,
              icon: const Icon(Icons.delete_sweep_outlined),
            ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppSpace.gutter),
        children: [
          TextField(
            controller: _searchController,
            onChanged: (value) => setState(() => _query = value.trim()),
            decoration: const InputDecoration(
              hintText: 'Search translations',
              prefixIcon: Icon(Icons.search_rounded),
            ),
          ),
          const SizedBox(height: AppSpace.sm),
          FilterChip(
            selected: _favoritesOnly,
            avatar: Icon(
              _favoritesOnly ? Icons.star_rounded : Icons.star_border_rounded,
            ),
            label: const Text('Favorites only'),
            onSelected: (value) => setState(() => _favoritesOnly = value),
          ),
          const SizedBox(height: AppSpace.sm),
          if (filtered.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: AppSpace.xxxl),
              child: Text(
                history.isEmpty
                    ? 'Your translations will appear here.'
                    : 'No translations match your search.',
                textAlign: TextAlign.center,
                style: context.text.bodyMedium?.copyWith(
                  color: context.palette.muted,
                ),
              ),
            )
          else
            for (final item in filtered)
              _HistoryItem(
                item: item,
                onTap: () => Navigator.pop(context, item),
                onToggleFavorite: () => _runHistoryAction(
                  () => ref
                      .read(translationHistoryProvider.notifier)
                      .toggleFavorite(item.id),
                ),
                onDelete: () => _runHistoryAction(
                  () => ref
                      .read(translationHistoryProvider.notifier)
                      .delete(item.id),
                ),
              ),
        ],
      ),
    );
  }
}

class _HistoryItem extends StatelessWidget {
  const _HistoryItem({
    required this.item,
    required this.onTap,
    required this.onToggleFavorite,
    required this.onDelete,
  });

  final TranslationHistory item;
  final VoidCallback onTap;
  final VoidCallback onToggleFavorite;
  final VoidCallback onDelete;

  @override
  Widget build(BuildContext context) {
    final source = TranslationLanguage.byCode(item.sourceLanguageCode);
    final target = TranslationLanguage.byCode(item.targetLanguageCode);
    return Card(
      margin: const EdgeInsets.only(bottom: AppSpace.sm),
      child: ListTile(
        onTap: onTap,
        title: Text(
          item.sourceText,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: AppSpace.xs),
            Text(
              item.translatedText,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: context.text.bodyMedium,
            ),
            const SizedBox(height: AppSpace.xs),
            Text(
              '${source.name} → ${target.name} · '
              '${DateFormat.yMMMd().add_jm().format(item.createdAt)}',
              style: context.text.bodySmall,
            ),
          ],
        ),
        isThreeLine: true,
        trailing: PopupMenuButton<String>(
          onSelected: (value) {
            if (value == 'favorite') onToggleFavorite();
            if (value == 'delete') onDelete();
          },
          itemBuilder: (context) => [
            PopupMenuItem(
              value: 'favorite',
              child: Text(item.isFavorite ? 'Remove favorite' : 'Add favorite'),
            ),
            const PopupMenuItem(value: 'delete', child: Text('Delete')),
          ],
          icon: Icon(
            item.isFavorite ? Icons.star_rounded : Icons.more_vert_rounded,
            color: item.isFavorite ? context.colors.primary : null,
          ),
        ),
      ),
    );
  }
}
