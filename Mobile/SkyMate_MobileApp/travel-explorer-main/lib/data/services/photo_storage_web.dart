import 'dart:convert';

import 'package:flutter/widgets.dart' show ImageProvider, MemoryImage;
import 'package:hive_ce/hive.dart';
import 'package:image_picker/image_picker.dart';
import 'package:path/path.dart' as p;
import 'package:uuid/uuid.dart';

import '../../domain/entities/user_activity.dart';

/// Stores browser-picked images in Hive's IndexedDB-backed web storage.
class PhotoStorage {
  PhotoStorage(this._box);

  static const _boxName = 'travel_explorer_photos';
  static const _uuid = Uuid();

  final Box<String> _box;
  final ImagePicker _picker = ImagePicker();
  final Map<String, ImageProvider<Object>> _imageCache = {};

  static Future<PhotoStorage> open() async =>
      PhotoStorage(await Hive.openBox<String>(_boxName));

  ImageProvider<Object>? resolve(String relativePath) {
    final cached = _imageCache[relativePath];
    if (cached != null) return cached;
    final encoded = _box.get(relativePath);
    if (encoded == null) return null;
    final image = MemoryImage(base64Decode(encoded));
    _imageCache[relativePath] = image;
    return image;
  }

  Future<List<TravelPhoto>> pickFromGallery({int? limit}) async {
    final picked = await _picker.pickMultiImage(
      imageQuality: 85,
      maxWidth: 2400,
      limit: limit,
    );
    return _import(picked);
  }

  Future<List<TravelPhoto>> pickFromCamera() async {
    final shot = await _picker.pickImage(
      source: ImageSource.camera,
      imageQuality: 85,
      maxWidth: 2400,
    );
    return shot == null ? const [] : _import([shot]);
  }

  Future<String?> pickSingleRelative() async {
    final picked = await _picker.pickImage(
      source: ImageSource.gallery,
      imageQuality: 85,
      maxWidth: 1200,
    );
    if (picked == null) return null;
    final photos = await _import([picked]);
    return photos.isEmpty ? null : photos.first.path;
  }

  Future<List<TravelPhoto>> _import(List<XFile> files) async {
    final out = <TravelPhoto>[];
    for (final file in files) {
      final id = _uuid.v4();
      final ext = p.extension(file.name).isEmpty
          ? '.jpg'
          : p.extension(file.name);
      final name = '$id$ext';
      await _box.put(name, base64Encode(await file.readAsBytes()));
      out.add(TravelPhoto(id: id, path: name, addedAt: DateTime.now()));
    }
    return out;
  }

  Future<void> delete(String relativePath) async {
    _imageCache.remove(relativePath);
    await _box.delete(relativePath);
  }

  Future<void> deleteAll() async {
    _imageCache.clear();
    await _box.clear();
  }
}
