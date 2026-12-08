import 'package:flutter_test/flutter_test.dart';
import 'package:travel_explorer/features/translation/gemini_response_parser.dart';
import 'package:travel_explorer/features/translation/hybrid_translation_service.dart';
import 'package:travel_explorer/features/translation/language.dart';

void main() {
  test('extracts and trims Gemini candidate text parts', () {
    final translation = parseGeminiTranslationResponse(
      '{"candidates":[{"content":{"parts":[{"text":"  Hola"},{"text":" mundo  "}]}}]}',
    );

    expect(translation, 'Hola mundo');
  });

  test('rejects a response without a candidate translation', () {
    expect(
      () => parseGeminiTranslationResponse('{"candidates":[]}'),
      throwsA(isA<FormatException>()),
    );
  });

  test('rejects empty candidate text', () {
    expect(
      () => parseGeminiTranslationResponse(
        '{"candidates":[{"content":{"parts":[{"text":" "}]}}]}',
      ),
      throwsA(isA<FormatException>()),
    );
  });

  test(
    'hybrid translation rejects empty input before provider selection',
    () async {
      final service = HybridTranslationService();
      expect(
        () => service.translate(
          text: '   ',
          sourceLanguage: TranslationLanguage.automatic,
          targetLanguage: TranslationLanguage.byCode('ar'),
        ),
        throwsArgumentError,
      );
    },
  );
}
