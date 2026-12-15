# qr

A QR code encoder. It turns text into a matrix of modules and leaves the
drawing to the caller, so the same symbol can go into a PDF, an SVG or
anything else that can fill squares.

```zuri
import qr

var code = qr.encode('https://git.example.com/7KQ2M9XA')

for run in code.dark_runs() {
  # Fill a rectangle `run.length` modules wide at column `run.x`, row `run.y`.
}
```

## What it supports

- Numeric, alphanumeric and byte mode. The whole text is written in the most
  compact mode it fits, and byte mode carries UTF-8.
- Error correction levels L, M, Q and H. The default is M.
- Versions 1 to 40, with the smallest that holds the text chosen
  automatically.
- All eight masks, chosen by the standard's penalty rules unless one is
  forced.

It does not mix modes within one symbol, and does not write ECI headers,
Kanji mode or structured append.

## Options

| Option | Default | Meaning |
| --- | --- | --- |
| `level` | `'M'` | Error correction level: `L`, `M`, `Q` or `H` |
| `min_version` | `1` | The smallest version to consider |
| `max_version` | `40` | The largest version to consider |
| `mask` | chosen | A mask from 0 to 7 to use instead of the one with the lowest penalty |

## The result

`encode()` returns a `QrCode` with `version`, `level`, `mask`, `mode`,
`size` (modules per side) and `modules`, one list of booleans per row with
`true` for dark. `is_dark(x, y)` reads one module, `dark_runs()` gives the
dark modules as horizontal runs, which take far fewer rectangles to draw,
and `to_text()` shows the symbol with `#` for dark modules.

The matrix leaves out the quiet zone. Readers need a light border four
modules wide around the symbol, so whatever draws it should leave one.

## Tests

The tests check the Reed-Solomon arithmetic, the bit stream, and the format
and version information against the worked examples and tables of the Thonky
QR code tutorial, which reproduce ISO/IEC 18004. They also count the data
modules of every version against the codeword tables.

`tests/decode.test.zu` reads the symbols back with Apple's CoreImage
decoder, through `tests/decode.swift`, as a check that shares no code with
the encoder. It runs wherever `/usr/bin/swift` exists and is skipped
elsewhere.
