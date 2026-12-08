import 'common.dart';

class TranslationHistory implements Identifiable {
  const TranslationHistory({
    required this.id,
    required this.sourceText,
    required this.translatedText,
    required this.sourceLanguageCode,
    required this.targetLanguageCode,
    required this.createdAt,
    this.isFavorite = false,
  });

  @override
  
  final String id;
  final String sourceText;
  final String translatedText;
  final String sourceLanguageCode;
  final String targetLanguageCode;
  final DateTime createdAt;
  final bool isFavorite;

  TranslationHistory copyWith({bool? isFavorite}) => TranslationHistory(
    id: id,
    sourceText: sourceText,
    translatedText: translatedText,
    sourceLanguageCode: sourceLanguageCode,
    targetLanguageCode: targetLanguageCode,
    createdAt: createdAt,
    isFavorite: isFavorite ?? this.isFavorite,
  );

  @override
  Json toJson() => {
    'id': id,
    'sourceText': sourceText,
    'translatedText': translatedText,
    'sourceLanguageCode': sourceLanguageCode,
    'targetLanguageCode': targetLanguageCode,
    'createdAt': createdAt.toIso8601String(),
    'isFavorite': isFavorite,
  };

  factory TranslationHistory.fromJson(Json json) => TranslationHistory(
    id: json['id'] as String,
    sourceText: json['sourceText'] as String,
    translatedText: json['translatedText'] as String,
    sourceLanguageCode: json['sourceLanguageCode'] as String,
    targetLanguageCode: json['targetLanguageCode'] as String,
    createdAt: DateTime.parse(json['createdAt'] as String),
    isFavorite: json['isFavorite'] as bool? ?? false,
  );
}
