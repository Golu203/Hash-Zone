import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

/// Isolated Service for Backblaze B2 Invoice PDF Storage & Access.
/// Handles ONLY Admin Invoice PDFs. Does NOT touch Cloudinary or other assets.
class B2InvoiceService {
  static const String bucketName = 'hashzone-invoice-pdfs';

  // ── INVOICE LINK ─────────────────────────────────────────────────────────
  /// Address that opens a stored invoice. The server signs a temporary link and
  /// forwards to it, so the storage key never reaches the browser.
  String invoiceUrl(String objectKey) {
    // If it's a legacy Cloudinary URL or direct HTTP URL, return as-is
    if (objectKey.startsWith('http://') || objectKey.startsWith('https://') || objectKey.contains('cloudinary.com')) {
      if (objectKey.contains('/image/upload/')) {
        return objectKey.replaceFirst('/image/upload/', '/raw/upload/');
      }
      return objectKey;
    }

    final cleanKey = objectKey.startsWith('/') ? objectKey.substring(1) : objectKey;
    return Uri.base
        .resolveUri(Uri(
          path: '/api/b2-invoice',
          queryParameters: {'action': 'open', 'objectKey': cleanKey},
        ))
        .toString();
  }

  // ── UPLOAD INVOICE PDF TO BACKBLAZE B2 ──────────────────────────────────
  /// Validates PDF format and uploads file bytes to Backblaze B2 under invoices/{orderId}/{filename}.
  Future<Map<String, dynamic>> uploadInvoice({
    required Uint8List bytes,
    required String filename,
    required String orderId,
  }) async {
    // 1. Validation A: File Extension
    if (!filename.toLowerCase().endsWith('.pdf')) {
      throw Exception('Invalid File Format: Only official PDF documents (.pdf) are allowed as invoices.');
    }

    // 2. Validation B: MIME / Content Signature (%PDF-)
    if (bytes.length < 5) {
      throw Exception('Invalid PDF Content: File is corrupted or empty.');
    }
    final pdfMagicHeader = String.fromCharCodes(bytes.sublist(0, 5));
    if (pdfMagicHeader != '%PDF-') {
      throw Exception('Invalid PDF Content: Selected file is not a valid PDF document (magic header mismatch).');
    }

    final cleanFilename = filename.replaceAll(RegExp(r'[^a-zA-Z0-9_\.\-]'), '_');
    final objectKey = 'invoices/$orderId/$cleanFilename';

    final res = await http.post(
      Uri.parse('/api/b2-invoice'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'action': 'upload',
        'orderId': orderId,
        'fileName': cleanFilename,
        'fileBase64': base64Encode(bytes),
      }),
    ).timeout(const Duration(seconds: 55));

    if (res.statusCode == 413) {
      throw Exception('This PDF is too large to upload. Please use a file under 3 MB.');
    }
    if (res.statusCode != 200) {
      throw Exception('Invoice upload failed [Status ${res.statusCode}]: ${res.body}');
    }

    final data = jsonDecode(res.body) as Map<String, dynamic>;
    return {
      'available': true,
      'provider': 'backblaze_b2',
      'bucket': data['bucket'] ?? bucketName,
      'objectKey': data['objectKey'] ?? objectKey,
      'fileName': data['fileName'] ?? cleanFilename,
      'contentType': 'application/pdf',
      'uploadedAt': data['uploadedAt'] ?? DateTime.now().toIso8601String(),
    };
  }

  // ── DELETE INVOICE PDF FROM BACKBLAZE B2 ────────────────────────────────
  /// Safely deletes the specified invoice object from Backblaze B2.
  Future<void> deleteInvoice(String objectKey) async {
    if (objectKey.isEmpty || objectKey.startsWith('http://') || objectKey.startsWith('https://')) {
      // Do not touch legacy Cloudinary or invalid URLs
      return;
    }

    final cleanKey = objectKey.startsWith('/') ? objectKey.substring(1) : objectKey;

    try {
      final res = await http.post(
        Uri.parse('/api/b2-invoice'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'action': 'delete', 'objectKey': cleanKey}),
      ).timeout(const Duration(seconds: 15));
      if (res.statusCode != 200) {
        debugPrint('Non-critical B2 deletion warning: status ${res.statusCode}');
      }
    } catch (e) {
      debugPrint('Non-critical B2 deletion warning: $e');
    }
  }
}
