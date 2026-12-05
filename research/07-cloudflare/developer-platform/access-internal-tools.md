---
title: Cloudflare Access for internal tools (Zero Trust)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/, https://blog.cloudflare.com/agents-week-in-review, https://blog.cloudflare.com/protected-quick-tunnels]
related: [workers-vpc-mesh.md, ../platform-fit/README.md]
updated: 2026-12-05
---

# Access for internal tools

**What:** Put an identity gate (IdPs, one-time PIN, MFA, deny-by-default policies, session duration) in front of any self-hosted app or Worker/custom domain. Managed OAuth for Access (RFC 9728) lets AI agents authenticate on behalf of users to internal apps. Protected Quick Tunnels give email-authenticated sharing of a local dev app without a Cloudflare account. Zero Trust free plan includes up to 50 users (unverified, see [../platform-fit/README.md](../platform-fit/README.md) for pricing).

## Use for us
Protect the review/approval UI so only named city staff reach it (adoptability: access control, audit logs of logins).

## Open questions
- Exact Zero Trust free-tier seat limit; Access audit-log retention.
