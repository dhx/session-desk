# Spec: post-quantum device auth and signed approvals

Status: **draft**. The design is proposed and the open points are listed. Feasibility checks come before a plan.

## Problem

The Web UI logs in with a password and keeps a session cookie (`webAuthRoutes.ts`, `webSessions`). Both are
bearer secrets: anyone who has them can open terminals. TLS key exchange is already hybrid post-quantum in
Chromium and Node, but nothing ties a login to a device, and nothing ties an approval of an agent action to a
person.

Two things should hold, including against an attacker who will later have a quantum computer:

1. **Login:** a terminal opens only for an enrolled device, with user presence (Touch ID), not for whoever holds
   a password or cookie.
2. **Approvals:** when a person approves a batch of agent actions in the sidecar (`docs/sidecar.md` in
   dhx/session-desk-image), the approval is a signature over exactly that batch. It must stay verifiable for
   years, since it lives in Git as an audit trail.

The second point matters most. A login only has to resist the attacker at the moment it is checked, but an
approval signature has to stay unforgeable for as long as anyone relies on the record.

## References

- **Composite signatures:** draft-ietf-lamps-pq-composite-sigs (ML-DSA + a traditional algorithm, both over
  one prefixed, labelled message; forging needs both). draft-ietf-sshm-composite-sigs maps the same
  construction to SSH (`ssh-mldsa44-ed25519`, `ssh-mldsa87-p384`); OpenSSH 10.6 ships the first.
- **Why hybrid:** the CIRG statement of 2026-11-30 on a quantum quasi-polynomial attack on some module-lattice
  problems (no practical effect on ML-DSA, but it advises the highest security level and hybrids). The NSA now
  accepts hybrid ML-KEM key exchange (CSA "Immediate Actions Push Toward PQC", 2026-12-01).
- **Hardware:** CryptoKit on macOS/iOS 26 has `SecureEnclave.MLDSA65`, `SecureEnclave.MLDSA87` and
  `SecureEnclave.P256`. The Secure Enclave has no Ed25519 and no P-384.
- **Ceremonies:** WebAuthn (challenge, origin binding, user presence), Teleport device trust (enrolment and
  device registry). Neither offers post-quantum device keys today.
- **TLS:** Chromium 150 (Electron 43) supports ML-DSA trust anchors for private PKIs. This repo is on Electron 41.

## Proposal

### Two signature profiles

| Profile | Composite | Where the keys live | Used for |
| --- | --- | --- | --- |
| `login` | ML-DSA-65 + ECDSA P-256 | both in the Secure Enclave | login challenges, terminal tickets |
| `approval` | ML-DSA-87 + ECDSA P-384 | ML-DSA-87 in the Secure Enclave, P-384 in the Keychain (not exportable, access control on) | sidecar approvals, device enrolment and revocation |

- Both follow the LAMPS composite construction: `M' = Prefix || Label || len(ctx) || ctx || SHA-512(M)`.
  ML-DSA signs `M'` with `ctx = Label`, the traditional algorithm signs `M'`. The signature is the
  concatenation, the public key is the concatenation of the component public keys.
- `approval` matches the CNSA-leaning `ssh-mldsa87-p384`. Its P-384 half is in software, so a stolen device
  image yields at most the P-384 key. A forgery still needs the ML-DSA-87 key, which never leaves the enclave.
- `login` keeps both halves in hardware and stays fast enough to sign on every terminal connection.
- A device has one key pair per profile. A signature made with one profile never verifies under the other
  (different labels and keys).

### Signed objects

All signed objects are deterministic CBOR (RFC 8949, section 4.2) maps with a `purpose` string first, so every
signature input is domain separated beyond the composite label.

- **Login challenge** (`session-desk/login/v1`): server nonce (32 bytes), worker origin, SHA-256 of the pinned
  CA's SubjectPublicKeyInfo, device id, issued-at, expires-at (at most 60 s later).
- **Terminal ticket request** (`session-desk/terminal/v1`): login session id, terminal session id, nonce,
  expires-at. The worker answers with a single-use ticket for exactly one WebSocket upgrade.
- **Approval** (`session-desk/approval/v1`): batch id, SHA-512 of the canonical action list, SHA-512 of each
  plan artefact (for example `terraform show -json`), requesting agent and workspace, approver device id,
  issued-at, expires-at.
- **Enrolment and revocation** (`session-desk/device/v1`): the new device's public keys for both profiles,
  its name, and the approving device id. Signed with an existing device's `approval` key.

### Server authentication

- A private CA issues the worker's TLS certificate. The client pins the CA's key in
  `session.setCertificateVerifyProc` and rejects every other chain, so no public CA can impersonate the worker.
- Target: ML-DSA CA and ML-DSA leaf, once the client's Chromium completes such a handshake. Until then: ML-DSA
  CA where the client accepts it, otherwise a classical chain under the same pin. Key exchange is hybrid
  ML-KEM either way.

