#!/usr/bin/env python3
"""Static checks for NOVIQ's installable PWA shell."""
from pathlib import Path
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]
checks = {
    "manifest route exists": ROOT / "frontend/app/manifest.js",
    "service worker exists": ROOT / "frontend/public/sw.js",
    "offline route exists": ROOT / "frontend/app/offline/page.js",
    "service worker registration exists": ROOT / "frontend/components/ServiceWorkerRegister.jsx",
    "TWA release guide exists": ROOT / "android/twa/README.md",
    "release gate document exists": ROOT / "docs/RELEASE_READINESS.md",
}
failed = []
for label, path in checks.items():
    ok = path.is_file()
    print(f"[{'PASS' if ok else 'FAIL'}] {label}")
    if not ok:
        failed.append(label)

for name, expected in [("icon-192.png", 192), ("icon-512.png", 512), ("maskable-512.png", 512)]:
    path = ROOT / "frontend/public/icons" / name
    ok = False
    if path.is_file():
        with path.open("rb") as f:
            header = f.read(24)
        if len(header) == 24 and header[:8] == b"\x89PNG\r\n\x1a\n":
            width, height = struct.unpack(">II", header[16:24])
            ok = width == expected and height == expected
    print(f"[{'PASS' if ok else 'FAIL'}] {name} is a {expected}x{expected} PNG")
    if not ok:
        failed.append(name)

sw = (ROOT / "frontend/public/sw.js").read_text(encoding="utf-8")
for forbidden in ("/api/", "/documents"):
    if forbidden not in sw:
        failed.append(f"service worker excludes {forbidden}")
        print(f"[FAIL] service worker explicitly excludes {forbidden}")
    else:
        print(f"[PASS] service worker explicitly excludes {forbidden}")

print(f"PWA checks: {11-len(failed)}/11 passed" if not failed else f"PWA checks failed: {failed}")
sys.exit(1 if failed else 0)
