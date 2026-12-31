import 'package:flutter/material.dart';

/// Shows [placeholder] until this spot is within one screen of being visible,
/// then builds [builder] and keeps it. Long product lists use it so that photos
/// far down the page are not downloaded until the visitor scrolls towards them.
class LoadWhenNear extends StatefulWidget {
  final WidgetBuilder builder;
  final Widget placeholder;

  const LoadWhenNear({
    super.key,
    required this.builder,
    required this.placeholder,
  });

  @override
  State<LoadWhenNear> createState() => _LoadWhenNearState();
}

class _LoadWhenNearState extends State<LoadWhenNear> {
  bool _near = false;
  ScrollableState? _page;
  double _lastChecked = double.negativeInfinity;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_near) return;
    // Product grids sit inside the page's own scroll view and do not scroll
    // themselves, so follow the outermost one.
    ScrollableState? outer = Scrollable.maybeOf(context);
    while (outer != null) {
      final next = Scrollable.maybeOf(outer.context);
      if (next == null) break;
      outer = next;
    }
    if (outer != _page) {
      _page?.position.removeListener(_onScroll);
      _page = outer;
      _page?.position.addListener(_onScroll);
    }
    _checkAfterLayout();
  }

  @override
  void didUpdateWidget(LoadWhenNear oldWidget) {
    super.didUpdateWidget(oldWidget);
    // The list may have been filtered or sorted, which moves this spot.
    if (!_near) _checkAfterLayout();
  }

  @override
  void dispose() {
    _page?.position.removeListener(_onScroll);
    super.dispose();
  }

  void _checkAfterLayout() {
    WidgetsBinding.instance.addPostFrameCallback((_) => _check());
  }

  void _onScroll() {
    final pixels = _page!.position.pixels;
    if ((pixels - _lastChecked).abs() < 80) return;
    _lastChecked = pixels;
    _check();
  }

  void _check() {
    if (!mounted || _near) return;
    final page = _page?.context.findRenderObject();
    final self = context.findRenderObject();
    var near = true;
    if (page is RenderBox && self is RenderBox && page.hasSize && self.hasSize) {
      final top = self.localToGlobal(Offset.zero, ancestor: page).dy;
      final screen = page.size.height;
      near = top < screen * 2 && top + self.size.height > -screen;
    }
    if (!near) return;
    _page?.position.removeListener(_onScroll);
    setState(() => _near = true);
  }

  @override
  Widget build(BuildContext context) =>
      _near ? widget.builder(context) : widget.placeholder;
}
