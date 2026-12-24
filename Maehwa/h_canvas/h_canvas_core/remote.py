"""Remote devices (phones) — docs/MOBILE-REMOTE-CANVAS.md steps 1 and 2.

A second listener, off by default, for paired devices only:
  - HTTPS with a self-signed certificate H-Canvas makes once (<data>/.state/remote/). The QR carries its SHA-256 fingerprint; the app pins it.
  - Every request needs `Authorization: Bearer <device token>` — except POST /pair and CORS preflights.
  - Only the endpoints in ALLOWED are served. Admin endpoints (/shutdown, /nai/*, /loras/*, /models/*, /nodes/*, /pack/*, /remote/* …) are never remote.
  - A device may have at most QUEUE_CAP pictures waiting, may cancel only its own, and cannot choose the ComfyUI address (the PC's is used).

Pairing: the PC asks for a code (local POST /remote/pairing). It shows a 6-digit code and a QR payload with the addresses, port,
certificate fingerprint and a one-time secret, valid for PAIR_SECONDS. The phone calls POST /pair { code | secret, name } and gets a long random
token. The PC keeps only the token's SHA-256 and the device name (<data>/.state/remote.json), lists devices and can revoke them.
The code and QR are returned only by POST /remote/pairing, never by GET /remote/status.
Wrong codes slow pairing down per client address (FAIL_FREE free tries, then a lock that doubles up to LOCK_MAX), so one machine on the
network cannot lock out the real phone. After CODE_TRIES wrong codes in total the code itself is burned (the PC makes a new one) — that
bounds guessing even from many addresses. The QR secret (18 random bytes) cannot be guessed: it is never locked.
Code pairing is bound to the certificate by a check number: check = 6 digits of HMAC-SHA256(key=code, msg=fingerprint "AB:CD:…").
The PC shows it next to the code; the app computes it from the certificate it actually sees and asks the player to compare before it
sends the code. A man in the middle shows its own certificate before it can know the code, so its number differs (1 in a million).

The certificate is made in pure Python (RSA 2048, SHA-256), because the bundled Python has ssl (OpenSSL) but no package that writes certificates.
"""

from __future__ import annotations

import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import shutil
import socket
import ssl
import subprocess
import threading
import time
from typing import Any

PORT = 8290
# Tailscale (step 5 — outside the home): off for now (user decision 2026-11-29: the phone uses the home Wi-Fi (LAN) only).
#   Off: addresses, the QR and /pair list LAN addresses only, the `tailscale` command is never run, /remote/status has no `tailscale`,
#   and the remote listener accepts connections from private LAN ranges and loopback only (not 100.64.0.0/10, public IPs or port forwards).
#   The code stays: set True to bring it back.
USE_TAILSCALE = False
_LAN_NETS = ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")
_TS_NET = "100.64.0.0/10"


def client_ok(ip: str) -> bool:
    """May this address use the remote listener? Private LAN ranges and loopback (and the Tailscale range when USE_TAILSCALE)"""
    try:
        a = ipaddress.ip_address(str(ip).split("%")[0])
    except ValueError:
        return False
    if getattr(a, "ipv4_mapped", None):
        a = a.ipv4_mapped
    if a.is_loopback:
        return True
    if a.version != 4:
        return False
    nets = _LAN_NETS + ((_TS_NET,) if USE_TAILSCALE else ())
    return any(a in ipaddress.ip_network(n) for n in nets)
PAIR_SECONDS = 300
QUEUE_CAP = 8
FAIL_FREE = 5
LOCK_FIRST = 30.0
LOCK_MAX = 600.0
CODE_TRIES = 20  # wrong codes in total before the code is burned
FAIL_KEEP = 1000  # client addresses remembered for the per-address lock
SEEN_EVERY = 60.0
MAX_CONNECTIONS = 32  # remote listener: connections at once
MAX_PER_CLIENT = 8  # remote listener: connections at once from one address
REQUEST_DEADLINE = 120.0  # remote listener: seconds one connection may take (HTTP/1.0 — one request each)


