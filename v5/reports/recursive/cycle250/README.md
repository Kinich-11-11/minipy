# MiniPy v5.54: C250 verification

C250 is round 50 of 200 in the C201–C400 project. This is an ordinary round, not a five-round consolidated regression.

- Initial v5.53 baseline: all 300 frozen original programs ran through the compiled MiniPy Interpreter RUN in the qualified optimized TurboWarp environment. 283 matched CPython; 7 returned different output and 10 ended with a semantic terminal exception.
- Final v5.54 candidate: 17/17 unchanged original failures matched the complete CPython output with clean termination and no interpretation fallback. The 283 earlier baseline passes were not rerun on v5.54 and are not counted as v5.54 passes.
- The optimizer change is part of the external acceptance environment, not the shipped SB3. Stock TurboWarp was not asserted to pass this corpus.

## Repair areas

- Iterator and generator execution: asynchronous protocol cursors, awaited predicates in asynchronous comprehensions, and conditional expressions containing yield.
- Numerics and patterns: ordering with NaN, signed zero from floating divmod, and complex constants in match patterns.
- Python object and scope semantics: list subclasses and repetition aliases, immutable set subclass construction, property decorators, annotation targets, class-local inheritance, nested calls with keyword overrides, and global assignment within class suites.
- Text and binary behavior: surrogate units versus supplementary scalars, sign/prefix fill alignment, and lexicographic comparison of builtin byte buffers.

The archive contains pinned originals, focused patch sources, portable build instructions, and exact evidence. Reference outputs were verified using CPython 3.12.16 with hash seeds 0 and 731. C251 is the next ordinary round; the next consolidated gate is C253 (all 1,500 original programs from C249–C253 on one exact candidate).
