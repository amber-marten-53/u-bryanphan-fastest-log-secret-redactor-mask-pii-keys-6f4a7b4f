[![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/c/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) [![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/amber-marten-53/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/c/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) [![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/amber-marten-53/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/c/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

# Fastest Log Secret Redactor: Mask PII & Keys

`main.ts` is a single-file Node.js entry with no dependencies. It reads the one `.in` log under `/input`, writes the sanitized `.out` file under `/output`, and leaves every byte outside a match untouched.

The three redaction passes run in the required order:

1. API keys matching `/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` become `[KEY]`.
2. Emails matching `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` become `[EMAIL]`.
3. Cards matching `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` become `[CARD]`.

Keys and cards use the exact JavaScript regular expressions. Emails are matched by a specialized scanner over the same local/domain/letter classes and greedy rules, which avoids the slow full-text email regex while producing byte-identical results. The input is processed as latin1 bytes because all pattern characters are ASCII, so UTF-8 decoding and re-encoding are skipped without changing any byte of the output.