def check_number(code: str, fp: str) -> str:
    """The check number for code pairing: 6 digits of HMAC-SHA256(key=code, msg=fingerprint as AB:CD:… upper case). The app computes the same"""
    d = hmac.new(str(code).encode(), str(fp).upper().encode(), hashlib.sha256).digest()
    return f"{int.from_bytes(d[:4], 'big') % 1_000_000:06d}"

# (method, path) a paired device may call. Paths ending in '/' are prefixes.
ALLOWED: tuple[tuple[str, str], ...] = (
    ("GET", "/ping"), ("GET", "/status"), ("GET", "/wait"), ("GET", "/prompt"), ("GET", "/images/"),
    ("GET", "/packs/index"), ("GET", "/packs/file/"),  # PC의 팩·사전 생성 그림 (2단계 — 읽기만)
    ("GET", "/gen"),  # PC 게임의 그림 설정 (읽기만 — 휴대폰은 PC 설정을 그대로 쓴다, 2026-11-29)
    ("GET", "/game/manifest"), ("GET", "/game/file/"),  # 휴대폰 앱이 PC에서 게임을 받는다 (2026-11-29 — 읽기만)
    ("POST", "/generate"), ("POST", "/cancel"),
    ("GET", "/llm/config"), ("GET", "/llm/models"), ("POST", "/llm/chat"), ("POST", "/llm/abort"),  # LLM 중계 (2026-12-01 — 설정·시험·키는 PC에서만)
)


def allowed(method: str, path: str) -> bool:
    return any(method == m and (path == p or (p.endswith("/") and path.startswith(p))) for m, p in ALLOWED)


# ── DER / X.509 (just what a self-signed RSA certificate needs) ──

