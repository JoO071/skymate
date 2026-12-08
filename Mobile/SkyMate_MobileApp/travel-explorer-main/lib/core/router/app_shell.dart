import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../application/catalog.dart';
import '../../application/providers.dart';
import '../theme/app_spacing.dart';
import '../theme/app_theme.dart';
import '../../domain/entities/user_activity.dart';
import '../../features/backend/skymate_session.dart';
import '../../features/chatbot/chatbot_overlay.dart';
import '../../features/chatbot/gemini_chat_service.dart';

/// Switches between a compact bottom bar and desktop side navigation.
final _chatServiceProvider = Provider.autoDispose<SkyMateChatService>((ref) {
  final service = SkyMateChatService(api: ref.watch(skyMateApiProvider));
  ref.onDispose(service.dispose);
  return service;
});

class AppShell extends ConsumerWidget {
  const AppShell({super.key, required this.shell});

  final StatefulNavigationShell shell;

  static const _tabs = [
    (Icons.home_outlined, Icons.home_rounded, 'Home'),
    (Icons.explore_outlined, Icons.explore_rounded, 'Explore'),
    (Icons.map_outlined, Icons.map_rounded, 'Map'),
    (Icons.auto_stories_outlined, Icons.auto_stories_rounded, 'My Travels'),
    (Icons.person_outline_rounded, Icons.person_rounded, 'Profile'),
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final trips = ref.watch(tripsProvider);
    final catalog = ref.watch(catalogProvider).value;
    final chatbot = ChatbotOverlay(
      chatService: ref.watch(_chatServiceProvider),
      trips: trips,
      catalog: catalog,
    );
    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth < 1080) {
          return Scaffold(
            body: Stack(fit: StackFit.expand, children: [shell, chatbot]),
            bottomNavigationBar: NavigationBar(
              selectedIndex: shell.currentIndex,
              onDestinationSelected: _selectBranch,
              destinations: [
                for (final (icon, selected, label) in _tabs)
                  NavigationDestination(
                    icon: Icon(icon),
                    selectedIcon: Icon(selected),
                    label: label,
                  ),
              ],
            ),
          );
        }

        return Scaffold(
          body: Stack(
            fit: StackFit.expand,
            children: [
              Row(
                children: [
                  SizedBox(
                    width: 256,
                    child: NavigationRail(
                      backgroundColor: context.palette.card,
                      extended: true,
                      minExtendedWidth: 256,
                      groupAlignment: -0.85,
                      selectedIndex: shell.currentIndex,
                      onDestinationSelected: _selectBranch,
                      leading: Padding(
                        padding: const EdgeInsets.fromLTRB(
                          AppSpace.lg,
                          AppSpace.xl,
                          AppSpace.lg,
                          AppSpace.lg,
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 42,
                              height: 42,
                              decoration: BoxDecoration(
                                color: context.colors.primary,
                                borderRadius: AppRadius.mdAll,
                              ),
                              child: const Icon(
                                Icons.explore_rounded,
                                color: Colors.white,
                                size: 25,
                              ),
                            ),
                            const SizedBox(width: AppSpace.sm),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Text(
                                    'Travel Explorer',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: context.text.titleSmall,
                                  ),
                                  Text(
                                    'YOUR JOURNEY, YOUR WAY',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: context.text.labelSmall?.copyWith(
                                      color: context.palette.muted,
                                      letterSpacing: 0.7,
                                      fontSize: 9,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      trailing: Padding(
                        padding: const EdgeInsets.all(AppSpace.lg),
                        child: DecoratedBox(
                          decoration: BoxDecoration(
                            color: context.colors.primaryContainer,
                            borderRadius: AppRadius.mdAll,
                          ),
                          child: Padding(
                            padding: const EdgeInsets.all(AppSpace.md),
                            child: Row(
                              children: [
                                Icon(
                                  Icons.public_rounded,
                                  color: context.colors.primary,
                                  size: 20,
                                ),
                                const SizedBox(width: AppSpace.sm),
                                Expanded(
                                  child: Text(
                                    'Discover somewhere new.',
                                    style: context.text.bodySmall?.copyWith(
                                      color: context.colors.onPrimaryContainer,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      destinations: [
                        for (final (icon, selected, label) in _tabs)
                          NavigationRailDestination(
                            icon: Icon(icon),
                            selectedIcon: Icon(selected),
                            label: Text(label),
                          ),
                      ],
                    ),
                  ),
                  VerticalDivider(
                    width: 1,
                    thickness: 1,
                    color: context.palette.line,
                  ),
                  Expanded(
                    child: LayoutBuilder(
                      builder: (context, contentConstraints) {
                        final width = contentConstraints.maxWidth
                            .clamp(0.0, 1480.0)
                            .toDouble();
                        return Center(
                          child: SizedBox(
                            width: width,
                            child: MediaQuery(
                              data: MediaQuery.of(context).copyWith(
                                size: Size(width, contentConstraints.maxHeight),
                              ),
                              child: shell,
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                ],
              ),
              chatbot,
            ],
          ),
        );
      },
    );
  }

  void _selectBranch(int index) =>
      shell.goBranch(index, initialLocation: index == shell.currentIndex);
}
