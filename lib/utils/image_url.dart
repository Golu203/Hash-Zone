import 'package:flutter/widgets.dart';

/// Widths requested from Cloudinary. A short list keeps the number of generated
/// copies small and lets screens of similar size share a cached file.
const _widths = [200, 400, 600, 800, 1200, 1600, 2400];

/// Delivery address for [url], compressed and no wider than it is shown.
///
/// [logicalWidth] is the width on screen; the device's pixel density is added
/// here. Addresses that are not plain Cloudinary uploads are returned unchanged.
String sizedImageUrl(BuildContext context, String url, double logicalWidth) {
  final ratio = MediaQuery.devicePixelRatioOf(context).clamp(1.0, 3.0);
  return imageUrlForWidth(url, logicalWidth * ratio);
}

String imageUrlForWidth(String url, double pixels) {
  const marker = '/image/upload/';
  if (!url.contains('res.cloudinary.com') ||
      !url.contains(marker) ||
      url.contains('${marker}f_auto')) {
    return url;
  }
  return url.replaceFirst(
      marker, '${marker}f_auto,q_auto,w_${bucketWidth(pixels)},c_limit/');
}

int bucketWidth(double pixels) =>
    _widths.firstWhere((w) => w >= pixels, orElse: () => _widths.last);
