import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../application/catalog.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/labels.dart';
import '../../domain/entities/user_activity.dart';
import 'gemini_chat_service.dart';

class ChatbotOverlay extends StatefulWidget {
  const ChatbotOverlay({
    super.key,
    this.chatService,
    this.trips = const [],
    this.catalog,
  });

  final SkyMateChatService? chatService;
  final List<Trip> trips;
  final Catalog? catalog;

  @override
  State<ChatbotOverlay> createState() => _ChatbotOverlayState();
}

enum _AssistantTokenAction { save, remove }

enum _AssistantMenuAction { configureToken, clearChat }

class _ChatbotOverlayState extends State<ChatbotOverlay>
    with SingleTickerProviderStateMixin {
  static const _historyKey = 'travel_assistant_chat_history';

  late final SkyMateChatService _service;
  final _input = TextEditingController();
  final _scroll = ScrollController();
  final List<ChatMessage> _messages = [];
  late final AnimationController _controller;
  late final Animation<Offset> _slide;
  bool _open = false;
  bool _loading = false;
  bool _hasSession = false;
  bool _idleHidden = false;
  String? _backendStatusError;
  String? _selectedTripId;
  Offset? _fabPosition;
  Timer? _idleTimer;

  @override
  void initState() {
    super.initState();
    _service = widget.chatService ?? SkyMateChatService();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 320),
      reverseDuration: const Duration(milliseconds: 240),
    );
    _slide = Tween<Offset>(
      begin: const Offset(1.08, 0),
      end: Offset.zero,
    ).animate(CurvedAnimation(parent: _controller, curve: Curves.easeOutCubic));
    _load();
    _resetIdleTimer();
  }

  @override
  void dispose() {
    _controller.dispose();
    _input.dispose();
    _scroll.dispose();
    if (widget.chatService == null) _service.dispose();
    _idleTimer?.cancel();
    super.dispose();
  }

  Future<void> _load() async {
    var session = false;
    String? backendStatusError;
    try {
      session = await _service.hasSession;
    } on SkyMateChatException catch (error) {
      backendStatusError = error.message;
    } on MissingPluginException {
      backendStatusError = 'Secure storage is unavailable on this platform.';
    } on PlatformException catch (error) {
      debugPrint('Could not load the SkyMate session: $error');
      backendStatusError = 'SkyMate session storage is unavailable.';
    }

    _messages.clear();
    if (session && _service.usesLocalGeminiProxy) {
      backendStatusError ??= await _loadLocalHistory();
    } else if (session && !_service.usesLovableAssistant) {
      try {
        final history = await _service.loadHistory();
        _messages.addAll(history.skip(math.max(0, history.length - 40)));
      } on SkyMateChatException catch (error) {
        backendStatusError ??= error.message;
      } on FormatException catch (error) {
        debugPrint('Could not decode cloud chat history: $error');
        backendStatusError ??= 'Cloud chat history could not be read.';
      } on MissingPluginException {
        backendStatusError ??=
            'Secure storage is unavailable on this platform.';
      } on PlatformException catch (error) {
        debugPrint('Could not load cloud chat history: $error');
        backendStatusError ??= 'Cloud chat history could not be loaded.';
      }
    }
    if (!mounted) return;
    setState(() {
      _hasSession = session;
      _backendStatusError = backendStatusError;
    });
  }

  Future<String?> _loadLocalHistory() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_historyKey);
      if (raw == null) return null;
      final decoded = jsonDecode(raw);
      if (decoded is! List<dynamic>) {
        throw const FormatException('Chat history must be a list.');
      }
      final history = decoded
          .whereType<Map>()
          .map((item) => ChatMessage.fromJson(Map<String, dynamic>.from(item)))
          .toList();
      _messages.addAll(history.skip(math.max(0, history.length - 40)));
      return null;
    } on FormatException catch (error) {
      debugPrint('Could not decode saved chat history: $error');
      return 'Saved chat history could not be read.';
    } on MissingPluginException {
      return 'Chat history storage is unavailable.';
    } on PlatformException catch (error) {
      debugPrint('Could not load saved chat history: $error');
      return 'Chat history storage is unavailable.';
    }
  }

  Future<void> _saveHistory() async {
    if (!_service.usesLocalGeminiProxy) return;
    try {
      final prefs = await SharedPreferences.getInstance();
      final saved = await prefs.setString(
        _historyKey,
        jsonEncode(_messages.map((item) => item.toJson()).toList()),
      );
      if (!saved) _reportHistorySaveFailure('Storage rejected the update.');
    } on MissingPluginException catch (error) {
      _reportHistorySaveFailure(error);
    } on PlatformException catch (error) {
      _reportHistorySaveFailure(error);
    }
  }

  void _reportHistorySaveFailure(Object error) {
    debugPrint('Could not save chat history: $error');
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Chat history could not be saved.')),
    );
  }

  Future<bool> _configureLovableToken() async {
    final bool hasToken;
    try {
      hasToken = await _service.hasLovableToken;
    } on MissingPluginException {
      _showTokenStorageError('Secure storage is unavailable on this platform.');
      return false;
    } on PlatformException catch (error) {
      debugPrint('Could not read the assistant token state: $error');
      _showTokenStorageError('Assistant token storage is unavailable.');
      return false;
    }
    if (!mounted) return false;

    var token = '';
    final action = await showDialog<_AssistantTokenAction>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Connect Travel Assistant'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Enter your assistant token. It is stored securely on this device.',
            ),
            const SizedBox(height: AppSpace.md),
            TextField(
              obscureText: true,
              autocorrect: false,
              enableSuggestions: false,
              onChanged: (value) => token = value,
              decoration: const InputDecoration(
                labelText: 'Assistant token',
                hintText: 'Paste the token only, without "Bearer"',
              ),
            ),
          ],
        ),
        actions: [
          if (hasToken)
            TextButton(
              onPressed: () =>
                  Navigator.pop(context, _AssistantTokenAction.remove),
              child: const Text('Remove token'),
            ),
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, _AssistantTokenAction.save),
            child: const Text('Save'),
          ),
        ],
      ),
    );
    if (!mounted || action == null) return false;

    try {
      if (action == _AssistantTokenAction.remove) {
        await _service.clearLovableToken();
        await _load();
        return false;
      }
      await _service.saveLovableToken(token);
      setState(() {
        _hasSession = true;
        _backendStatusError = null;
        _messages.clear();
      });
      return true;
    } on SkyMateChatException catch (error) {
      _showTokenStorageError(error.message);
    } on MissingPluginException {
      _showTokenStorageError('Secure storage is unavailable on this platform.');
    } on PlatformException catch (error) {
      debugPrint('Could not update the assistant token: $error');
      _showTokenStorageError('Assistant token could not be saved.');
    }
    return false;
  }

  void _showTokenStorageError(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  void _toggle() {
    _resetIdleTimer();
    setState(() => _open = !_open);
    if (_open) {
      _controller.forward();
      WidgetsBinding.instance.addPostFrameCallback((_) => _scrollToEnd());
    } else {
      _controller.reverse();
    }
  }

  void _resetIdleTimer() {
    _idleTimer?.cancel();
    if (_open) return;
    if (_idleHidden && mounted) setState(() => _idleHidden = false);
    _idleTimer = Timer(const Duration(seconds: 30), () {
      if (!mounted || _open) return;
      setState(() => _idleHidden = true);
    });
  }

  Future<void> _scrollToEnd() async {
    await Future<void>.delayed(const Duration(milliseconds: 80));
    if (_scroll.hasClients) {
      await _scroll.animateTo(
        _scroll.position.maxScrollExtent,
        duration: const Duration(milliseconds: 280),
        curve: Curves.easeOutCubic,
      );
    }
  }

  Trip? get _selectedTrip {
    for (final trip in widget.trips) {
      if (trip.id == _selectedTripId) return trip;
    }
    return null;
  }

  Future<void> _selectTripContext() async {
    if (widget.trips.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Plan a trip first to attach its context.'),
        ),
      );
      return;
    }
    final selectedId = await showModalBottomSheet<String>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (context) => FractionallySizedBox(
        heightFactor: 0.75,
        child: SafeArea(
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: AppSpace.gutter,
                    vertical: AppSpace.sm,
                  ),
                  child: Text(
                    'When you attach a trip, its destination, dates, travelers, budget and planned activities are sent to SkyMate and saved with this conversation. Private notes, photos and account details are not sent.',
                    style: context.text.bodySmall,
                  ),
                ),
                ListTile(
                  leading: const Icon(Icons.chat_bubble_outline_rounded),
                  title: const Text('No trip context'),
                  onTap: () => Navigator.pop(context, ''),
                ),
                for (final trip in widget.trips)
                  ListTile(
                    leading: const Icon(Icons.luggage_outlined),
                    title: Text(trip.title),
                    subtitle: Text(
                      '${widget.catalog?.destination(trip.destinationId)?.name ?? trip.destinationId} · '
                      '${plural(trip.days.length, 'day')}',
                    ),
                    selected: trip.id == _selectedTripId,
                    onTap: () => Navigator.pop(context, trip.id),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
    if (selectedId == null || !mounted) return;
    setState(() => _selectedTripId = selectedId.isEmpty ? null : selectedId);
  }

  String? _messageWithTripContext(String question) {
    const maximumLength = 1000;
    if (question.length > maximumLength) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Messages can contain up to 1,000 characters.'),
        ),
      );
      return null;
    }
    final trip = _selectedTrip;
    if (trip == null) return question;

    final destination =
        widget.catalog?.destination(trip.destinationId)?.name ??
        trip.destinationId;
    final details = <String>[
      'Destination: $destination.',
      'Dates: ${formatDate(trip.startDate)} to ${formatDate(trip.endDate)}.',
      'Duration: ${plural(trip.days.length, 'day')}; travelers: ${trip.travelers}.',
      if (trip.dailyBudgetPerPerson > 0)
        'Daily budget: ${trip.dailyBudgetPerPerson} ${trip.currencyCode} per traveler.',
      for (var index = 0; index < trip.days.length; index++)
        if (trip.days[index].activities.isNotEmpty)
          'Day ${index + 1}: ${trip.days[index].activities.map((activity) => activity.title).join(', ')}.',
    ].join('\n');
    final prefix = '${ChatMessage.tripContextStartMarker}\n';
    final suffix = '\n${ChatMessage.tripContextEndMarker}\n\n';
    final available =
        maximumLength - question.length - prefix.length - suffix.length;
    if (available < 32) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Shorten your question or remove the trip context.'),
        ),
      );
      return null;
    }
    return '$prefix${_truncateByUtf16Length(details, available)}$suffix$question';
  }

  Future<void> _send([String? suggested]) async {
    final text = (suggested ?? _input.text).trim();
    if (text.isEmpty || _loading) return;
    bool hasSession;
    try {
      hasSession = await _service.hasSession;
    } on SkyMateChatException catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(error.message)));
      return;
    } on MissingPluginException {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Secure storage is unavailable on this platform.'),
        ),
      );
      return;
    } on PlatformException catch (error) {
      debugPrint('Could not check the SkyMate session: $error');
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('SkyMate session storage is unavailable.'),
        ),
      );
      return;
    }
    if (!hasSession) {
      if (!await _configureLovableToken() || !mounted) return;
    }

    final requestMessage = _messageWithTripContext(text);
    if (requestMessage == null) return;
    setState(() {
      _messages.add(
        ChatMessage(role: 'user', content: text, createdAt: DateTime.now()),
      );
      _loading = true;
      _input.clear();
    });
    await _saveHistory();
    await _scrollToEnd();

    try {
      final reply = await _service.send(message: requestMessage);
      if (!mounted) return;
      setState(() {
        _messages.add(
          ChatMessage(
            role: 'assistant',
            content: reply,
            createdAt: DateTime.now(),
          ),
        );
      });
      await _saveHistory();
      await _scrollToEnd();
    } catch (error) {
      if (!mounted) return;
      final message = error is SkyMateChatException
          ? error.message
          : error.toString();
      setState(() {
        _messages.add(
          ChatMessage(
            role: 'assistant',
            content: message,
            createdAt: DateTime.now(),
          ),
        );
        if (_input.text.trim().isEmpty) {
          _input.value = TextEditingValue(
            text: text,
            selection: TextSelection.collapsed(offset: text.length),
          );
        }
      });
      await _saveHistory();
      await _scrollToEnd();
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _clearChat() async {
    final isLovableChat = _service.usesLovableAssistant;
    final isCloudHistory =
        _hasSession && !_service.usesLocalGeminiProxy && !isLovableChat;
    if (isCloudHistory) {
      final shouldDelete = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('Delete cloud conversation?'),
          content: const Text(
            'This permanently deletes this conversation and its messages from your SkyMate account.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Delete'),
            ),
          ],
        ),
      );
      if (shouldDelete != true || !mounted) return;
      try {
        await _service.clearHistory();
      } on SkyMateChatException catch (error) {
        if (mounted) {
          ScaffoldMessenger.of(context)
              .showSnackBar(SnackBar(content: Text(error.message)));
        }
        return;
      } on FormatException catch (error) {
        debugPrint('Could not clear the cloud conversation: $error');
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Cloud conversation could not be deleted.'),
            ),
          );
        }
        return;
      } on MissingPluginException {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Secure storage is unavailable.')),
          );
        }
        return;
      } on PlatformException catch (error) {
        debugPrint('Could not clear the cloud conversation: $error');
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Cloud conversation could not be deleted.'),
            ),
          );
        }
        return;
      }
    }
    if (isLovableChat) _service.newLovableConversation();
    setState(() => _messages.clear());
    await _saveHistory();
  }

  @override
  Widget build(BuildContext context) {
    final selectedTrip = _selectedTrip;
    final selectedDestination = selectedTrip == null
        ? null
        : widget.catalog?.destination(selectedTrip.destinationId)?.name ??
              selectedTrip.destinationId;
    final size = MediaQuery.sizeOf(context);
    final width = size.width;
    final panelWidth = width < 560 ? math.max(0.0, width - 24) : 380.0;
    final bottomSafe = MediaQuery.paddingOf(context).bottom;
    final keyboardInset = MediaQuery.viewInsetsOf(context).bottom;
    final panelBottomInset = math.max(bottomSafe, keyboardInset);
    final panelHeight = math.max(
      0.0,
      math.min(
        size.height * (width < 560 ? 0.74 : 0.66),
        size.height - panelBottomInset - 24,
      ),
    );

    return Stack(
      clipBehavior: Clip.hardEdge,
      children: [
        if (_open)
          Positioned.fill(
            child: GestureDetector(
              onTap: _toggle,
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                color: AppColors.charcoal.withValues(alpha: 0.14),
              ),
            ),
          ),
        if (_open)
          Positioned(
            right: 12,
            bottom: 12 + panelBottomInset,
            width: panelWidth,
            height: panelHeight,
            child: SlideTransition(
              position: _slide,
              child: Material(
                elevation: 22,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(AppRadius.lg),
                ),
                clipBehavior: Clip.antiAlias,
                color: context.palette.card,
                child: Column(
                  children: [
                    Container(
                      padding: const EdgeInsets.fromLTRB(
                        AppSpace.lg,
                        AppSpace.md,
                        AppSpace.sm,
                        AppSpace.md,
                      ),
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          colors: [AppColors.deepTeal, AppColors.oceanBlue],
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 42,
                            height: 42,
                            decoration: const BoxDecoration(
                              color: Colors.white24,
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(
                              Icons.auto_awesome_rounded,
                              color: Colors.white,
                            ),
                          ),
                          const SizedBox(width: AppSpace.sm),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Travel Assistant',
                                  style: context.text.titleMedium?.copyWith(
                                    color: Colors.white,
                                  ),
                                ),
                                Text(
                                  _backendStatusError ??
                                      (_service.usesLocalGeminiProxy
                                          ? 'Local debug · not synced'
                                          : _service.usesLovableAssistant
                                          ? 'Lovable assistant connected'
                                          : _hasSession
                                          ? 'Synced to your SkyMate account'
                                          : 'Add assistant token to connect'),
                                  style: context.text.bodySmall?.copyWith(
                                    color: Colors.white70,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          PopupMenuButton<_AssistantMenuAction>(
                            tooltip: 'Assistant options',
                            iconColor: Colors.white,
                            onSelected: (action) {
                              switch (action) {
                                case _AssistantMenuAction.configureToken:
                                  _configureLovableToken();
                                case _AssistantMenuAction.clearChat:
                                  _clearChat();
                              }
                            },
                            itemBuilder: (context) => [
                              const PopupMenuItem(
                                value: _AssistantMenuAction.configureToken,
                                child: Text('Assistant token'),
                              ),
                              const PopupMenuItem(
                                value: _AssistantMenuAction.clearChat,
                                child: Text('Clear chat'),
                              ),
                            ],
                          ),
                          IconButton(
                            tooltip: 'Close assistant',
                            onPressed: _toggle,
                            color: Colors.white,
                            icon: const Icon(Icons.close_rounded),
                          ),
                        ],
                      ),
                    ),
                    Expanded(
                      child: _messages.isEmpty
                          ? _EmptyChat(onSuggestion: _send)
                          : ListView.builder(
                              controller: _scroll,
                              padding: const EdgeInsets.all(AppSpace.md),
                              itemCount: _messages.length,
                              itemBuilder: (context, index) {
                                final message = _messages[index];
                                final isUser = message.role == 'user';
                                return Align(
                                  alignment: isUser
                                      ? Alignment.centerRight
                                      : Alignment.centerLeft,
                                  child: Container(
                                    constraints: const BoxConstraints(
                                      maxWidth: 290,
                                    ),
                                    margin: const EdgeInsets.only(
                                      bottom: AppSpace.sm,
                                    ),
                                    padding: const EdgeInsets.all(AppSpace.md),
                                    decoration: BoxDecoration(
                                      color: isUser
                                          ? AppColors.deepTeal
                                          : context.palette.chip,
                                      borderRadius: BorderRadius.only(
                                        topLeft: const Radius.circular(
                                          AppRadius.md,
                                        ),
                                        topRight: const Radius.circular(
                                          AppRadius.md,
                                        ),
                                        bottomLeft: Radius.circular(
                                          isUser ? AppRadius.md : 4,
                                        ),
                                        bottomRight: Radius.circular(
                                          isUser ? 4 : AppRadius.md,
                                        ),
                                      ),
                                    ),
                                    child: Text(
                                      message.content,
                                      style: context.text.bodyMedium?.copyWith(
                                        color: isUser
                                            ? Colors.white
                                            : context.colors.onSurface,
                                      ),
                                    ),
                                  ),
                                );
                              },
                            ),
                    ),
                    if (_loading)
                      const LinearProgressIndicator(
                        minHeight: 2,
                        color: AppColors.warmOrange,
                      ),
                    if (selectedTrip != null)
                      Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpace.md,
                          vertical: AppSpace.xs,
                        ),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.luggage_outlined,
                              size: 18,
                              color: AppColors.deepTeal,
                            ),
                            const SizedBox(width: AppSpace.xs),
                            Expanded(
                              child: Text(
                                'Trip context: $selectedDestination',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: context.text.labelLarge,
                              ),
                            ),
                            IconButton(
                              tooltip: 'Remove trip context',
                              visualDensity: VisualDensity.compact,
                              onPressed: () =>
                                  setState(() => _selectedTripId = null),
                              icon: const Icon(Icons.close_rounded),
                            ),
                          ],
                        ),
                      ),
                    SafeArea(
                      top: false,
                      child: Padding(
                        padding: const EdgeInsets.all(AppSpace.sm),
                        child: Row(
                          children: [
                            IconButton(
                              tooltip: 'Select trip context',
                              onPressed: _selectTripContext,
                              icon: const Icon(Icons.luggage_outlined),
                            ),
                            Expanded(
                              child: TextField(
                                controller: _input,
                                maxLines: 3,
                                minLines: 1,
                                textInputAction: TextInputAction.send,
                                onSubmitted: (_) => _send(),
                                decoration: const InputDecoration(
                                  hintText: 'Ask about a trip…',
                                  isDense: true,
                                ),
                              ),
                            ),
                            const SizedBox(width: AppSpace.xs),
                            IconButton.filled(
                              tooltip: 'Send',
                              onPressed: _loading ? null : () => _send(),
                              icon: const Icon(Icons.arrow_upward_rounded),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        Builder(
          builder: (context) {
            final size = MediaQuery.sizeOf(context);
            _fabPosition ??= Offset(
              size.width - 74,
              size.height - 170 - bottomSafe,
            );
            final clamped = Offset(
              _clampFabOffset(
                _fabPosition!.dx,
                size.width,
                minMargin: 12,
                maxMargin: 12,
              ),
              _clampFabOffset(
                _fabPosition!.dy,
                size.height,
                minMargin: 44,
                maxMargin: 60,
              ),
            );
            final left = _idleHidden
                ? math.max(0.0, size.width - 34)
                : clamped.dx;
            final top = clamped.dy;
            return AnimatedPositioned(
              duration: const Duration(milliseconds: 260),
              curve: Curves.easeOutCubic,
              left: left,
              top: top,
              child: GestureDetector(
                onPanStart: (_) => _resetIdleTimer(),
                onPanUpdate: (details) {
                  if (_open) return;
                  setState(() {
                    _idleHidden = false;
                    _fabPosition = Offset(
                      _clampFabOffset(
                        clamped.dx + details.delta.dx,
                        size.width,
                        minMargin: 12,
                        maxMargin: 12,
                      ),
                      _clampFabOffset(
                        clamped.dy + details.delta.dy,
                        size.height,
                        minMargin: 44,
                        maxMargin: 60,
                      ),
                    );
                  });
                },
                onPanEnd: (_) => _resetIdleTimer(),
                child: Tooltip(
                  message: _open
                      ? 'Close Travel Assistant'
                      : 'Open Travel Assistant',
                  child: AnimatedScale(
                    duration: const Duration(milliseconds: 260),
                    scale: _idleHidden ? 0.58 : 1,
                    child: FloatingActionButton(
                      shape: const CircleBorder(),
                      heroTag: 'travel-assistant-fab',
                      onPressed: () {
                        _resetIdleTimer();
                        _toggle();
                      },
                      backgroundColor: _open
                          ? AppColors.deepTeal
                          : Colors.white,
                      foregroundColor: _open
                          ? Colors.white
                          : AppColors.deepTeal,
                      elevation: 8,
                      child: AnimatedSwitcher(
                        duration: const Duration(milliseconds: 180),
                        child: _open
                            ? const Icon(
                                Icons.close_rounded,
                                key: ValueKey('close'),
                                size: 30,
                              )
                            : ClipOval(
                                key: const ValueKey('assistant-avatar'),
                                child: Image.asset(
                                  'assets/images/chatbot_assistant.png',
                                  width: 56,
                                  height: 56,
                                  fit: BoxFit.cover,
                                  errorBuilder: (_, _, _) => const Icon(
                                    Icons.support_agent_rounded,
                                    size: 30,
                                  ),
                                ),
                              ),
                      ),
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}

String _truncateByUtf16Length(String value, int maxLength) {
  final result = StringBuffer();
  var length = 0;
  var truncated = false;
  for (final rune in value.runes) {
    final runeLength = rune > 0xffff ? 2 : 1;
    if (length + runeLength > maxLength) {
      truncated = true;
      break;
    }
    result.writeCharCode(rune);
    length += runeLength;
  }
  if (truncated && length < maxLength) result.write('…');
  return result.toString();
}

double _clampFabOffset(
  double offset,
  double screenExtent, {
  required double minMargin,
  required double maxMargin,
}) {
  const fabExtent = 56.0;
  final maxOffset = math.max(0.0, screenExtent - fabExtent - maxMargin);
  final minOffset = math.min(minMargin, maxOffset);
  return offset.clamp(minOffset, maxOffset).toDouble();
}

class _EmptyChat extends StatelessWidget {
  const _EmptyChat({required this.onSuggestion});

  final ValueChanged<String> onSuggestion;

  @override
  Widget build(BuildContext context) {
    final suggestions = [
      'Plan a 3-day Cairo trip',
      'Best time to visit Jaipur',
      'What should I pack for the mountains?',
    ];
    return ListView(
      padding: const EdgeInsets.all(AppSpace.lg),
      children: [
        Container(
          width: 58,
          height: 58,
          decoration: BoxDecoration(
            color: AppColors.deepTeal.withValues(alpha: 0.1),
            shape: BoxShape.circle,
          ),
          child: const Icon(
            Icons.assistant_rounded,
            color: AppColors.deepTeal,
            size: 30,
          ),
        ),
        const SizedBox(height: AppSpace.md),
        Text('Where should we explore?', style: context.text.titleLarge),
        const SizedBox(height: AppSpace.sm),
        Text(
          'Ask for trip ideas, seasonal guidance, food suggestions or a simple itinerary.',
          style: context.text.bodyMedium?.copyWith(
            color: context.palette.muted,
          ),
        ),
        const SizedBox(height: AppSpace.lg),
        for (final suggestion in suggestions) ...[
          OutlinedButton(
            onPressed: () => onSuggestion(suggestion),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text(suggestion),
            ),
          ),
          const SizedBox(height: AppSpace.sm),
        ],
      ],
    );
  }
}
