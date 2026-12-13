# Performance baseline

Captured with `bun test src/__tests__/perf` on the current checkout before optimization. 12 tests passed. Timings are averages printed by the existing benchmarks; machine/runtime conditions are not recorded, so compare only on the same environment.

| Scenario                                           | Baseline |
| -------------------------------------------------- | -------: |
| 10k single component update + sync                 |  1.86 ms |
| 10k two component updates + sync                   |  2.28 ms |
| 4k archetype migration (add/remove) + sync         |  3.67 ms |
| 10k `forEach` read-only query                      |  0.10 ms |
| 10k `forEach` query with accumulation              |  0.10 ms |
| 1k spawn + 2 components + sync                     |  1.42 ms |
| 2k mixed operations + sync                         |  0.78 ms |
| 5k entities, 15k commands + sync                   |  1.45 ms |
| 4k exclusive sparse relation flip + sync           |  4.58 ms |
| 10k wildcard query over exclusive sparse relations |  1.35 ms |
| 2k exclusive sparse relation flip, 100 rounds      |  1.99 ms |
| Position update + sync                             |  0.64 ms |
| Exclusive relation flip + sync                     |  4.03 ms |
| Serialize 12k mixed entities + relations           |  1.28 ms |
| Deserialize 12k mixed entities                     |  9.61 ms |
| JSON roundtrip, 12k entities                       | 16.10 ms |
| Serialize 8k entities with dense relations         |  1.85 ms |
| Deserialize 8k entities with dense relations       | 18.19 ms |

Serialization heap delta was reported as approximately 0.00 MB; RSS delta was 1.25 MB. These are noisy single-call measurements, not allocation profiles.