def _len(n: int) -> bytes:
    if n < 0x80:
        return bytes([n])
    b = n.to_bytes((n.bit_length() + 7) // 8, "big")
    return bytes([0x80 | len(b)]) + b


def _tlv(tag: int, body: bytes) -> bytes:
    return bytes([tag]) + _len(len(body)) + body


def _int(v: int) -> bytes:
    b = v.to_bytes(max(1, (v.bit_length() + 8) // 8), "big")  # one more bit: a leading 0 keeps it positive
    while len(b) > 1 and b[0] == 0 and b[1] < 0x80:
        b = b[1:]
    return _tlv(0x02, b)


def _oid(s: str) -> bytes:
    p = [int(x) for x in s.split(".")]
    out = bytes([40 * p[0] + p[1]])
    for v in p[2:]:
        enc = [v & 0x7F]
        v >>= 7
        while v:
            enc.insert(0, 0x80 | (v & 0x7F))
            v >>= 7
        out += bytes(enc)
    return _tlv(0x06, out)


def _seq(*parts: bytes) -> bytes:
    return _tlv(0x30, b"".join(parts))


def _time(t: float) -> bytes:
    return _tlv(0x17, time.strftime("%y%m%d%H%M%SZ", time.gmtime(t)).encode())  # UTCTime (before 2050)


_SMALL = [p for p in range(3, 2000, 2) if all(p % q for q in range(3, int(p ** 0.5) + 1, 2))]


def _probable_prime(n: int, rounds: int = 40) -> bool:
    if n < 2:
        return False
    for p in _SMALL:
        if n % p == 0:
            return n == p
    d, r = n - 1, 0
    while d % 2 == 0:
        d //= 2
        r += 1
    for _ in range(rounds):
        a = secrets.randbelow(n - 3) + 2
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(r - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def _prime(bits: int, e: int) -> int:
    while True:
        c = secrets.randbits(bits) | (1 << (bits - 1)) | (1 << (bits - 2)) | 1  # top two bits: the product has the full size
        if (c - 1) % e and _probable_prime(c):
            return c


def _rsa(bits: int = 2048, e: int = 65537) -> tuple[int, int, int, int, int]:
    while True:
        p, q = _prime(bits // 2, e), _prime(bits // 2, e)
        if p != q and (p * q).bit_length() == bits:
            d = pow(e, -1, (p - 1) * (q - 1))
            return p * q, e, d, p, q


def _pem(kind: str, der: bytes) -> str:
    import base64
    b = base64.b64encode(der).decode()
    return f"-----BEGIN {kind}-----\n" + "\n".join(b[i:i + 64] for i in range(0, len(b), 64)) + f"\n-----END {kind}-----\n"


def make_cert(cert_path: str, key_path: str, name: str = "H-Canvas", years: int = 20) -> None:
    """A self-signed RSA 2048 / SHA-256 certificate (PEM files). The app trusts it by fingerprint, not by name."""
    n, e, d, p, q = _rsa()
    sha256_rsa = _seq(_oid("1.2.840.113549.1.1.11"), b"\x05\x00")
    subject = _seq(_tlv(0x31, _seq(_oid("2.5.4.3"), _tlv(0x0C, name.encode()))))
    spki = _seq(_seq(_oid("1.2.840.113549.1.1.1"), b"\x05\x00"), _tlv(0x03, b"\x00" + _seq(_int(n), _int(e))))
    now = time.time()
    tbs = _seq(_tlv(0xA0, _int(2)), _int(secrets.randbits(63) | 1), sha256_rsa, subject, _seq(_time(now - 86400), _time(now + years * 365 * 86400)), subject, spki)
    k = (n.bit_length() + 7) // 8
    info = bytes.fromhex("3031300d060960864801650304020105000420") + hashlib.sha256(tbs).digest()  # DigestInfo (SHA-256)
    em = b"\x00\x01" + b"\xff" * (k - len(info) - 3) + b"\x00" + info  # PKCS #1 v1.5
    sig = pow(int.from_bytes(em, "big"), d, n).to_bytes(k, "big")
    cert = _seq(tbs, sha256_rsa, _tlv(0x03, b"\x00" + sig))
    key = _seq(_int(0), _int(n), _int(e), _int(d), _int(p), _int(q), _int(d % (p - 1)), _int(d % (q - 1)), _int(pow(q, -1, p)))
    os.makedirs(os.path.dirname(cert_path), exist_ok=True)
    with open(key_path, "w", encoding="ascii") as fh:
        fh.write(_pem("RSA PRIVATE KEY", key))
    with open(cert_path, "w", encoding="ascii") as fh:
        fh.write(_pem("CERTIFICATE", cert))


def fingerprint(cert_path: str) -> str:
    """SHA-256 of the certificate (DER), as AB:CD:… — what the QR carries and the app pins"""
    with open(cert_path, encoding="ascii") as fh:
        der = ssl.PEM_cert_to_DER_cert(fh.read())
    return ":".join(f"{b:02X}" for b in hashlib.sha256(der).digest())


# ── addresses the phone can try ──

def addresses() -> list[dict]:
    """This PC's IPv4 addresses a phone could reach: home network (LAN) and Tailscale (100.64.0.0/10). The primary LAN address first."""
    found: list[str] = []
    try:  # the address used for the default route (no packet is sent)
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(("10.255.255.255", 1))
            found.append(s.getsockname()[0])
        finally:
            s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            found.append(str(info[4][0]))
    except OSError:
        pass
    out: list[dict] = []
    ts = ipaddress.ip_network("100.64.0.0/10")
    for a in dict.fromkeys(found):
        try:
            ip = ipaddress.ip_address(a)
        except ValueError:
            continue
        if ip.is_loopback or ip.is_link_local or ip.is_unspecified:
            continue
        if ip in ts:
            out.append({"address": a, "kind": "tailscale"})
        elif ip.is_private:
            out.append({"address": a, "kind": "lan"})
    return out


# ── Tailscale (step 5 — outside the home without a relay) ──
_TS_CACHE: dict = {"at": 0.0, "v": None}


def tailscale_cli() -> str | None:
    """The Tailscale command line (HCANVAS_TAILSCALE for tests), if it is installed"""
    p = os.environ.get("HCANVAS_TAILSCALE")
    if p:
        return p
    w = shutil.which("tailscale")
    if w:
        return w
    for c in (r"C:\Program Files\Tailscale\tailscale.exe", "/Applications/Tailscale.app/Contents/MacOS/Tailscale", "/usr/bin/tailscale", "/usr/local/bin/tailscale"):
        if os.path.isfile(c):
            return c
    return None


def tailscale(found: list[dict] | None = None, max_age: float = 30.0) -> dict:
    """{ installed, running, state?, ip?, name? } — from `tailscale status --json` when the CLI is there, else from a 100.64.0.0/10 address (cached max_age s)"""
    now = time.time()
    if _TS_CACHE["v"] is not None and now - _TS_CACHE["at"] < max_age:
        return dict(_TS_CACHE["v"])
    ips = [a["address"] for a in (found if found is not None else addresses()) if a.get("kind") == "tailscale"]
    cli = tailscale_cli()
    out: dict = {"installed": bool(cli or ips), "running": bool(ips)}
    if cli:
        try:
            r = subprocess.run([cli, "status", "--json"], capture_output=True, text=True, timeout=4, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            j = json.loads(r.stdout or "{}")
            state = str(j.get("BackendState") or "")
            me = j.get("Self") or {}
            out["state"] = state
            out["running"] = state == "Running"
            name = str(me.get("DNSName") or "").rstrip(".")
            if name and out["running"]:
                out["name"] = name
            v4 = [str(x) for x in (me.get("TailscaleIPs") or []) if ":" not in str(x)]
            if v4 and out["running"]:
                out["ip"] = v4[0]
        except (OSError, ValueError, subprocess.SubprocessError):
            pass
    if ips and "ip" not in out:
        out["ip"] = ips[0]
    _TS_CACHE.update(at=now, v=out)
    return dict(out)


def all_addresses() -> list[dict]:
    """LAN addresses first, then Tailscale (its IP and MagicDNS name) — the order the phone tries them. USE_TAILSCALE off: LAN only, no command run"""
    base = addresses()
    if not USE_TAILSCALE:
        return [a for a in base if a["kind"] == "lan"]
    ts = tailscale(base)
    have = {a["address"] for a in base}
    extra = [{"address": x, "kind": "tailscale"} for x in (ts.get("ip"), ts.get("name")) if ts.get("running") and x and x not in have]
    lan = [a for a in base if a["kind"] == "lan"]
    tsa = [a for a in base if a["kind"] == "tailscale"]
    return lan + tsa + extra


# ── devices, pairing, the listener ──

def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


class Remote:
    def __init__(self, app: Any, state_dir: str):
        self.app = app
        self.state_dir = state_dir
        self.file = os.path.join(state_dir, "remote.json")
        self.cert = os.path.join(state_dir, "remote", "cert.pem")
        self.key = os.path.join(state_dir, "remote", "key.pem")
        self.lock = threading.Lock()
        self.data: dict = self._load()
        self.server: Any = None
        self.pairing: dict | None = None
        self.fails: dict[str, list[float]] = {}  # client address → [wrong codes, locked until]
        self.owned: dict[str, set[str]] = {}  # device id → pictures it asked for (cap and cancel)
        self.qlock = threading.Lock()  # per-device queue: check and submit together
        self._seen_saved = 0.0

    def _load(self) -> dict:
        try:
            with open(self.file, encoding="utf-8") as fh:
                d = json.load(fh)
            if isinstance(d, dict):
                d.setdefault("devices", [])
                return d
        except (OSError, ValueError):
            pass
        return {"on": False, "port": PORT, "devices": []}

    def _save(self) -> None:
        os.makedirs(self.state_dir, exist_ok=True)
        tmp = self.file + ".part"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(self.data, fh, ensure_ascii=False, indent=1)
        os.replace(tmp, self.file)

    # certificate
    def ensure_cert(self) -> str:
        if not (os.path.isfile(self.cert) and os.path.isfile(self.key)):
            make_cert(self.cert, self.key)
        return fingerprint(self.cert)

    # listener
    def start(self, port: int | None = None, host: str = "0.0.0.0") -> dict:
        with self.lock:
            if self.server:
                return self.status()
        fp = self.ensure_cert()
        from .server import make_remote_server  # here: server.py imports this module
        srv = make_remote_server(self.app, host, int(port if port is not None else self.data.get("port") or PORT), self.cert, self.key)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        with self.lock:
            self.server = srv
            self.data["on"] = True
            self.data["port"] = srv.server_address[1]
            self._save()
        print(f"H-Canvas 휴대폰 연결: https://<이 PC>:{srv.server_address[1]} (인증서 {fp[:23]}…)", flush=True)
        return self.status()

    def stop(self, remember: bool = True) -> dict:
        with self.lock:
            srv, self.server = self.server, None
            self.pairing = None
            if remember:
                self.data["on"] = False
                self._save()
        if srv:
            srv.shutdown()
            srv.server_close()
        return self.status()

    def status(self, secrets_too: bool = False) -> dict:
        """secrets_too: the code, QR and check number (only the answer of POST /remote/pairing — never GET /remote/status)"""
        p = self.pairing if self.pairing and self.pairing["expires"] > time.time() else None
        fp = fingerprint(self.cert) if os.path.isfile(self.cert) else None
        pairing = None
        if p:
            pairing = {"expires": p["expires"], **({"burned": True} if not p.get("code") else {})}
            if secrets_too:
                pairing.update({"code": p.get("code"), "qr": self._qr(p), **({"check": check_number(p["code"], fp)} if p.get("code") and fp else {})})
        return {
            "on": self.server is not None, "port": self.server.server_address[1] if self.server else int(self.data.get("port") or PORT), "fingerprint": fp,
            "addresses": all_addresses(), **({"tailscale": tailscale()} if USE_TAILSCALE else {}), "devices": [{k: d[k] for k in ("id", "name", "created", "seen") if k in d} for d in self.data["devices"]],
            **({"pairing": pairing} if pairing else {}),
        }

    def _qr(self, p: dict) -> str:
        """What the QR holds: hcanvas://pair?v=1&a=<addresses>&p=<port>&f=<fingerprint hex>&s=<one-time secret>"""
        import urllib.parse
        fp = (fingerprint(self.cert) if os.path.isfile(self.cert) else "").replace(":", "").lower()
        port = self.server.server_address[1] if self.server else int(self.data.get("port") or PORT)
        q = urllib.parse.urlencode({"v": 1, "a": ",".join(a["address"] for a in all_addresses()), "p": port, "f": fp, "s": p["secret"]})
        return "hcanvas://pair?" + q

    # pairing
    def new_pairing(self) -> dict:
        if not self.server:
            raise ValueError("휴대폰 연결이 꺼져 있다 — 먼저 켠다")
        with self.lock:
            self.pairing = {"code": f"{secrets.randbelow(1_000_000):06d}", "secret": secrets.token_urlsafe(18), "expires": time.time() + PAIR_SECONDS, "tries": 0}
            self.fails = {}
        return self.status(secrets_too=True)

    def pair(self, code: str | None, secret: str | None, name: str, client: str = "") -> tuple[int, dict]:
        """(HTTP status, body). 200 → { token, id }. client: the caller's address (the lock for wrong codes is per address)"""
        now = time.time()
        with self.lock:
            p = self.pairing
            live = bool(p) and p["expires"] > now
            if secret:  # the QR secret: too long to guess — no lock, no count
                ok = live and hmac.compare_digest(str(secret).encode("utf-8", "replace"), p["secret"].encode())
                if not ok:
                    return 403, {"error": "연결 QR이 맞지 않거나 시간이 지났다"}
            else:
                f = self.fails.get(client)
                if f and now < f[1]:
                    return 429, {"error": "잠시 뒤에 다시 시도한다", "retryAfter": round(f[1] - now)}
                if live and not p.get("code"):
                    return 403, {"error": "연결 코드가 여러 번 틀려 막혔다 — PC에서 새 코드를 만든다"}
                ok = live and bool(code) and hmac.compare_digest(str(code).encode("utf-8", "replace"), p["code"].encode())
                if not ok:
                    if len(self.fails) >= FAIL_KEEP and client not in self.fails:
                        self.fails.pop(next(iter(self.fails)))
                    f = self.fails.setdefault(client, [0, 0.0])
                    f[0] += 1
                    if f[0] >= FAIL_FREE:
                        f[1] = now + min(LOCK_MAX, LOCK_FIRST * 2 ** (f[0] - FAIL_FREE))
                    if live:
                        p["tries"] = p.get("tries", 0) + 1
                        if p["tries"] >= CODE_TRIES:
                            p["code"] = None  # burned: the QR still works until it expires
                    return 403, {"error": "연결 코드가 맞지 않거나 시간이 지났다"}
            self.pairing = None  # one time
            self.fails = {}
            token = secrets.token_urlsafe(32)
            dev = {"id": secrets.token_hex(4), "name": (str(name or "").strip() or "휴대폰")[:40], "hash": _hash(token), "created": int(now), "seen": int(now)}
            self.data["devices"].append(dev)
            self._save()
        print(f"H-Canvas 휴대폰 연결: '{dev['name']}' 짝지음", flush=True)
        port = self.server.server_address[1] if self.server else int(self.data.get("port") or PORT)
        return 200, {"token": token, "id": dev["id"], "name": dev["name"], "addresses": [a["address"] for a in all_addresses()], "port": port}  # every address of this PC — the phone tries them in turn (home, then Tailscale outside)

    def revoke(self, dev_id: str) -> dict:
        with self.lock:
            self.data["devices"] = [d for d in self.data["devices"] if d.get("id") != dev_id]
            self.owned.pop(dev_id, None)
            self._save()
        llm = getattr(self.app, "llm", None)
        if llm is not None:
            llm.abort_device(dev_id)  # 끊은 기기의 LLM 요청도 멈춘다
        return self.status()

    def verify(self, auth: str | None) -> dict | None:
        """The device of an `Authorization: Bearer <token>` header, or None"""
        if not auth or not auth.startswith("Bearer "):
            return None
        h = _hash(auth[len("Bearer "):].strip())
        with self.lock:
            dev = next((d for d in self.data["devices"] if hmac.compare_digest(d.get("hash", ""), h)), None)
            if dev:
                now = time.time()
                dev["seen"] = int(now)
                if now - self._seen_saved > SEEN_EVERY:
                    self._seen_saved = now
                    self._save()
        return dev

    # per-device queue
    def waiting(self, dev_id: str) -> int:
        jobs = self.app.jobs
        with jobs.lock:
            mine = self.owned.get(dev_id, set())
            live = {r for r in mine if jobs.state.get(r, {}).get("status") in ("queued", "running")}
            self.owned[dev_id] = live
            return len(live)

    def submit(self, dev_id: str, rel: str, run: Any) -> dict | None:
        """Check the device's cap and submit as one step (two requests at once cannot both pass the check). None: over the cap"""
        with self.qlock:
            n = self.waiting(dev_id)  # only pictures still waiting count (and stay 'mine')
            if rel not in self.owned.get(dev_id, set()) and n >= QUEUE_CAP:  # the same waiting picture again is no new one
                return None
            out = run()
            if out.get("status") in ("queued", "running"):
                self.owned.setdefault(dev_id, set()).add(rel)
            return out

    def own(self, dev_id: str, rel: str) -> None:
        with self.qlock:
            self.owned.setdefault(dev_id, set()).add(rel)

    def mine(self, dev_id: str, rels: list[str]) -> list[str]:
        with self.qlock:
            have = set(self.owned.get(dev_id, set()))
        return [r for r in rels if r in have]
