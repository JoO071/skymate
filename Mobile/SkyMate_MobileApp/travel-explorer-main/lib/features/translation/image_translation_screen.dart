import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_mlkit_language_id/google_mlkit_language_id.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common.dart';
import 'hybrid_translation_service.dart';
import 'language.dart';

class ImageTranslationScreen extends StatefulWidget {
  const ImageTranslationScreen({super.key});

  @override
  State<ImageTranslationScreen> createState() => _ImageTranslationScreenState();
}

class _ImageTranslationScreenState extends State<ImageTranslationScreen> {
  final _picker = ImagePicker();
  final _service = HybridTranslationService();
  XFile? _image;
  String _scanned = '';
  String _translated = '';
  String _detected = 'Unknown';
  TranslationLanguage _target = TranslationLanguage.byCode('en');
  bool _busy = false;

  Future<void> _pickAndScan(ImageSource source) async {
    if (kIsWeb) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Camera and OCR are available on Android and iOS.'),
        ),
      );
      return;
    }
    final file = await _picker.pickImage(source: source);
    if (file == null) return;
    setState(() {
      _image = file;
      _scanned = 'Reading text…';
      _translated = '';
      _busy = true;
    });
    final recognizer = TextRecognizer(script: TextRecognitionScript.latin);
    final identifier = LanguageIdentifier(confidenceThreshold: 0.5);
    try {
      final recognized = await recognizer.processImage(
        InputImage.fromFile(File(file.path)),
      );
      final text = recognized.text.trim();
      if (text.isEmpty) {
        setState(() => _scanned = 'No text found in this image.');
        return;
      }
      final languageCode = await identifier.identifyLanguage(text);
      final source = languageCode == 'und'
          ? TranslationLanguage.automatic
          : TranslationLanguage.byCode(languageCode);
      setState(() {
        _scanned = text;
        _detected = source.name;
      });
      await _translate(source);
    } catch (error) {
      if (!mounted) return;
      setState(() => _scanned = 'Could not scan this image: $error');
    } finally {
      await recognizer.close();
      await identifier.close();
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _translate([TranslationLanguage? source]) async {
    if (_scanned.isEmpty) return;
    setState(() => _busy = true);
    try {
      final result = await _service.translate(
        text: _scanned,
        sourceLanguage: source ?? TranslationLanguage.automatic,
        targetLanguage: _target,
      );
      if (!mounted) return;
      setState(() => _translated = result.text);
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Could not translate scanned text: $error')),
      );
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  void dispose() {
    _service.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Scan & translate')),
      body: ListView(
        padding: const EdgeInsets.all(AppSpace.gutter),
        children: [
          SurfaceCard(
            child: AspectRatio(
              aspectRatio: 16 / 10,
              child: _image == null
                  ? const Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.document_scanner_outlined, size: 48),
                          SizedBox(height: AppSpace.sm),
                          Text('Choose an image containing text'),
                        ],
                      ),
                    )
                  : kIsWeb
                  ? const SizedBox.shrink()
                  : ClipRRect(
                      borderRadius: AppRadius.mdAll,
                      child: Image.file(File(_image!.path), fit: BoxFit.cover),
                    ),
            ),
          ),
          const SizedBox(height: AppSpace.md),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => _pickAndScan(ImageSource.camera),
                  icon: const Icon(Icons.camera_alt_rounded),
                  label: const Text('Camera'),
                ),
              ),
              const SizedBox(width: AppSpace.sm),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => _pickAndScan(ImageSource.gallery),
                  icon: const Icon(Icons.photo_library_rounded),
                  label: const Text('Gallery'),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpace.md),
          DropdownButtonFormField<TranslationLanguage>(
            initialValue: _target,
            decoration: const InputDecoration(labelText: 'Translate to'),
            items: [
              for (final language in TranslationLanguage.supported)
                DropdownMenuItem(
                  value: language,
                  child: Text('${language.flag} ${language.name}'),
                ),
            ],
            onChanged: (value) async {
              if (value == null) return;
              setState(() => _target = value);
              await _translate();
            },
          ),
          if (_busy) ...[
            const SizedBox(height: AppSpace.md),
            const LinearProgressIndicator(),
          ],
          if (_scanned.isNotEmpty) ...[
            const SizedBox(height: AppSpace.lg),
            Text('Scanned text · $_detected', style: context.text.titleMedium),
            const SizedBox(height: AppSpace.sm),
            SelectableText(_scanned),
          ],
          if (_translated.isNotEmpty) ...[
            const SizedBox(height: AppSpace.lg),
            SurfaceCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Translation', style: context.text.titleMedium),
                  const SizedBox(height: AppSpace.sm),
                  SelectableText(_translated, style: context.text.bodyLarge),
                  const SizedBox(height: AppSpace.sm),
                  Align(
                    alignment: Alignment.centerRight,
                    child: OutlinedButton.icon(
                      onPressed: () async {
                        await Clipboard.setData(
                          ClipboardData(text: _translated),
                        );
                        if (!context.mounted) return;
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Translation copied')),
                        );
                      },
                      icon: const Icon(Icons.copy_rounded),
                      label: const Text('Copy'),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}
