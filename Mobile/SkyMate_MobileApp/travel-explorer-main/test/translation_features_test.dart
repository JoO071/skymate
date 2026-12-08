import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:travel_explorer/application/providers.dart';
import 'package:travel_explorer/domain/entities/translation_history.dart';
import 'package:travel_explorer/domain/repositories/repositories.dart';
import 'package:travel_explorer/features/translation/language.dart';

void main() {
  test('offers more than 100 languages and keeps automatic detection', () {
    expect(TranslationLanguage.supported.length, greaterThanOrEqualTo(100));
    expect(TranslationLanguage.byCode('auto'), TranslationLanguage.automatic);
    expect(TranslationLanguage.byCode('zh-cn').name, 'Chinese (Simplified)');
  });

  test('translation history preserves favorite state when re-added', () async {
    final store = _MemoryTranslationHistoryStore();
    final container = ProviderContainer(
      overrides: [translationHistoryStoreProvider.overrideWithValue(store)],
    );
    addTearDown(container.dispose);
    final history = container.read(translationHistoryProvider.notifier);

    await history.add(_item(id: 'first', text: 'hello'));
    await history.toggleFavorite('first');
    await history.add(_item(id: 'replacement', text: 'hello'));

    expect(container.read(translationHistoryProvider), hasLength(1));
    expect(container.read(translationHistoryProvider).single.id, 'replacement');
    expect(
      container.read(translationHistoryProvider).single.isFavorite,
      isTrue,
    );
    expect(store.items, hasLength(1));
  });

  test('translation history retains only the latest 100 items', () async {
    final store = _MemoryTranslationHistoryStore();
    final container = ProviderContainer(
      overrides: [translationHistoryStoreProvider.overrideWithValue(store)],
    );
    addTearDown(container.dispose);
    final history = container.read(translationHistoryProvider.notifier);

    for (var i = 0; i < 101; i++) {
      await history.add(_item(id: 'item-$i', text: 'phrase $i'));
    }

    final items = container.read(translationHistoryProvider);
    expect(items, hasLength(100));
    expect(items.first.id, 'item-100');
    expect(items.any((item) => item.id == 'item-0'), isFalse);
    expect(store.items, hasLength(100));
  });
}

TranslationHistory _item({required String id, required String text}) =>
    TranslationHistory(
      id: id,
      sourceText: text,
      translatedText: 'translated $text',
      sourceLanguageCode: 'en',
      targetLanguageCode: 'ar',
      createdAt: DateTime.utc(2026, 1, 1),
    );

class _MemoryTranslationHistoryStore
    implements EntityStore<TranslationHistory> {
  final Map<String, TranslationHistory> _items = {};

  List<TranslationHistory> get items => _items.values.toList();

  @override
  List<TranslationHistory> readAll() => items;

  @override
  Future<void> upsert(TranslationHistory item) async {
    _items[item.id] = item;
  }

  @override
  Future<void> upsertAll(Iterable<TranslationHistory> items) async {
    for (final item in items) {
      _items[item.id] = item;
    }
  }

  @override
  Future<void> remove(String id) async {
    _items.remove(id);
  }

  @override
  Future<void> clear() async {
    _items.clear();
  }
}
