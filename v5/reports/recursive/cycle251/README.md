# MiniPy v5.55: C251 verification

C251 is round 51 of 200 in the C201–C400 project. This is an ordinary round, not a five-round consolidated regression.

- Initial v5.54 baseline: 300 frozen originals ran through the compiled MiniPy Interpreter RUN in the qualified optimized TurboWarp environment. 292 matched CPython; 2 returned different output and 6 ended with semantic exceptions. A host-memory guard paused the run after 285 sealed cases. The same archive, manifest and runtime resumed for the remaining 15; the interruption was not counted as a test failure.
- Final v5.55 candidate: 8/8 unchanged original failures matched the complete CPython output with clean termination and no interpretation fallback. The 292 earlier baseline passes were not rerun on v5.55 and are not counted as v5.55 passes.
- The optimization belongs to the external acceptance runner, not the released SB3. A stock TurboWarp run was not asserted.

## Repair areas

- Generator behavior: early acquisition of the outer iterable and sent values in yielding dictionary keys.
- Calls and descriptors: CPython evaluation order with starred positional arguments, and binding the native integer subtraction descriptor.
- Text and bytes: adjacent raw bytes literals, `str` subclass `split` dispatch, UTF-8 BOM handling, and `backslashreplace` on decoding errors.

The bundle contains exact original programs, patch sources, portable build instructions and verification evidence. Reference results were checked against CPython 3.12.16 with hash seeds 0 and 731. C252 is the next ordinary round; C253 is the consolidated check of all 1,500 C249–C253 originals on one same candidate.
