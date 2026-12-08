import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import 'hybrid_translation_service.dart';
import 'language.dart';
import 'translation_voice_service.dart';

class ConversationTranslationScreen extends StatefulWidget {
  const ConversationTranslationScreen({super.key});

  @override
  State<ConversationTranslationScreen> createState() =>
      _ConversationTranslationScreenState();
}

class _ConversationTranslationScreenState
    extends State<ConversationTranslationScreen> {
  final _voice = TranslationVoiceService();
  final _service = HybridTranslationService();
  TranslationLanguage _left = TranslationLanguage.byCode('en');
  TranslationLanguage _right = TranslationLanguage.byCode('ar');
  bool _leftListening = false;
  bool _rightListening = false;
  String _leftText = '';
  String _rightText = '';

  @override
  void initState() {
    super.initState();
    unawaited(_voice.initializeTextToSpeech());
  }

  @override
  void dispose() {
    unawaited(_voice.dispose());
    _service.dispose();
    super.dispose();
  }

  Future<void> _listenSide({required bool left}) async {
    final listening = left ? _leftListening : _rightListening;
    if (listening) {
      await _voice.stopListening();
      setState(() {
        if (left) {
          _leftListening = false;
        } else {
          _rightListening = false;
        }
      });
      return;
    }

    if (left) {
      await _voice.stopListening();
    } else {
      await _voice.stopListening();
    }
    setState(() {
      if (left) {
        _leftListening = true;
      } else {
        _rightListening = true;
      }
    });
    final source = left ? _left : _right;
    final target = left ? _right : _left;
    await _voice.startListening(
      languageCode: source.code,
      onStatus: (status) {
        if (!mounted) return;
        if (status == 'done' || status == 'notListening') {
          setState(() {
            if (left) {
              _leftListening = false;
            } else {
              _rightListening = false;
            }
          });
        }
      },
      onError: (error) {
        if (!mounted) return;
        setState(() {
          if (left) {
            _leftListening = false;
          } else {
            _rightListening = false;
          }
        });
      },
      onResult: (text, isFinal) async {
        if (!mounted || text.trim().isEmpty) return;
        setState(() {
          if (left) {
            _leftText = text;
          } else {
            _rightText = text;
          }
        });
        if (!isFinal) return;
        try {
          final result = await _service.translate(
            text: text,
            sourceLanguage: source,
            targetLanguage: target,
          );
          if (!mounted) return;
          setState(() {
            if (left) {
              _rightText = result.text;
            } else {
              _leftText = result.text;
            }
          });
          await _voice.speak(result.text, target.code);
        } catch (_) {}
        setState(() {
          if (left) {
            _leftListening = false;
          } else {
            _rightListening = false;
          }
        });
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Conversation'),
        backgroundColor: Colors.transparent,
      ),
      extendBodyBehindAppBar: true,
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [AppColors.deepTeal, AppColors.oceanBlue],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
        ),
        padding: const EdgeInsets.fromLTRB(
          AppSpace.gutter,
          AppSpace.xxxl,
          AppSpace.gutter,
          AppSpace.gutter,
        ),
        child: SafeArea(
          child: Column(
            children: [
              Text(
                'Instant two-way translation',
                style: context.text.headlineSmall?.copyWith(
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: AppSpace.lg),
              Expanded(
                child: Row(
                  children: [
                    Expanded(
                      child: _ConversationSide(
                        language: _left,
                        text: _leftText,
                        listening: _leftListening,
                        onTap: () => _listenSide(left: true),
                        onPick: () => _pickLanguage(true),
                      ),
                    ),
                    const SizedBox(width: AppSpace.sm),
                    Expanded(
                      child: _ConversationSide(
                        language: _right,
                        text: _rightText,
                        listening: _rightListening,
                        onTap: () => _listenSide(left: false),
                        onPick: () => _pickLanguage(false),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpace.sm),
              Text(
                'Tap a microphone, speak naturally, then listen to the result.',
                textAlign: TextAlign.center,
                style: context.text.bodySmall?.copyWith(
                  color: Colors.white.withValues(alpha: 0.8),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _pickLanguage(bool left) async {
    final selected = left ? _left : _right;
    final choice = await showModalBottomSheet<TranslationLanguage>(
      context: context,
      isScrollControlled: true,
      builder: (context) => ListView(
        shrinkWrap: true,
        padding: const EdgeInsets.all(AppSpace.gutter),
        children: [
          Text(
            left ? 'First language' : 'Second language',
            style: context.text.titleLarge,
          ),
          for (final language in TranslationLanguage.supported)
            ListTile(
              selected: language.code == selected.code,
              leading: Text(language.flag),
              title: Text(language.name),
              onTap: () => Navigator.pop(context, language),
            ),
        ],
      ),
    );
    if (choice != null) {
      setState(() {
        if (left) {
          _left = choice;
        } else {
          _right = choice;
        }
      });
    }
  }
}

class _ConversationSide extends StatelessWidget {
  const _ConversationSide({
    required this.language,
    required this.text,
    required this.listening,
    required this.onTap,
    required this.onPick,
  });

  final TranslationLanguage language;
  final String text;
  final bool listening;
  final VoidCallback onTap;
  final VoidCallback onPick;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpace.md),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.12),
        borderRadius: AppRadius.lgAll,
        border: Border.all(color: Colors.white.withValues(alpha: 0.18)),
      ),
      child: Column(
        children: [
          TextButton(
            onPressed: onPick,
            child: Text(
              '${language.flag} ${language.name}',
              style: const TextStyle(color: Colors.white),
            ),
          ),
          const Spacer(),
          GestureDetector(
            onTap: onTap,
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 220),
              width: listening ? 96 : 82,
              height: listening ? 96 : 82,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: listening ? AppColors.warmOrange : Colors.white,
                boxShadow: const [
                  BoxShadow(
                    color: Colors.black26,
                    blurRadius: 12,
                    offset: Offset(0, 6),
                  ),
                ],
              ),
              child: Icon(
                listening ? Icons.stop_rounded : Icons.mic_rounded,
                size: 38,
                color: listening ? Colors.white : AppColors.deepTeal,
              ),
            ),
          ),
          const Spacer(),
          Text(
            text.isEmpty ? 'Tap microphone' : text,
            maxLines: 5,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: context.text.bodyMedium?.copyWith(color: Colors.white),
          ),
        ],
      ),
    );
  }
}
