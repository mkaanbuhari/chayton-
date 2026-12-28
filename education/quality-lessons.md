# Reusable Quality Lessons

## File handling
File extensions are only hints. Preserve paths, make searching case-insensitive, and treat unknown types as unclassified.

## Generated markup
Escape untrusted text for the correct HTML context. Apply text limits and control-character normalisation explicitly.

## Secrets
Avoid providing likely secret files or credential-bearing source to model providers. Pattern screening is heuristic, not a complete secret scanner.

## Archive handling
Reject absolute paths, traversal, duplicate/case-colliding entries, links and special files. Bound entry count, per-entry bytes, total expanded bytes and compression ratio. Extract only explicitly selected UTF-8 text entries after integrity verification.

## Document validation
A PDF signature and EOF marker are shallow structural checks. They do not prove rendering safety or implement text extraction.

## Preview isolation
Do not execute generated HTML in the parent application. Use a sandboxed iframe without `allow-scripts` or `allow-same-origin`; a production deployment should also use a dedicated origin and restrictive CSP.
