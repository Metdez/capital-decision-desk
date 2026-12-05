---
title: Email Service (Email Routing, Email Workers, Email Sending)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/email-service/, https://developers.cloudflare.com/email-service/platform/pricing/]
related: [workers.md, queues.md]
updated: 2026-12-05
---

# Email Service

**Email Routing** (Free and Paid): inbound routing to addresses, Workers (Email Workers `email()` handler) or destinations; unlimited inbound. **Email Sending** (public beta, Paid): Workers binding, REST API or authenticated SMTP; 3,000 emails/month included then $0.35 per 1,000; sends to verified destination addresses are free on all plans.

## Use for us
Send approval-request emails ("approve repair of Bridge X") and ingest inbound reports. Good for the human sign-off loop; low priority.

## Open questions
- Deliverability requirements (domain verification) for a hackathon domain.
