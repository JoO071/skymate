import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../application/providers.dart';
import '../../core/router/routes.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/media.dart';
import '../../core/widgets/scene_art.dart';
import '../../data/mock/egypt_media.dart';
import '../../data/mock/wiki_media.dart';
import '../../domain/entities/geography.dart';
import '../../domain/entities/media.dart';

class IntroScreen extends ConsumerStatefulWidget {
  const IntroScreen({super.key});

  @override
  ConsumerState<IntroScreen> createState() => _IntroScreenState();
}

class _IntroScreenState extends ConsumerState<IntroScreen> {
  final _pages = [
    _IntroPageData(
      title: 'Find places worth the trip',
      description:
          'Explore inspiring destinations, local highlights, and hidden gems.',
      theme: SceneTheme.beach,
      photo: wikiMedia['goa']!.photo,
    ),
    _IntroPageData(
      title: 'Plan your next adventure',
      description: 'Build itineraries around the places, dates, and experiences you love.',
      theme: SceneTheme.mountains,
      photo: wikiMedia['chikmagalur']!.photo,
    ),
    _IntroPageData(
      title: 'Keep every travel memory',
      description: 'Save places, record visits, and collect your favorite moments in one place.',
      theme: SceneTheme.forest,
      photo: egyptMedia['giza.pyramids']!.photo,
    ),
  ];

  final _controller = PageController();
  int _currentPage = 0;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _finish() {
    ref.read(startupFlowProvider.notifier).complete();
    context.go(Routes.authWelcome);
  }

  void _next() {
    if (_currentPage == _pages.length - 1) {
      _finish();
      return;
    }
    _controller.nextPage(
      duration: AppDurations.medium,
      curve: Curves.easeOutCubic,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: PageView.builder(
        controller: _controller,
        itemCount: _pages.length,
        onPageChanged: (page) => setState(() => _currentPage = page),
        itemBuilder: (context, index) => _IntroPage(
          data: _pages[index],
          currentPage: index,
          pageCount: _pages.length,
          onSkip: _finish,
          onNext: _next,
        ),
      ),
    );
  }
}

class _IntroPageData {
  const _IntroPageData({
    required this.title,
    required this.description,
    required this.theme,
    required this.photo,
  });

  final String title;
  final String description;
  final SceneTheme theme;
  final RemotePhoto photo;
}

class _IntroPage extends StatelessWidget {
  const _IntroPage({
    required this.data,
    required this.currentPage,
    required this.pageCount,
    required this.onSkip,
    required this.onNext,
  });

  final _IntroPageData data;
  final int currentPage;
  final int pageCount;
  final VoidCallback onSkip;
  final VoidCallback onNext;

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        RemoteImage(
          url: data.photo.url,
          fallback: SceneArt(theme: data.theme, seed: data.title),
        ),
        const DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              stops: [0, 0.38, 1],
              colors: [Color(0x33000000), Color(0x00000000), Color(0xD9000000)],
            ),
          ),
        ),
        SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(
              AppSpace.xl,
              AppSpace.sm,
              AppSpace.xl,
              AppSpace.lg,
            ),
            child: LayoutBuilder(
              builder: (context, constraints) => SingleChildScrollView(
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: constraints.maxHeight),
                  child: IntrinsicHeight(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            Image.asset(
                              'assets/branding/splash_logo.png',
                              width: 36,
                              height: 36,
                              fit: BoxFit.contain,
                            ),
                            const SizedBox(width: AppSpace.sm),
                            Expanded(
                              child: Text(
                                'Travel Explorer',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: context.text.titleSmall?.copyWith(
                                  color: Colors.white,
                                  letterSpacing: 0.2,
                                  shadows: const [
                                    Shadow(
                                      color: Colors.black54,
                                      blurRadius: 8,
                                    ),
                                  ],
                                ),
                              ),
                            ),
                            TextButton(
                              onPressed: onSkip,
                              style: TextButton.styleFrom(
                                foregroundColor: Colors.white,
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                ),
                              ),
                              child: const Text('Skip'),
                            ),
                          ],
                        ),
                        const Spacer(flex: 2),
                        Text(
                          data.title,
                          textAlign: TextAlign.center,
                          style: context.text.headlineMedium?.copyWith(
                            color: Colors.white,
                            fontSize: 27,
                            height: 1.18,
                            shadows: const [
                              Shadow(color: Colors.black54, blurRadius: 10),
                            ],
                          ),
                        ),
                        const SizedBox(height: AppSpace.md),
                        Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: AppSpace.md,
                          ),
                          child: Text(
                            data.description,
                            textAlign: TextAlign.center,
                            style: context.text.bodyLarge?.copyWith(
                              color: Colors.white.withValues(alpha: 0.92),
                              height: 1.5,
                              shadows: const [
                                Shadow(color: Colors.black54, blurRadius: 8),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: AppSpace.md),
                        Align(
                          alignment: Alignment.center,
                          child: PhotoCredit(photo: data.photo),
                        ),
                        const Spacer(),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: List.generate(
                            pageCount,
                            (index) => AnimatedContainer(
                              duration: AppDurations.fast,
                              margin: const EdgeInsets.symmetric(
                                horizontal: AppSpace.xs,
                              ),
                              width: index == currentPage ? 24 : 7,
                              height: 7,
                              decoration: BoxDecoration(
                                color: index == currentPage
                                    ? Colors.white
                                    : Colors.white.withValues(alpha: 0.48),
                                borderRadius: BorderRadius.circular(8),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: AppSpace.lg),
                        SizedBox(
                          width: double.infinity,
                          height: 58,
                          child: FilledButton.icon(
                            onPressed: onNext,
                            style: FilledButton.styleFrom(
                              backgroundColor: context.colors.primary,
                              foregroundColor: context.colors.onPrimary,
                              shape: const StadiumBorder(),
                            ),
                            icon: const Icon(Icons.arrow_forward_rounded),
                            label: Text(
                              currentPage == pageCount - 1
                                  ? 'Get started'
                                  : 'Next',
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
