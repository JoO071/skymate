import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:google_mlkit_translation/google_mlkit_translation.dart';
import 'package:translator/translator.dart';

import 'language.dart';

enum TranslationProvider { onDevice, online, gemini }

class HybridTranslationResult {
  const HybridTranslationResult({required this.text, required this.provider});

  final String text;
  final TranslationProvider provider;
}

class HybridTranslationService {
  HybridTranslationService({GoogleTranslator? online})
    : _online = online ?? GoogleTranslator();

  final GoogleTranslator _online;

  Future<HybridTranslationResult> translate({
    required String text,
    required TranslationLanguage sourceLanguage,
    required TranslationLanguage targetLanguage,
  }) async {
    final input = text.trim();
    if (input.isEmpty) throw ArgumentError('Enter text to translate.');

    if (sourceLanguage.code != TranslationLanguage.automatic.code && !kIsWeb) {
      try {
        TranslateLanguage? source;
        TranslateLanguage? target;
        for (final language in TranslateLanguage.values) {
          if (language.bcpCode == sourceLanguage.code) source = language;
          if (language.bcpCode == targetLanguage.code) target = language;
        }
        if (source != null && target != null) {
          final translator = OnDeviceTranslator(
            sourceLanguage: source,
            targetLanguage: target,
          );
          try {
            final modelManager = OnDeviceTranslatorModelManager();
            final sourceDownloaded = await modelManager.isModelDownloaded(
              source.bcpCode,
            );
            final targetDownloaded = await modelManager.isModelDownloaded(
              target.bcpCode,
            );
            if (!sourceDownloaded) {
              await modelManager.downloadModel(
                source.bcpCode,
                isWifiRequired: false,
              );
            }
            if (!targetDownloaded) {
              await modelManager.downloadModel(
                target.bcpCode,
                isWifiRequired: false,
              );
            }
            final output = await translator.translateText(input);
            if (output.trim().isNotEmpty) {
              return HybridTranslationResult(
                text: output.trim(),
                provider: TranslationProvider.onDevice,
              );
            }
          } finally {
            await translator.close();
          }
        }
      } on TimeoutException {
        rethrow;
      } catch (_) {
        // Fall through to the online provider.
      }
    }

    final result = await _online
        .translate(
          input,
          from: sourceLanguage.code == TranslationLanguage.automatic.code
              ? 'auto'
              : sourceLanguage.code,
          to: targetLanguage.code,
        )
        .timeout(const Duration(seconds: 30));

    if (result.text.trim().isEmpty) {
      throw const FormatException('Translation returned no text.');
    }
    return HybridTranslationResult(
      text: result.text.trim(),
      provider: TranslationProvider.online,
    );
  }

  void dispose() {}
}
