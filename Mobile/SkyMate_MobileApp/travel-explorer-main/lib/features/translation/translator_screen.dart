import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:uuid/uuid.dart';

import '../../application/providers.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/router/routes.dart';
import '../../core/widgets/common.dart';
import '../../domain/entities/translation_history.dart';
import 'hybrid_translation_service.dart';
import 'language.dart';
import 'translation_history_screen.dart';
import 'translation_voice_service.dart';

class TranslatorScreen extends ConsumerStatefulWidget {
  const TranslatorScreen({super.key});

  @override
  ConsumerState<TranslatorScreen> createState() => _TranslatorScreenState();
}

class _TranslatorScreenState extends ConsumerState<TranslatorScreen> {
  final _hybridService = HybridTranslationService();
  final _voiceService = TranslationVoiceService();
  final _inputController = TextEditingController();
  TranslationLanguage _source = TranslationLanguage.byCode('ar');
  TranslationLanguage _target = TranslationLanguage.byCode('en');
  String _translation = '';
  String? _error;
  bool _isTranslating = false;
  bool _isListening = false;
  bool _isSpeakingSource = false;
  bool _isSpeakingTarget = false;

  @override
  void initState() {
    super.initState();
    unawaited(_initializeTextToSpeech());
  }

  @override
  void dispose() {
    _inputController.dispose();
    _hybridService.dispose();
    unawaited(_voiceService.dispose());
    super.dispose();
  }

  Future<void> _initializeTextToSpeech() async {
    try {
      await _voiceService.initializeTextToSpeech();
    } catch (error) {
      if (mounted) _showSnack('Voice output is unavailable: $error');
    }
  }

  Future<void> _pickLanguage({
    required TranslationLanguage selected,
    required String title,
    required ValueChanged<TranslationLanguage> onSelected,
    bool includeAutomatic = false,
  }) async {
    final languages = [
      if (includeAutomatic) TranslationLanguage.automatic,
      ...TranslationLanguage.supported,
    ];
    final choice = await showModalBottomSheet<TranslationLanguage>(
      context: context,
      isScrollControlled: true,
      builder: (context) => _LanguagePicker(
        title: title,
        selected: selected,
        languages: languages,
      ),
    );
    if (choice != null && mounted) {
      setState(() {
        onSelected(choice);
        _translation = '';
        _error = null;
      });
    }
  }

  Future<void> _translate() async {
    FocusScope.of(context).unfocus();
    final text = _inputController.text.trim();
    final source = _source;
    final target = _target;
    if (text.isEmpty) {
      setState(() => _error = 'Enter a phrase or sentence to translate.');
      return;
    }

    setState(() {
      _isTranslating = true;
      _error = null;
    });
    try {
      final result = await _hybridService.translate(
        text: text,
        sourceLanguage: source,
        targetLanguage: target,
      );
      if (!mounted) return;
      if (_inputController.text.trim() == text &&
          _source.code == source.code &&
          _target.code == target.code) {
        setState(() => _translation = result.text);
      }
      final resultText = result.text;
      try {
        await ref
            .read(translationHistoryProvider.notifier)
            .add(
              TranslationHistory(
                id: const Uuid().v4(),
                sourceText: text,
                translatedText: resultText,
                sourceLanguageCode: source.code,
                targetLanguageCode: target.code,
                createdAt: DateTime.now(),
              ),
            );
      } catch (error) {
        if (mounted) {
          setState(
            () =>
                _error = 'Translation succeeded but could not be saved: $error',
          );
        }
      }
    } catch (error) {
      if (!mounted) return;
      final message = switch (error) {
        TimeoutException() =>
          'Translation timed out. Check your connection and try again.',
        FormatException() => 'The translation service returned no text.',
        _ => 'Translation failed: $error',
      };
      setState(() => _error = message);
    } finally {
      if (mounted) setState(() => _isTranslating = false);
    }
  }

  void _swapLanguages() {
    if (_source.code == TranslationLanguage.automatic.code) return;
    setState(() {
      final previousSource = _source;
      _source = _target;
      _target = previousSource;
      if (_translation.isNotEmpty) {
        final previousText = _inputController.text;
        _inputController.text = _translation;
        _translation = previousText;
      }
      _error = null;
    });
  }

  void _clear() {
    _inputController.clear();
    setState(() {
      _translation = '';
      _error = null;
    });
  }

  Future<void> _copyTranslation() async {
    await Clipboard.setData(ClipboardData(text: _translation));
    if (!mounted) return;
    ScaffoldMessenger.of(context)
        .showSnackBar(const SnackBar(content: Text('Translation copied')));
  }

