# Plan — YouTube Reader

1. Manifest V3, scope: www.youtube.com only, no API key or external services.
2. Extract metadata and transcript from the native YouTube panel; support classic and modern DOM. Preserve timestamps and label uncertainty. Do not invent captions.
3. One-click TXT download and clipboard; JSON export and an explicit page-level agent mode for ReMCP (no clipboard or focus needed for reading).
4. Optional bounded top-level comments in current YouTube order, no replies by default.
5. Test parsing, syntax, navigation and failure states locally/CI; verify real Chrome on both user-supplied videos before claiming full runtime verification.
6. Track results in PROGRESS.md and known issues/solutions in BUGS.md. No automatic upload of video data or comments.
