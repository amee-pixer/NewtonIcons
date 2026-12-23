import SwiftUI

extension NewtonIcon {
    static let bundle = Bundle.module
}

public extension Image {
    /// The icon as a plain `Image`, for `Label`, toolbars and custom layouts.
    init(newtonIcon icon: NewtonIcon) {
        self.init(icon.rawValue, bundle: NewtonIcon.bundle)
    }
}

/// A square icon that takes its colour from `foregroundStyle` and grows with Dynamic Type.
public struct NewtonIconView: View {
    private let icon: NewtonIcon
    @ScaledMetric private var size: CGFloat

    public init(_ icon: NewtonIcon, size: CGFloat = 24) {
        self.icon = icon
        _size = ScaledMetric(wrappedValue: size)
    }

    public var body: some View {
        Image(newtonIcon: icon)
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}
