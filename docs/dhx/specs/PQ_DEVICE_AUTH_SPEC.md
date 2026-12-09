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

- **Composite signatures:** RFC 10073 (November 2026, formerly draft-ietf-lamps-pq-composite-sigs): ML-DSA
  plus a traditional algorithm, both over one prefixed, labelled message, so forging needs both. It defines
  both combinations used here, with test vectors. draft-ietf-sshm-composite-sigs maps the same construction
  to SSH (`ssh-mldsa44-ed25519`, `ssh-mldsa87-p384`); OpenSSH 10.6 ships the first.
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
| `login` | `COMPSIG-MLDSA65-ECDSA-P256-SHA512` | both in the Secure Enclave | login challenges, terminal tickets |
| `approval` | `COMPSIG-MLDSA87-ECDSA-P384-SHA512` | ML-DSA-87 in the Secure Enclave, P-384 in the Keychain (not exportable, access control on) | sidecar approvals, device enrolment and revocation |

- Both are exactly RFC 10073: `M' = Prefix || Label || len(ctx) || ctx || SHA-512(M)`. ML-DSA signs `M'`
  with its context set to the label, the traditional algorithm signs `M'`. The signature is the
  concatenation, the public key is the concatenation of the component public keys. There is no fallback
  to another construction: an empty ML-DSA context would be a different scheme, not RFC 10073.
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
- **Approval** (`session-desk/approval/v1`): batch id, SHA-512 of the canonical batch record (see *What you
  see is what you sign*), SHA-512 of each plan artefact (for example `terraform show -json`), requesting agent
  and workspace, approver device id, issued-at, expires-at.
- **Enrolment** (`session-desk/device-enrol/v1`): the new device id, its public keys for both profiles, its
  name, a fresh nonce, and the approving device id. Signed with an existing device's `approval` key.
- **Revocation** (`session-desk/device-revoke/v1`): the revoked device id, the SHA-256 of its public keys, a
  reason, and the revoking device id. Signed with an existing device's `approval` key.

Enrolment and revocation have different purposes, so the signed bytes alone say which operation was
authorised. Revocation is final: the registry rejects an enrolment whose device id or public key appears in
any revocation, also when that enrolment record was signed before the revocation. A device that should come
back enrols again with new keys and a new id. The registry processes each enrolment record once (by its
nonce).

### Terminal access after the upgrade

The ticket authorises one terminal session, not the socket in general. The worker stores the authorised
terminal session id in the socket's `PtyStreamClientState` (through the existing `SessionGrantRegistry`) and
checks it on every session-scoped message: attach, output, input, resize and close. A socket that holds a
ticket for terminal A gets nothing for terminal B, and messages about B on that socket are refused.

### What you see is what you sign

The Web UI can ask for an approval, but it never supplies the text the person sees at that moment. The worker
hands the native client one canonical batch record (deterministic CBOR: workspace, requesting agent, the
action list, a plan summary with the hashes of the full plan artefacts). The client renders the confirmation
from those bytes in its own native window, not in web content, shows the plan changes that matter (resources
created, changed, destroyed), and offers the full plan on request. After Touch ID it signs the digest of
exactly those bytes. Display and signature have one source, so a person cannot confirm one batch while
signing another.

### Executing an approved batch

1. The sidecar verifies the signature, then checks the signing device's **current** registry status. A
   revoked device's approval is refused even if its signed `issued-at` is earlier than the revocation, because
   the signer chooses `issued-at`.
2. Before the first side effect, the sidecar moves the batch from `pending` to `claimed` in one atomic,
   durable write (compare and set). Only one claim can succeed, also with parallel deliveries or after a
   restart. The approval is consumed by that claim and cannot authorise the batch again.
3. With the claim the sidecar records its own acceptance time and the registry state it trusted (the Git
   commit of the device registry), so an audit can check the decision later without relying on `issued-at`.
4. After the run it records `done` or `failed` with the result. A batch found `claimed` without a result
   after a crash becomes `uncertain`: it is never rerun automatically. A person reconciles it (for example
   with a new `terraform plan`) and approves a new batch if anything is left to do.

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
| Batch state (`pending`, `claimed`, `done`, `failed`, `uncertain`) | sidecar, durable, atomic transitions | until archived |
| Approval records, with acceptance time and trusted registry commit | sidecar, persisted in Git | durable (audit trail) |
| Authorised terminal session per socket | worker, `PtyStreamClientState` | the socket's lifetime |

1. Terminal bytes for a session flow only on a WebSocket opened with an unused, unexpired ticket for exactly
   that session. The ticket was minted from a `login` signature by a device that was not revoked at that
   moment.
2. The sidecar executes a batch at most once, and only if a valid `approval` signature covers exactly that
   batch's digest and the signing device is enrolled and not revoked when the sidecar claims the batch.
3. No signature verifies outside its profile and purpose: a login signature is never an approval, an
   enrolment is never a revocation, and the reverse.

## Top risks

- **Secure Enclave ML-DSA context string.** RFC 10073 requires the label as ML-DSA's context. If CryptoKit's
  enclave API cannot set it, the enclave cannot produce RFC 10073 signatures, and this design stops for a new
  decision. Signing with an empty context is not an option: it would be a different scheme without
  interoperable verifiers or test vectors.
- **Large plans.** A confirmation window that shows everything gets skimmed. The summary must surface
  destroys and replacements first.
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

1. A Swift spike: `SecureEnclave.MLDSA65` and `MLDSA87` produce both composites exactly as RFC 10073, with the
   label as ML-DSA context, and an independent RFC 10073 verifier (OpenSSL 3.5 or Go, checked first against
   the RFC's test vectors) accepts them. This is the gate for the wire format: it is fixed only after the
   spike passes.
2. An Electron 43 spike: a TLS handshake with an ML-DSA chain from a private CA, accepted only through
   `setCertificateVerifyProc`.
3. Node on the worker verifies both composites (OpenSSL 3.5 ML-DSA), including the RFC 10073 test vectors.

## Acceptance

- A terminal cannot be opened with a password session or a stolen cookie alone when the worker requires
  device auth. Tickets are single-use and expire.
- A ticket for terminal A does not give output, input, resize or close for terminal B on the same socket.
- The sidecar refuses a batch that is unsigned, signed under the wrong profile, or whose plan artefact changed
  after signing.
- The sidecar refuses an approval from a device revoked before the claim, also when its signed `issued-at` is
  earlier than the revocation.
- One approval runs its batch once: parallel deliveries and a restart after the claim do not run it again. A
  crash between claim and result leaves the batch `uncertain`, not rerun.
- An enrolment record never verifies as a revocation and the reverse; a revoked device cannot be re-enrolled
  with an old enrolment record.
- The confirmation the person sees comes from the same batch record whose digest is signed.
- Composite verification rejects a signature with one component stripped, swapped, or reused from the other
  profile.

## Verification

- **Unit:** composite encode, sign and verify against the RFC 10073 test vectors. Negative cases: stripped
  component, wrong label, cross-profile, enrolment as revocation, expired, wrong nonce.
- **Integration:** worker auth routes. Ticket single use, expiry, revoked device, replayed challenge. PTY:
  a socket with a ticket for terminal A is refused every session-scoped message for terminal B.
- **Sidecar:** a batch with a changed plan hash is refused; an approval by a revoked device with an earlier
  `issued-at` is refused; two concurrent claims of one batch yield exactly one run; a restart after the claim
  leaves the batch `uncertain`.
- **E2E (web target):** the existing `/auth/claim` harness keeps working with device auth off. One new spec
  covers device auth on, using a software test key in place of the enclave.
