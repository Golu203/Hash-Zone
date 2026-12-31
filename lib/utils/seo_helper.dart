import 'dart:html' as html;

class SeoHelper {
  static const _logoUrl =
      'https://www.hashzone.co.in/assets/assets/images/logo_new.jpg';

  /// The address search engines are given for a product. Products without a
  /// stored code get an "HZ-" number at load time; that number depends on the Dart
  /// compiler, so it is left out here. `productSlug` in api/_seo/catalog.js does
  /// the same. Keep the two in step.
  static String productPath(String slug) =>
      '/product/${slug.replaceFirst(RegExp(r'-hz-\d+$'), '')}';

  /// True while the page still shows the metadata the server wrote for [path]
  /// (see api/_seo/render.js). That version is richer, so it is left in place
  /// until the visitor moves to another screen.
  static bool _serverMetadataCovers(String path) {
    final marker =
        html.document.head?.querySelector('meta[name="hz-seo-path"]');
    if (marker == null) return false;
    if (marker.getAttribute('content') == path) {
      final title = html.document.head
          ?.querySelector('meta[property="og:title"]')
          ?.getAttribute('content');
      // MaterialApp replaces the tab title on start-up, so put it back.
      if (title != null && title.isNotEmpty) html.document.title = title;
      return true;
    }
    marker.remove();
    return false;
  }

  static void updateMetadata({
    required String title,
    required String description,
    required String keywords,
    required String path,
    String? imageUrl,
    String? jsonLdSchema,
  }) {
    if (_serverMetadataCovers(path)) return;

    // 1. Title
    html.document.title = title;

    // 2. Canonical URL
    const baseUrl = 'https://www.hashzone.co.in';
    final canonicalUrl = '$baseUrl$path';
    _updateLinkTag('canonical', canonicalUrl);

    // 3. Standard Meta tags
    _updateMetaTag('description', description);
    _updateMetaTag('keywords', keywords);

    // 4. Open Graph Tags
    _updateMetaProperty('og:title', title);
    _updateMetaProperty('og:description', description);
    _updateMetaProperty('og:type', 'website');
    _updateMetaProperty('og:url', canonicalUrl);
    if (imageUrl != null && imageUrl.isNotEmpty) {
      _updateMetaProperty('og:image', imageUrl);
    } else {
      _updateMetaProperty('og:image', _logoUrl);
    }

    // 5. Twitter Meta Tags
    _updateMetaTag('twitter:card', 'summary_large_image');
    _updateMetaTag('twitter:title', title);
    _updateMetaTag('twitter:description', description);
    if (imageUrl != null && imageUrl.isNotEmpty) {
      _updateMetaTag('twitter:image', imageUrl);
    } else {
      _updateMetaTag('twitter:image', _logoUrl);
    }

    // 6. JSON-LD schema for this page. The business details are a separate,
    // permanent block in web/index.html and are never touched here.
    _updateJsonLdScript(path, jsonLdSchema);
  }

  static void _updateMetaTag(String name, String content) {
    var element = html.document.head?.querySelector('meta[name="$name"]');
    if (element == null) {
      element = html.MetaElement()
        ..setAttribute('name', name);
      html.document.head?.append(element);
    }
    element.setAttribute('content', content);
  }

  static void _updateMetaProperty(String property, String content) {
    var element = html.document.head?.querySelector('meta[property="$property"]');
    if (element == null) {
      element = html.MetaElement()
        ..setAttribute('property', property);
      html.document.head?.append(element);
    }
    element.setAttribute('content', content);
  }

  static void _updateLinkTag(String rel, String href) {
    var element = html.document.head?.querySelector('link[rel="$rel"]');
    if (element == null) {
      element = html.LinkElement()
        ..setAttribute('rel', rel);
      html.document.head?.append(element);
    }
    element.setAttribute('href', href);
  }

  static void _updateJsonLdScript(String path, String? jsonLd) {
    var element = html.document.head?.querySelector('#hz-page-jsonld');
    if (jsonLd == null || jsonLd.isEmpty) {
      element?.remove();
      return;
    }
    if (element == null) {
      element = html.ScriptElement()
        ..setAttribute('type', 'application/ld+json')
        ..id = 'hz-page-jsonld';
      html.document.head?.append(element);
    }
    element.setAttribute('data-path', path);
    element.text = jsonLd;
  }
}