  Future<void> _openHistory() async {
    final item = await Navigator.push<TranslationHistory>(
      context,
      MaterialPageRoute(builder: (_) => const TranslationHistoryScreen()),
    );
    if (item == null || !mounted) return;
    setState(() {
      _source = item.sourceLanguageCode == TranslationLanguage.automatic.code
          ? TranslationLanguage.automatic
          : TranslationLanguage.byCode(item.sourceLanguageCode);
      _target = TranslationLanguage.byCode(item.targetLanguageCode);
      _inputController.text = item.sourceText;
      _translation = item.translatedText;
      _error = null;
    });
  }

  Future<void> _toggleListening() async {
    if (_isListening) {
      await _voiceService.stopListening();
      if (mounted) setState(() => _isListening = false);
      return;
    }

    FocusScope.of(context).unfocus();
    setState(() {
      _isListening = true;
      _error = null;
    });
    try {
      await _voiceService.startListening(
        languageCode: _source.code,
        onStatus: (status) {
          if (!mounted || (status != 'done' && status != 'notListening')) {
            return;
          }
          setState(() => _isListening = false);
        },
        onError: (error) {
          if (!mounted) return;
          setState(() => _isListening = false);
          _showVoiceError(error);
        },
        onResult: (text, isFinal) {
          if (!mounted) return;
          setState(() {
            _inputController.text = text;
            _translation = '';
            _error = null;
          });
          _inputController.selection = TextSelection.collapsed(
            offset: text.length,
          );
          if (isFinal && text.trim().isNotEmpty) {
            setState(() => _isListening = false);
            unawaited(_translate());
          }
        },
      );
    } catch (error) {
      if (!mounted) return;
      setState(() => _isListening = false);
      if (error is StateError) {
        final hasPermission = await _voiceService.hasMicrophonePermission;
        if (!mounted) return;
        _showSnack(
          hasPermission
              ? 'Speech recognition is unavailable. Check your connection and try again.'
              : 'Allow microphone access in your device settings to use voice input.',
        );
      } else {
        _showSnack('Voice input failed: $error');
      }
    }
  }

  void _showVoiceError(String error) {
    final message = switch (error) {
      'error_permission' =>
        'Allow microphone access in your device settings to use voice input.',
      'error_language_not_supported' || 'error_language_unavailable' =>
        'Speech recognition is unavailable for this language on your device.',
      'error_network' || 'error_network_timeout' =>
        'Speech recognition needs an internet connection.',
      'error_no_match' || 'error_speech_timeout' =>
        'No speech was detected. Try speaking closer to the microphone.',
      _ => 'Voice input failed ($error).',
    };
    _showSnack(message);
  }

  Future<void> _toggleSpeech({required bool source}) async {
    final text = source ? _inputController.text.trim() : _translation;
    if (text.isEmpty) return;
    final isSpeaking = source ? _isSpeakingSource : _isSpeakingTarget;
    if (isSpeaking) {
      await _voiceService.stopSpeaking();
      if (mounted) {
        setState(() {
          if (source) {
            _isSpeakingSource = false;
          } else {
            _isSpeakingTarget = false;
          }
        });
      }
      return;
    }

    setState(() {
      _isSpeakingSource = source;
      _isSpeakingTarget = !source;
    });
    try {
      await _voiceService.stopSpeaking();
      await _voiceService.speak(text, source ? _source.code : _target.code);
    } catch (error) {
      if (mounted) _showSnack(error.toString());
    } finally {
      if (mounted) {
        setState(() {
          _isSpeakingSource = false;
          _isSpeakingTarget = false;
        });
      }
    }
  }

