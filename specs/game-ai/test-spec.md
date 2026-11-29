# AI — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | AI-R001 | Contract | System initialized | Core operation succeeds | `ai/test-001.ts` |
| T-1002 | AI-R002 | Contract | Invalid input provided | Error is returned | `ai/test-002.ts` |
| T-1003 | AI-R003 | Contract | Error condition triggered | Error is handled gracefully | `ai/test-003.ts` |
