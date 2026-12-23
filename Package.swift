// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "NewtonIcons",
    platforms: [.iOS(.v15)],
    products: [.library(name: "NewtonIcons", targets: ["NewtonIcons"])],
    targets: [
        .target(name: "NewtonIcons", resources: [.process("Resources")]),
        .testTarget(name: "NewtonIconsTests", dependencies: ["NewtonIcons"]),
    ]
)
