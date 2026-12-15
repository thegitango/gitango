// Decodes QR symbols with Apple's CoreImage detector, as an independent
// check on the encoder. Each argument is a file of rows, '#' for a dark
// module and anything else for light. For each file it prints one line: the
// decoded text, or the word UNREADABLE.
//
// It is Swift because the point is to read the symbols with a decoder that
// shares no code with the encoder, and macOS ships one.

import CoreImage
import Foundation

let scale = 8
let quiet = 4

func decode(_ path: String) -> String {
    guard let text = try? String(contentsOfFile: path, encoding: .utf8) else {
        return "UNREADABLE"
    }

    let rows = text.split(separator: "\n", omittingEmptySubsequences: false)
        .filter { !$0.isEmpty }
        .map { Array($0) }
    let modules = rows.count
    let side = (modules + 2 * quiet) * scale
    var pixels = [UInt8](repeating: 255, count: side * side)

    for (y, row) in rows.enumerated() {
        for (x, character) in row.enumerated() where character == "#" {
            for dy in 0..<scale {
                for dx in 0..<scale {
                    let px = (x + quiet) * scale + dx
                    let py = (y + quiet) * scale + dy
                    pixels[py * side + px] = 0
                }
            }
        }
    }

    let provider = CGDataProvider(data: Data(pixels) as CFData)!
    let image = CGImage(
        width: side, height: side, bitsPerComponent: 8, bitsPerPixel: 8,
        bytesPerRow: side, space: CGColorSpaceCreateDeviceGray(),
        bitmapInfo: CGBitmapInfo(rawValue: 0), provider: provider,
        decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
    let detector = CIDetector(
        ofType: CIDetectorTypeQRCode, context: nil,
        options: [CIDetectorAccuracy: CIDetectorAccuracyHigh])!
    let features = detector.features(in: CIImage(cgImage: image))

    for feature in features {
        if let qr = feature as? CIQRCodeFeature, let message = qr.messageString {
            return message
        }
    }

    return "UNREADABLE"
}

for path in CommandLine.arguments.dropFirst() {
    print(decode(path).replacingOccurrences(of: "\n", with: "\\n"))
}