  void _showSnack(String message) {
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Translator'),
        actions: [
          IconButton(
            tooltip: 'Translation history',
            onPressed: _openHistory,
            icon: const Icon(Icons.history_rounded),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(
          AppSpace.gutter,
          AppSpace.sm,
          AppSpace.gutter,
          AppSpace.xxxl,
        ),
        children: [
          const _TranslatorIntro(),
          const SizedBox(height: AppSpace.lg),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => context.push(Routes.imageTranslator),
                  icon: const Icon(Icons.document_scanner_rounded),
                  label: const Text('Scan'),
                ),
              ),
              const SizedBox(width: AppSpace.sm),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => context.push(Routes.conversationTranslator),
                  icon: const Icon(Icons.forum_rounded),
                  label: const Text('Conversation'),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpace.sm),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: () => context.push(Routes.phrasebook),
              icon: const Icon(Icons.bookmark_rounded),
              label: const Text('Phrasebook'),
            ),
          ),
          const SizedBox(height: AppSpace.lg),
          _LanguageBar(
            source: _source,
            target: _target,
            onPickSource: () => _pickLanguage(
              selected: _source,
              title: 'Translate from',
              includeAutomatic: true,
              onSelected: (language) => _source = language,
            ),
            onPickTarget: () => _pickLanguage(
              selected: _target,
              title: 'Translate to',
              onSelected: (language) => _target = language,
            ),
            onSwap: _swapLanguages,
          ),
          const SizedBox(height: AppSpace.md),
          SurfaceCard(
            padding: const EdgeInsets.all(AppSpace.md),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(_source.name, style: context.text.labelLarge),
                    ),
                    Text(
                      '${_inputController.text.length}/3000',
                      style: context.text.bodySmall,
                    ),
                    if (_inputController.text.isNotEmpty)
                      IconButton(
                        tooltip: 'Clear text',
                        onPressed: _clear,
                        icon: const Icon(Icons.close_rounded),
                      ),
                  ],
                ),
                TextField(
                  controller: _inputController,
                  minLines: 5,
                  maxLines: 9,
                  maxLength: 3000,
                  onChanged: (_) => setState(() {
                    _translation = '';
                    _error = null;
                  }),
                  textCapitalization: TextCapitalization.sentences,
                  textDirection: {'ar', 'fa', 'ur'}.contains(_source.code)
                      ? TextDirection.rtl
                      : TextDirection.ltr,
                  decoration: const InputDecoration(
                    hintText: 'Type or paste text to translate…',
                    border: InputBorder.none,
                    counterText: '',
                    contentPadding: EdgeInsets.zero,
                  ),
                ),
                const SizedBox(height: AppSpace.sm),
                Row(
                  children: [
                    IconButton.filled(
                      tooltip: _isListening ? 'Stop listening' : 'Speak text',
                      onPressed: _toggleListening,
                      icon: Icon(
                        _isListening ? Icons.stop_rounded : Icons.mic_rounded,
                      ),
                    ),
                    const SizedBox(width: AppSpace.xs),
                    IconButton.filledTonal(
                      tooltip: _isSpeakingSource
                          ? 'Stop speaking'
                          : 'Listen to source text',
                      onPressed: () => _toggleSpeech(source: true),
                      icon: Icon(
                        _isSpeakingSource
                            ? Icons.stop_rounded
                            : Icons.volume_up_rounded,
                      ),
                    ),
                    const Spacer(),
                    Text(
                      '${_inputController.text.length} chars',
                      style: context.text.bodySmall,
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpace.md),
          FilledButton.icon(
            onPressed: _isTranslating ? null : _translate,
            icon: _isTranslating
                ? const SizedBox.square(
                    dimension: 18,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.translate_rounded),
            label: Text(_isTranslating ? 'Translating…' : 'Translate'),
          ),
          if (_error case final message?) ...[
            const SizedBox(height: AppSpace.md),
            _TranslationError(message: message),
          ],
          const SizedBox(height: AppSpace.md),
          _TranslationResult(
            language: _target,
            text: _translation,
            onCopy: _copyTranslation,
            onSpeak: () => _toggleSpeech(source: false),
            isSpeaking: _isSpeakingTarget,
          ),
          const SizedBox(height: AppSpace.md),
          Text(
            'Uses on-device translation when available, with an online fallback.',
            textAlign: TextAlign.center,
            style: context.text.bodySmall,
          ),
        ],
      ),
    );
  }
}

