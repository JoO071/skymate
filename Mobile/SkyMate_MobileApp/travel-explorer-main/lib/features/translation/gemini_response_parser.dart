import 'dart:convert';

String parseGeminiTranslationResponse(String body) {
  final decoded = jsonDecode(body);
  if (decoded is! Map<String, dynamic>) {
    throw const FormatException(
      'Translation service returned an invalid response.',
    );
  }
  final candidates = decoded['candidates'];
  if (candidates is! List || candidates.isEmpty) {
    throw const FormatException('Translation service returned no translation.');
  }
  final first = candidates.first;
  final content = first is Map<String, dynamic> ? first['content'] : null;
  final parts = content is Map<String, dynamic> ? content['parts'] : null;
  if (parts is! List) {
    throw const FormatException('Translation service returned no translation.');
  }
  final result = parts
      .whereType<Map<String, dynamic>>()
      .map((part) => part['text'])
      .whereType<String>()
      .join()
      .trim();
  if (result.isEmpty) {
    throw const FormatException(
      'Translation service returned an empty translation.',
    );
  }
  return result;
}
