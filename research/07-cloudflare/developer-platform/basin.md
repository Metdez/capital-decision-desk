---
title: Basin (Pipelines + Catalog + SQL; successor to R2 Data Catalog / R2 SQL / Pipelines)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/basin/llms.txt, https://developers.cloudflare.com/basin/platform/pricing/index.md, https://developers.cloudflare.com/basin-sql/reference/limitations-best-practices/index.md, https://developers.cloudflare.com/basin-pipelines/platform/limits/index.md, https://blog.cloudflare.com/birthday-week-2026-wrap-up]
related: [r2.md, k2.md, d1.md]
updated: 2026-12-05
---

# Basin

**What:** Serverless open data platform on Apache Iceberg + R2, **GA since Birthday Week 2026 (Oct 1)**. Docs changelog shows it grew out of "R2 Data Catalog" (the older names; billing for R2 Data Catalog was enabled earlier). Three parts:

1. **Basin Pipelines**: streams (Worker binding or HTTP; Logpush source) -> SQL transforms -> sinks (R2 JSON/Parquet or Iceberg). Limits: 20 streams/sinks/pipelines per account, 5 MB per ingest request, 1 GB/s per stream.
2. **Basin Catalog**: managed Iceberg REST catalog inside an R2 bucket; auto compaction and snapshot expiration; RBAC (object-level). Engines documented: DuckDB, Polars, PyIceberg, Snowflake, Spark (Python/Scala), StarRocks, Trino.
3. **Basin SQL**: read-only distributed SQL over Iceberg/Parquet. Supports joins (all types), CTEs, window functions, QUALIFY, GROUPING SETS, approx aggregates, struct/array/map, JSON up to 16 MiB. No INSERT/UPDATE/DELETE/DDL, no CSV/JSON files (Parquet only), no named WINDOW, no UNNEST/PIVOT, no LATERAL. Heavy multi-way joins can time out.

## Pricing (excludes R2 charges)
Pipelines: ingress free; SQL transforms 50 GB/month incl. then $0.04/GB; sinks 50 GB incl. then $0.03/GB (JSON) or $0.06/GB (Parquet/Iceberg). Catalog: 1M ops incl. then $9/M; compaction 10 GB incl. then $0.005/GB, 1M objects incl. then $2/M. SQL: 10 GB scanned/month incl. then $2.50/TB (10 MB min per query). Needs R2 subscription and a payment card on file (so not purely free).

## Use for us
For 330 MB of CSV, Basin is not needed (D1 + DuckDB suffice) but it is a credible "Foundry-like" lakehouse story: CSV -> Parquet -> Iceberg -> SQL, queryable by DuckDB too. Good demo of open formats / no vendor lock-in. Cost for our size is cents.

## Open questions
- Does a free-tier Workers account qualify (payment card required)?
- Is geospatial (WKT/GeoParquet) usable in Basin SQL?
