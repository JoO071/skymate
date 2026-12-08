import 'package:flutter_tts/flutter_tts.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;

class TranslationVoiceService {
  final FlutterTts _tts = FlutterTts();
  final stt.SpeechToText _speech = stt.SpeechToText();
  bool _speechInitialized = false;

  Future<void> initializeTextToSpeech() async {
    await _tts.setVolume(1);
    await _tts.setSpeechRate(0.5);
    await _tts.setPitch(1);
    await _tts.awaitSpeakCompletion(true);
  }

  Future<void> speak(String text, String languageCode) async {
    final value = text.trim();
    if (value.isEmpty) return;
    await stopSpeaking();
    final locale = await _resolveTextToSpeechLocale(languageCode);
    await _tts.setLanguage(locale);
    await _tts.speak(value);
  }

  Future<void> stopSpeaking() => _tts.stop();

  Future<bool> get hasMicrophonePermission => _speech.hasPermission;

  Future<void> startListening({
    required String languageCode,
    required void Function(String text, bool isFinal) onResult,
    required void Function(String status) onStatus,
    required void Function(String error) onError,
  }) async {
    if (!_speechInitialized) {
      _speechInitialized = await _speech.initialize(
        onStatus: onStatus,
        onError: (error) => onError(error.errorMsg),
        options: [stt.SpeechToText.androidNoBluetooth],
      );
    }
    if (!_speechInitialized) {
      throw StateError('Speech recognition is unavailable on this device.');
    }

    final localeId = await _resolveSpeechLocale(languageCode);
    await _speech.listen(
      onResult: (result) =>
          onResult(result.recognizedWords, result.finalResult),
      listenOptions: stt.SpeechListenOptions(
        localeId: localeId,
        listenFor: const Duration(seconds: 30),
        pauseFor: const Duration(seconds: 3),
        partialResults: true,
        listenMode: stt.ListenMode.dictation,
      ),
    );
  }

  Future<void> stopListening() async {
    if (_speech.isListening) await _speech.stop();
  }

  Future<void> dispose() async {
    await stopListening();
    await stopSpeaking();
  }

  Future<String> _resolveTextToSpeechLocale(String code) async {
    const preferredLocales = {
      'ar': 'ar-SA',
      'de': 'de-DE',
      'en': 'en-US',
      'es': 'es-ES',
      'fa': 'fa-IR',
      'fr': 'fr-FR',
      'hi': 'hi-IN',
      'it': 'it-IT',
      'ja': 'ja-JP',
      'ko': 'ko-KR',
      'nl': 'nl-NL',
      'pt': 'pt-BR',
      'ru': 'ru-RU',
      'tr': 'tr-TR',
      'ur': 'ur-PK',
      'zh-cn': 'zh-CN',
      'zh-tw': 'zh-TW',
    };
    final preferred = preferredLocales[code.toLowerCase()] ?? code;
    final available = await _tts.getLanguages;
    if (available is! List) return preferred;

    final locales = available.map((locale) => locale.toString()).toList();
    final normalizedPreferred = _normalizeLocale(preferred);
    for (final locale in locales) {
      if (_normalizeLocale(locale) == normalizedPreferred) return locale;
    }
    final baseLanguage = code.toLowerCase().split(RegExp('[-_]')).first;
    for (final locale in locales) {
      if (_normalizeLocale(locale).split('_').first == baseLanguage) {
        return locale;
      }
    }
    throw StateError(
      'Text-to-speech is not available for this language on your device.',
    );
  }

  Future<String?> _resolveSpeechLocale(String code) async {
    if (code == 'auto') {
      return (await _speech.systemLocale())?.localeId;
    }

    const preferredLocales = {
      'ar': 'ar_SA',
      'de': 'de_DE',
      'en': 'en_US',
      'es': 'es_ES',
      'fr': 'fr_FR',
      'hi': 'hi_IN',
      'it': 'it_IT',
      'ja': 'ja_JP',
      'ko': 'ko_KR',
      'nl': 'nl_NL',
      'pt': 'pt_BR',
      'ru': 'ru_RU',
      'tr': 'tr_TR',
      'ur': 'ur_PK',
      'zh-cn': 'zh_CN',
      'zh-tw': 'zh_TW',
    };
    final preferred = preferredLocales[code.toLowerCase()] ?? code;
    final normalizedPreferred = _normalizeLocale(preferred);
    final available = await _speech.locales();
    for (final locale in available) {
      if (_normalizeLocale(locale.localeId) == normalizedPreferred) {
        return locale.localeId;
      }
    }
    final baseLanguage = code.toLowerCase().split(RegExp('[-_]')).first;
    for (final locale in available) {
      if (_normalizeLocale(locale.localeId).split('_').first == baseLanguage) {
        return locale.localeId;
      }
    }
    return preferred.replaceAll('_', '-');
  }

  String _normalizeLocale(String locale) =>
      locale.toLowerCase().replaceAll('-', '_');
}
