import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import 'translation_voice_service.dart';

class PhrasebookScreen extends StatefulWidget {
  const PhrasebookScreen({super.key});

  @override
  State<PhrasebookScreen> createState() => _PhrasebookScreenState();
}

class _PhrasebookScreenState extends State<PhrasebookScreen> {
  static const _storageKey = 'travel_explorer_phrasebook';
  final _voice = TranslationVoiceService();
  final List<_SavedPhrase> _phrases = [];
  String _category = 'All';
  bool _loading = true;

  static const _categories = ['All', 'Travel', 'Work', 'Study', 'Others'];

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _voice.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw != null) {
      try {
        final decoded = jsonDecode(raw) as List<dynamic>;
        _phrases.addAll(
          decoded.map(
            (item) =>
                _SavedPhrase.fromJson(Map<String, dynamic>.from(item as Map)),
          ),
        );
      } catch (_) {}
    }
    if (mounted) setState(() => _loading = false);
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      _storageKey,
      jsonEncode(_phrases.map((item) => item.toJson()).toList()),
    );
  }

  Future<void> _addOrEdit({_SavedPhrase? phrase}) async {
    final original = TextEditingController(text: phrase?.original ?? '');
    final translated = TextEditingController(text: phrase?.translated ?? '');
    var category = phrase?.category ?? 'Travel';
    final saved = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      builder: (context) => Padding(
        padding: EdgeInsets.fromLTRB(
          AppSpace.gutter,
          AppSpace.gutter,
          AppSpace.gutter,
          AppSpace.gutter + MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                phrase == null ? 'Add phrase' : 'Edit phrase',
                style: context.text.titleLarge,
              ),
              const SizedBox(height: AppSpace.md),
              TextField(
                controller: original,
                maxLines: 2,
                decoration: const InputDecoration(
                  labelText: 'Original text',
                  prefixIcon: Icon(Icons.record_voice_over_rounded),
                ),
              ),
              const SizedBox(height: AppSpace.md),
              TextField(
                controller: translated,
                maxLines: 2,
                decoration: const InputDecoration(
                  labelText: 'Translated text',
                  prefixIcon: Icon(Icons.translate_rounded),
                ),
              ),
              const SizedBox(height: AppSpace.md),
              DropdownButtonFormField<String>(
                initialValue: category,
                decoration: const InputDecoration(labelText: 'Category'),
                items: [
                  for (final item in _categories.where((item) => item != 'All'))
                    DropdownMenuItem(value: item, child: Text(item)),
                ],
                onChanged: (value) {
                  if (value != null) category = value;
                },
              ),
              const SizedBox(height: AppSpace.lg),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  onPressed: () {
                    if (original.text.trim().isEmpty ||
                        translated.text.trim().isEmpty) {
                      return;
                    }
                    Navigator.pop(context, true);
                  },
                  child: Text(phrase == null ? 'Save phrase' : 'Update phrase'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
    if (saved == true) {
      if (phrase == null) {
        _phrases.insert(
          0,
          _SavedPhrase(
            id: DateTime.now().microsecondsSinceEpoch.toString(),
            original: original.text.trim(),
            translated: translated.text.trim(),
            category: category,
          ),
        );
      } else {
        phrase.original = original.text.trim();
        phrase.translated = translated.text.trim();
        phrase.category = category;
      }
      await _save();
      if (mounted) setState(() {});
    }
    original.dispose();
    translated.dispose();
  }

  Future<void> _delete(_SavedPhrase phrase) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete phrase?'),
        content: Text('Remove "${phrase.original}"?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (confirmed == true) {
      _phrases.removeWhere((item) => item.id == phrase.id);
      await _save();
      if (mounted) setState(() {});
    }
  }

  @override
  Widget build(BuildContext context) {
    final visible = _category == 'All'
        ? _phrases
        : _phrases.where((item) => item.category == _category).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Phrasebook')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _addOrEdit(),
        icon: const Icon(Icons.add_rounded),
        label: const Text('Add phrase'),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                SizedBox(
                  height: 56,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    padding: AppSpace.screen,
                    itemCount: _categories.length,
                    separatorBuilder: (_, _) =>
                        const SizedBox(width: AppSpace.sm),
                    itemBuilder: (context, index) {
                      final category = _categories[index];
                      return ChoiceChip(
                        selected: _category == category,
                        label: Text(category),
                        onSelected: (_) => setState(() => _category = category),
                      );
                    },
                  ),
                ),
                Expanded(
                  child: visible.isEmpty
                      ? const Center(
                          child: Text('Save frequently used translations here'),
                        )
                      : ListView.separated(
                          padding: const EdgeInsets.fromLTRB(
                            AppSpace.gutter,
                            AppSpace.sm,
                            AppSpace.gutter,
                            100,
                          ),
                          itemCount: visible.length,
                          separatorBuilder: (_, _) =>
                              const SizedBox(height: AppSpace.sm),
                          itemBuilder: (context, index) {
                            final phrase = visible[index];
                            return Card(
                              child: ListTile(
                                leading: CircleAvatar(
                                  backgroundColor:
                                      context.colors.primaryContainer,
                                  child: const Icon(Icons.bookmark_rounded),
                                ),
                                title: Text(phrase.original),
                                subtitle: Text(
                                  '${phrase.category} · ${phrase.translated}',
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                trailing: PopupMenuButton<String>(
                                  onSelected: (value) async {
                                    if (value == 'copy') {
                                      await Clipboard.setData(
                                        ClipboardData(text: phrase.translated),
                                      );
                                    } else if (value == 'speak') {
                                      await _voice.speak(
                                        phrase.translated,
                                        'en',
                                      );
                                    } else if (value == 'edit') {
                                      await _addOrEdit(phrase: phrase);
                                    } else if (value == 'delete') {
                                      await _delete(phrase);
                                    }
                                  },
                                  itemBuilder: (_) => const [
                                    PopupMenuItem(
                                      value: 'copy',
                                      child: Text('Copy translation'),
                                    ),
                                    PopupMenuItem(
                                      value: 'speak',
                                      child: Text('Speak translation'),
                                    ),
                                    PopupMenuDivider(),
                                    PopupMenuItem(
                                      value: 'edit',
                                      child: Text('Edit'),
                                    ),
                                    PopupMenuItem(
                                      value: 'delete',
                                      child: Text('Delete'),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                ),
              ],
            ),
    );
  }
}

class _SavedPhrase {
  _SavedPhrase({
    required this.id,
    required this.original,
    required this.translated,
    required this.category,
  });

  final String id;
  String original;
  String translated;
  String category;

  Map<String, dynamic> toJson() => {
    'id': id,
    'original': original,
    'translated': translated,
    'category': category,
  };

  factory _SavedPhrase.fromJson(Map<String, dynamic> json) => _SavedPhrase(
    id: json['id'] as String? ?? '',
    original: json['original'] as String? ?? '',
    translated: json['translated'] as String? ?? '',
    category: json['category'] as String? ?? 'Others',
  );
}
