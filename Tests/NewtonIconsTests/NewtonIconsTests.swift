import UIKit
import XCTest
@testable import NewtonIcons

final class NewtonIconsTests: XCTestCase {
    func testEveryIconHasAnAsset() {
        XCTAssertFalse(NewtonIcon.allCases.isEmpty)
        for icon in NewtonIcon.allCases {
            XCTAssertNotNil(
                UIImage(named: icon.rawValue, in: NewtonIcon.bundle, with: nil),
                "Missing asset: \(icon.rawValue)"
            )
        }
    }
}
