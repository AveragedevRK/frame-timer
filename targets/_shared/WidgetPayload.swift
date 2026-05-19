import Foundation
import UIKit

let kAppGroup = "group.com.frametime.app"
let kWidgetStorageKey = "frametime.widgetPayload"

struct WidgetPayloadModel: Codable {
  let sessionId: String
  let title: String
  let imageData: [String]
  let nextRefreshAt: String
  let deepLink: String
}

struct WidgetPayloadReader {
  static func load() -> WidgetPayloadModel? {
    guard let defaults = UserDefaults(suiteName: kAppGroup),
          let raw = defaults.string(forKey: kWidgetStorageKey),
          let data = raw.data(using: .utf8) else {
      return nil
    }
    return try? JSONDecoder().decode(WidgetPayloadModel.self, from: data)
  }

  static func images(from payload: WidgetPayloadModel) -> [UIImage] {
    payload.imageData.compactMap { b64 in
      guard let data = Data(base64Encoded: b64) else { return nil }
      return UIImage(data: data)
    }
  }

  static func nextRefreshDate(from payload: WidgetPayloadModel) -> Date {
    let formatter = ISO8601DateFormatter()
    formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    if let date = formatter.date(from: payload.nextRefreshAt) {
      return date
    }
    formatter.formatOptions = [.withInternetDateTime]
    if let date = formatter.date(from: payload.nextRefreshAt) {
      return date
    }
    return Date().addingTimeInterval(3600)
  }
}