class _TranslatorIntro extends StatelessWidget {
  const _TranslatorIntro();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpace.lg),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AppColors.deepTeal, AppColors.oceanBlue],
        ),
        borderRadius: AppRadius.lgAll,
      ),
      child: Row(
        children: [
          const Icon(Icons.translate_rounded, color: Colors.white, size: 30),
          const SizedBox(width: AppSpace.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Make every place feel closer',
                  style: context.text.titleMedium?.copyWith(
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: AppSpace.xs),
                Text(
                  'Translate travel phrases with on-device and online tools.',
                  style: context.text.bodySmall?.copyWith(
                    color: Colors.white.withValues(alpha: 0.82),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _LanguageBar extends StatelessWidget {
  const _LanguageBar({
    required this.source,
    required this.target,
    required this.onPickSource,
    required this.onPickTarget,
    required this.onSwap,
  });

  final TranslationLanguage source;
  final TranslationLanguage target;
  final VoidCallback onPickSource;
  final VoidCallback onPickTarget;
  final VoidCallback onSwap;

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpace.md,
        vertical: AppSpace.xs,
      ),
      child: Row(
        children: [
          Expanded(
            child: _LanguageButton(
              language: source,
              onPressed: onPickSource,
              alignment: CrossAxisAlignment.start,
            ),
          ),
          IconButton(
            tooltip: source.code == TranslationLanguage.automatic.code
                ? 'Select a source language to swap'
                : 'Swap languages',
            onPressed: source.code == TranslationLanguage.automatic.code
                ? null
                : onSwap,
            icon: const Icon(Icons.swap_horiz_rounded),
          ),
          Expanded(
            child: _LanguageButton(
              language: target,
              onPressed: onPickTarget,
              alignment: CrossAxisAlignment.end,
            ),
          ),
        ],
      ),
    );
  }
}

class _LanguageButton extends StatelessWidget {
  const _LanguageButton({
    required this.language,
    required this.onPressed,
    required this.alignment,
  });

  final TranslationLanguage language;
  final VoidCallback onPressed;
  final CrossAxisAlignment alignment;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onPressed,
      borderRadius: AppRadius.smAll,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: AppSpace.sm),
        child: Column(
          crossAxisAlignment: alignment,
          children: [
            Text(language.flag, style: context.text.titleMedium),
            const SizedBox(height: AppSpace.xxs),
            Text(
              language.name,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: context.text.labelLarge?.copyWith(
                color: context.colors.primary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _TranslationResult extends StatelessWidget {
  const _TranslationResult({
    required this.language,
    required this.text,
    required this.onCopy,
    required this.onSpeak,
    required this.isSpeaking,
  });

  final TranslationLanguage language;
  final String text;
  final VoidCallback onCopy;
  final VoidCallback onSpeak;
  final bool isSpeaking;

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(AppSpace.md),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Translation · ${language.name}',
                  style: context.text.labelLarge,
                ),
              ),
              if (text.isNotEmpty) ...[
                IconButton(
                  tooltip: isSpeaking
                      ? 'Stop speaking'
                      : 'Listen to translation',
                  onPressed: onSpeak,
                  icon: Icon(
                    isSpeaking ? Icons.stop_rounded : Icons.volume_up_rounded,
                  ),
                ),
                IconButton(
                  tooltip: 'Copy translation',
                  onPressed: onCopy,
                  icon: const Icon(Icons.copy_rounded),
                ),
              ],
            ],
          ),
          const SizedBox(height: AppSpace.sm),
          if (text.isEmpty)
            Text(
              'Your translation will appear here.',
              style: context.text.bodyMedium?.copyWith(
                color: context.palette.muted,
              ),
            )
          else
            SelectableText(
              text,
              textDirection: {'ar', 'fa', 'ur'}.contains(language.code)
                  ? TextDirection.rtl
                  : TextDirection.ltr,
              style: context.text.bodyLarge,
            ),
        ],
      ),
    );
  }
}

class _TranslationError extends StatelessWidget {
  const _TranslationError({required this.message});

  final String message;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpace.md),
      decoration: BoxDecoration(
        color: context.colors.errorContainer,
        borderRadius: AppRadius.mdAll,
      ),
      child: Row(
        children: [
          Icon(Icons.info_outline_rounded, color: context.colors.error),
          const SizedBox(width: AppSpace.sm),
          Expanded(
            child: Text(
              message,
              style: context.text.bodyMedium?.copyWith(
                color: context.colors.onErrorContainer,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _LanguagePicker extends StatefulWidget {
  const _LanguagePicker({
    required this.title,
    required this.selected,
    required this.languages,
  });

  final String title;
  final TranslationLanguage selected;
  final List<TranslationLanguage> languages;

  @override
  State<_LanguagePicker> createState() => _LanguagePickerState();
}

class _LanguagePickerState extends State<_LanguagePicker> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final filtered = widget.languages
        .where(
          (language) =>
              language.name.toLowerCase().contains(_query.toLowerCase()) ||
              language.code.toLowerCase().contains(_query.toLowerCase()),
        )
        .toList();
    return SafeArea(
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * 0.75,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpace.gutter,
                AppSpace.sm,
                AppSpace.gutter,
                AppSpace.md,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(widget.title, style: context.text.titleLarge),
                  const SizedBox(height: AppSpace.md),
                  TextField(
                    onChanged: (value) => setState(() => _query = value.trim()),
                    decoration: const InputDecoration(
                      hintText: 'Search languages',
                      prefixIcon: Icon(Icons.search_rounded),
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: ListView.builder(
                itemCount: filtered.length,
                itemBuilder: (context, index) {
                  final language = filtered[index];
                  final selected = language.code == widget.selected.code;
                  return ListTile(
                    leading: Text(
                      language.flag,
                      style: context.text.titleLarge,
                    ),
                    title: Text(language.name),
                    trailing: selected
                        ? Icon(
                            Icons.check_circle_rounded,
                            color: context.colors.primary,
                          )
                        : null,
                    onTap: () => Navigator.pop(context, language),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
