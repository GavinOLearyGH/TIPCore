# Product discovery

Import mountProductHeader from the locally vendored bundle. The generated registry module is built from registry/products.json; do not fetch it at runtime. Default environment is public. A developer may explicitly pass test, not infer it from hostname. Preview-only products retain their real preview URLs in both modes. The public TIPDaily route always targets /DailyChallenge/ on the live site. Each host provides a synchronous beforeNavigate callback if unsaved state requires protection; true permits navigation, false cancels. Do not mount during active gameplay or a session: hide the entire normal shell in the host; setDiscoveryEnabled(false) additionally closes and hides discovery. Use destroy() on unmount. Same-tab anchors, current marker, Escape and Close focus return. No storage, backend, analytics or network calls.

Treat this as a foundation candidate pending Phase 3 product integration, physical-device and assistive-technology review.
