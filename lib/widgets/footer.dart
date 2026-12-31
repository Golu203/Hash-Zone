import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import '../providers/business_provider.dart';

class HZFooter extends StatelessWidget {
  const HZFooter({super.key});

  Future<void> _launchSocial(BuildContext context, String? url, String platformName) async {
    if (url == null || url.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            '$platformName Coming Soon!',
            style: GoogleFonts.inter(fontWeight: FontWeight.bold, color: Colors.white),
          ),
          backgroundColor: Colors.black,
          duration: const Duration(seconds: 2),
        ),
      );
      return;
    }

    final uri = Uri.parse(url);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    } else {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('$platformName Coming Soon!', style: GoogleFonts.inter(fontWeight: FontWeight.bold)),
            backgroundColor: Colors.black,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final business = Provider.of<BusinessProvider>(context);
    final isDesktop = MediaQuery.of(context).size.width >= 900;

    return Container(
      color: const Color(0xFF000000),
      padding: EdgeInsets.symmetric(
        vertical: 50,
        horizontal: isDesktop ? 32 : 20,
      ),
      child: Column(
        children: [
          Container(
            constraints: const BoxConstraints(maxWidth: 1200),
            child: isDesktop
                ? Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(flex: 3, child: _brandColumn(context, business)),
                      const SizedBox(width: 32),
                      Expanded(flex: 2, child: _navColumn(context)),
                      const SizedBox(width: 32),
                      Expanded(flex: 2, child: _legalColumn(context)),
                      const SizedBox(width: 32),
                      Expanded(flex: 3, child: _contactColumn(context, business)),
                    ],
                  )
                : Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _brandColumn(context, business),
                      const SizedBox(height: 36),
                      _navColumn(context),
                      const SizedBox(height: 36),
                      _legalColumn(context),
                      const SizedBox(height: 36),
                      _contactColumn(context, business),
                    ],
                  ),
          ),

          const SizedBox(height: 50),
          const Divider(color: Color(0xFF222222), height: 1),
          const SizedBox(height: 30),

          // Bottom Copyright & Legal
          Container(
            constraints: const BoxConstraints(maxWidth: 1200),
            child: isDesktop
                ? Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '© ${DateTime.now().year} SREE MEENAKSHI TEXTILES (HASH ZONE). ALL RIGHTS RESERVED.',
                        style: GoogleFonts.inter(
                          fontSize: 11,
                          letterSpacing: 1.0,
                          color: const Color(0xFF888888),
                        ),
                      ),
                      Row(
                        children: [
                          InkWell(
                            onTap: () => context.go('/terms'),
                            child: Text(
                              'Terms',
                              style: GoogleFonts.inter(fontSize: 11, color: const Color(0xFF888888)),
                            ),
                          ),
                          const Text(' · ', style: TextStyle(color: Color(0xFF555555))),
                          InkWell(
                            onTap: () => context.go('/privacy'),
                            child: Text(
                              'Privacy',
                              style: GoogleFonts.inter(fontSize: 11, color: const Color(0xFF888888)),
                            ),
                          ),
                          const Text(' · ', style: TextStyle(color: Color(0xFF555555))),
                          InkWell(
                            onTap: () => context.go('/grievance'),
                            child: Text(
                              'Grievance',
                              style: GoogleFonts.inter(fontSize: 11, color: const Color(0xFF888888)),
                            ),
                          ),
                        ],
                      ),
                    ],
                  )
                : Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '© ${DateTime.now().year} SREE MEENAKSHI TEXTILES (HASH ZONE). ALL RIGHTS RESERVED.',
                        style: GoogleFonts.inter(
                          fontSize: 10,
                          letterSpacing: 0.8,
                          color: const Color(0xFF888888),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          InkWell(
                            onTap: () => context.go('/terms'),
                            child: Text('Terms', style: GoogleFonts.inter(fontSize: 10, color: const Color(0xFF888888))),
                          ),
                          const Text(' · ', style: TextStyle(color: Color(0xFF555555))),
                          InkWell(
                            onTap: () => context.go('/privacy'),
                            child: Text('Privacy', style: GoogleFonts.inter(fontSize: 10, color: const Color(0xFF888888))),
                          ),
                          const Text(' · ', style: TextStyle(color: Color(0xFF555555))),
                          InkWell(
                            onTap: () => context.go('/refund-policy'),
                            child: Text('Refunds', style: GoogleFonts.inter(fontSize: 10, color: const Color(0xFF888888))),
                          ),
                          const Text(' · ', style: TextStyle(color: Color(0xFF555555))),
                          InkWell(
                            onTap: () => context.go('/shipping-policy'),
                            child: Text('Shipping', style: GoogleFonts.inter(fontSize: 10, color: const Color(0xFF888888))),
                          ),
                        ],
                      ),
                    ],
                  ),
          ),
        ],
      ),
    );
  }

  Widget _brandColumn(BuildContext context, BusinessProvider business) {
    final social = business.settings.socialLinks;
    final isDesktop = MediaQuery.of(context).size.width >= 900;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.white24),
                image: const DecorationImage(
                  image: AssetImage('assets/images/logo_new.jpg'),
                  fit: BoxFit.cover,
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                'SREE MEENAKSHI TEXTILES',
                style: GoogleFonts.cormorantGaramond(
                  fontSize: isDesktop ? 24 : 18,
                  fontWeight: FontWeight.bold,
                  letterSpacing: isDesktop ? 2.5 : 1.5,
                  color: Colors.white,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Text(
          'Explore our digital store for high-quality menswear, womenswear, and modern apparel. Select your favorite items and inquire directly on WhatsApp.',
          style: GoogleFonts.inter(
            fontSize: 13,
            height: 1.6,
            color: const Color(0xFFCCCCCC),
          ),
        ),
        const SizedBox(height: 24),

        // Circular Ring White Outline Social Media Buttons (Matching attached photo theme)
        Wrap(
          spacing: 14,
          runSpacing: 14,
          children: [
            _circularRingButton(context, 'facebook', social['facebook'], 'Facebook'),
            _circularRingButton(context, 'twitter', social['twitter'], 'Twitter / X'),
            _circularRingButton(context, 'youtube', social['youtube'], 'YouTube'),
            _circularRingButton(context, 'instagram', social['instagram'], 'Instagram'),
            _circularRingButton(context, 'whatsapp', social['whatsapp'], 'WhatsApp'),
            _circularRingButton(context, 'maps', business.settings.googleMapsUrl, 'Google Maps'),
          ],
        ),
      ],
    );
  }

  Widget _circularRingButton(BuildContext context, String brand, String? url, String label) {
    final isConfigured = url != null && url.trim().isNotEmpty;

    return InkWell(
      onTap: () => _launchSocial(context, url, label),
      borderRadius: BorderRadius.circular(24),
      child: Tooltip(
        message: isConfigured ? label : '$label (Coming Soon)',
        child: Opacity(
          opacity: isConfigured ? 1.0 : 0.40,
          child: Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: Colors.black,
              border: Border.all(color: Colors.white, width: 2.0),
              boxShadow: const [
                BoxShadow(color: Colors.black45, blurRadius: 6, offset: Offset(0, 2)),
              ],
            ),
            child: Center(
              child: _brandGlyph(brand),
            ),
          ),
        ),
      ),
    );
  }

  Widget _brandGlyph(String brand) {
    switch (brand) {
      case 'facebook':
        return Text(
          'f',
          style: GoogleFonts.inter(
            fontSize: 22,
            fontWeight: FontWeight.bold,
            color: Colors.white,
            height: 1.1,
          ),
        );

      case 'twitter':
        // Drawn, because the '𝕏' character makes the browser download a 343 KB font.
        return const CustomPaint(size: Size(14, 14), painter: _XLogoPainter());

      case 'youtube':
        return Container(
          width: 18,
          height: 14,
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(3),
          ),
          child: const Center(
            child: Icon(Icons.play_arrow, color: Colors.black, size: 12),
          ),
        );

      case 'instagram':
        return const Icon(Icons.camera_alt_outlined, color: Colors.white, size: 20);

      case 'whatsapp':
        return const Icon(Icons.chat_outlined, color: Colors.white, size: 19);

      case 'maps':
        return const Icon(Icons.map_outlined, color: Colors.white, size: 19);

      default:
        return const Icon(Icons.link, color: Colors.white, size: 18);
    }
  }

  Widget _navColumn(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'QUICK LINKS',
          style: GoogleFonts.inter(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.5,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 16),
        _footerLink(context, 'Home Store', '/'),
        _footerLink(context, 'All Products', '/products'),
        _footerLink(context, 'Special Offers', '/products?offers=true'),
        _footerLink(context, 'About Us', '/about'),
        _footerLink(context, 'Contact Us', '/contact'),
        _footerLink(context, 'Help & FAQs', '/faq'),
      ],
    );
  }

  Widget _legalColumn(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'LEGAL & POLICIES',
          style: GoogleFonts.inter(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.5,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 16),
        _footerLink(context, 'Terms & Conditions', '/terms'),
        _footerLink(context, 'Privacy Policy', '/privacy'),
        _footerLink(context, 'Refund & Cancellation', '/refund-policy'),
        _footerLink(context, 'Shipping & Delivery', '/shipping-policy'),
        _footerLink(context, 'Grievance Redressal', '/grievance'),
      ],
    );
  }

  Widget _footerLink(BuildContext context, String text, String path) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: InkWell(
        onTap: () => context.go(path),
        child: Text(
          text,
          style: GoogleFonts.inter(
            fontSize: 13,
            color: const Color(0xFFCCCCCC),
          ),
        ),
      ),
    );
  }

  Widget _contactColumn(BuildContext context, BusinessProvider business) {
    final mapsUrl = business.settings.googleMapsUrl;
    final phone = business.settings.contactNumbers.isNotEmpty ? business.settings.contactNumbers.first : '';
    final waNum = business.settings.whatsAppNumber;
    final email = business.settings.email;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'CONTACT & INQUIRIES',
          style: GoogleFonts.inter(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.5,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 16),
        _contactRow(
          Icons.location_on_outlined,
          business.settings.storeAddress,
          onTap: mapsUrl.trim().isNotEmpty ? () => _launchSocial(context, mapsUrl, 'Google Maps') : null,
        ),
        const SizedBox(height: 10),
        _contactRow(
          Icons.phone_outlined,
          phone,
          onTap: phone.trim().isNotEmpty
              ? () async {
                  final cleanPhone = phone.replaceAll(RegExp(r'[^\d+]'), '');
                  final uri = Uri.parse('tel:$cleanPhone');
                  if (await canLaunchUrl(uri)) {
                    await launchUrl(uri);
                  }
                }
              : null,
        ),
        const SizedBox(height: 10),
        _contactRow(
          Icons.chat_outlined,
          'WhatsApp: $waNum',
          onTap: waNum.trim().isNotEmpty
              ? () {
                  final cleanWa = waNum.replaceAll(RegExp(r'[^\d+]'), '');
                  final waUrl = cleanWa.startsWith('+')
                      ? 'https://wa.me/${cleanWa.substring(1)}'
                      : 'https://wa.me/$cleanWa';
                  _launchSocial(context, waUrl, 'WhatsApp');
                }
              : null,
        ),
        const SizedBox(height: 10),
        _contactRow(
          Icons.email_outlined,
          email,
          onTap: email.trim().isNotEmpty
              ? () async {
                  final uri = Uri.parse('mailto:$email');
                  if (await canLaunchUrl(uri)) {
                    await launchUrl(uri);
                  }
                }
              : null,
        ),
      ],
    );
  }

  Widget _contactRow(IconData icon, String text, {VoidCallback? onTap}) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(4),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, size: 16, color: const Color(0xFFCCCCCC)),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                text,
                style: GoogleFonts.inter(
                  fontSize: 13,
                  color: const Color(0xFFCCCCCC),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _XLogoPainter extends CustomPainter {
  const _XLogoPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 24, size.height / 24);
    final path = Path()
      ..fillType = PathFillType.evenOdd
      ..addPolygon(const [
        Offset(18.24, 2.25), Offset(21.55, 2.25), Offset(14.33, 10.51),
        Offset(22.83, 21.75), Offset(16.17, 21.75), Offset(10.96, 14.93),
        Offset(4.99, 21.75), Offset(1.68, 21.75), Offset(9.41, 12.92),
        Offset(1.25, 2.25), Offset(8.08, 2.25), Offset(12.79, 8.48),
      ], true)
      ..addPolygon(const [
        Offset(17.08, 19.77), Offset(18.92, 19.77),
        Offset(7.08, 4.13), Offset(5.12, 4.13),
      ], true);
    canvas.drawPath(path, Paint()..color = Colors.white);
  }

  @override
  bool shouldRepaint(_XLogoPainter oldDelegate) => false;
}