### Client

A desktop client (the Electron shell this repo already builds, or a thin one) loads only the worker's Web UI,
with no remote code, `contextIsolation` on and a strict CSP. A small native module does the CryptoKit calls.
Touch ID gates each `approval` signature and each login. Within one login, the `login` key may be reused
without a new prompt for a short window.

Browsers without the desktop client (phones, voice control) keep the password path as a lower trust tier.
That tier can open the canvas and terminals only if the worker allows it, and it can never approve.

### Device registry

The worker keeps enrolled devices (id, name, both public keys, enrolled-at, revoked-at, the signed enrolment
and revocation records) in a Git repository, so the history is readable and survives the worker. The first
device enrols with a one-time setup token and a fingerprint confirmed out of band, as Session Board does today.

## State owners and invariants

| State | Owner | Lifetime |
| --- | --- | --- |
| Private keys | the client device (Secure Enclave, Keychain) | until revoked |
| Device registry | worker, persisted in Git | durable |
| Challenges, terminal tickets | worker, in memory | seconds, single-use |
| Login session | worker (`webSessions`) | hours, cookie-bound |
| Approval records | sidecar, persisted in Git | durable (audit trail) |

1. Terminal bytes flow only on a WebSocket opened with an unused, unexpired ticket. That ticket was minted from
   a `login` signature by a device that was not revoked at that moment.
2. The sidecar executes a batch only if a valid `approval` signature covers exactly that batch's digest. The
   signing device must have been enrolled before, and not revoked at, the signature's issued-at.
3. No signature verifies outside its profile and purpose: a login signature is never an approval, and the
   reverse.

## Top risks

- **Secure Enclave ML-DSA context string.** The LAMPS construction passes `ctx = Label` to ML-DSA. If CryptoKit's
  enclave API takes no context, the fallback is an empty context over `M'` (which already carries the label).
  That is a documented deviation from LAMPS, so interop test vectors would not apply.
- **Chromium and ML-DSA chains.** Whether Electron 43 completes a TLS handshake with an ML-DSA chain whose root
  is only pinned in the verify callback, not in the OS trust store.
- **Platform reach.** Hardware keys need macOS/iOS 26. Windows and Linux need TPM 2.0 v1.85 (ML-DSA), which
  is not shipping widely. Until then those platforms have no hardware-backed tier.
- **Lost devices.** Recovery should not depend on the password tier. Proposed: an offline SLH-DSA recovery key
  (hash-based, so a lattice break cannot reach it) that may only enrol or revoke devices.
- **Clock skew** on short expiries. Allow a small tolerance and log rejections.

## To decide

1. **Where verification runs:** a new auth method in `webAuthRoutes.ts` (reuses `webSessions` tickets, adds
   no service) or a separate gateway in front of the worker (smaller exposed surface, but one more service).
2. **Client shell:** the existing Electron build pointed at a remote worker, or a separate minimal shell.
   Either way, it needs Electron 43 or later for ML-DSA chains.
3. **Envelope:** our own CBOR objects now, or COSE_Sign1 once composite algorithm ids exist for COSE.
4. **Recovery key:** SLH-DSA-SHA2-256s offline key, yes or no.
5. **Where approvals are stored:** next to the sidecar's call log, or in Session Board's Git history.
6. **Password tier:** keep for the canvas only, or remove once every platform has a hardware tier.

## Feasibility checks (before a plan)

1. A Swift spike: `SecureEnclave.MLDSA65` and `MLDSA87` sign `M'` (with a context, if the API has one) and
   OpenSSL 3.5 or Go verifies the result.
2. An Electron 43 spike: a TLS handshake with an ML-DSA chain from a private CA, accepted only through
   `setCertificateVerifyProc`.
3. Node on the worker verifies both composites (OpenSSL 3.5 ML-DSA), including the LAMPS test vectors.

## Acceptance

- A terminal cannot be opened with a password session or a stolen cookie alone when the worker requires
  device auth. Tickets are single-use and expire.
- The sidecar refuses a batch that is unsigned, signed under the wrong profile, signed by a revoked device, or
  whose plan artefact changed after signing.
- Composite verification rejects a signature with one component stripped, swapped, or reused from the other
  profile.

## Verification

- **Unit:** composite encode, sign and verify against the LAMPS known-answer vectors. Negative cases: stripped
  component, wrong label, cross-profile, expired, wrong nonce.
- **Integration:** worker auth routes. Ticket single use, expiry, revoked device, replayed challenge.
- **Sidecar:** a batch with a changed plan hash is refused.
- **E2E (web target):** the existing `/auth/claim` harness keeps working with device auth off. One new spec
  covers device auth on, using a software test key in place of the enclave.
