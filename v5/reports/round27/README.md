# MiniPy v5.4 · Round 27

[Download the Scratch project](../../../MiniPy_v5.4_round27.sb3).

Round 27 passed all **2,900 original programs** through the MiniPy RUN entry point
in TurboWarp compiled mode, compared with CPython 3.12.16: **2,000/2,000**
pure Python cases in levels L6–L15 and **900/900** standard-library cases.
Against the Round 26 rerun, 239 more pure Python cases passed:
198 had an exception or output difference and 41 had not finished within the
previous cutoff. No previously passing case regressed in this suite.

SHA-256: `7271a5b5ed50e7fc9e65f297c7b24e7245db76162a69e28b219032132f5e9f7d`.

The [Round 27 source and evidence bundle](MiniPy_Round27_sources_and_evidence.zip)
contains the 26 patches, build script, original manifests, and per-program
expected and observed outputs. The build was reproduced byte for byte.

## Rebuild chain

Starting with [Round 26](../../../MiniPy_v5.4_round26.sb3), unpack the Round 27
bundle and run the command in its README. For earlier baselines:

| Build | Scratch archive | Patches and evidence |
|---|---|---|
| Round 24 | [SB3](../../../MiniPy_v5.4_round24.sb3) | [Source bundle](../round24/MiniPy_Round24_sources.zip) |
| Round 25 | [SB3](../../../MiniPy_v5.4_round25.sb3) | [Source and evidence bundle](../round25/MiniPy_Round25_sources_and_evidence.zip) |
| Round 26 | [SB3](../../../MiniPy_v5.4_round26.sb3) | [Source and evidence bundle](../round26/MiniPy_Round26_sources_and_evidence.zip) |

The numbers above describe this test suite, not complete CPython compatibility.
