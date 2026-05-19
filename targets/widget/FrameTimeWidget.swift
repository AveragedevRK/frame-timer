import SwiftUI
import WidgetKit

struct FrameTimeEntry: TimelineEntry {
  let date: Date
  let title: String
  let images: [UIImage]
  let deepLink: URL?
  let isPlaceholder: Bool
}

struct FrameTimeProvider: TimelineProvider {
  func placeholder(in context: Context) -> FrameTimeEntry {
    FrameTimeEntry(
      date: Date(),
      title: "FrameTime",
      images: [],
      deepLink: nil,
      isPlaceholder: true
    )
  }

  func getSnapshot(in context: Context, completion: @escaping (FrameTimeEntry) -> Void) {
    completion(makeEntry())
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<FrameTimeEntry>) -> Void) {
    let entry = makeEntry()
    let refresh = WidgetPayloadReader.load().map { WidgetPayloadReader.nextRefreshDate(from: $0) }
      ?? Date().addingTimeInterval(3600)
    let timeline = Timeline(entries: [entry], policy: .after(refresh))
    completion(timeline)
  }

  private func makeEntry() -> FrameTimeEntry {
    guard let payload = WidgetPayloadReader.load() else {
      return FrameTimeEntry(
        date: Date(),
        title: "FrameTime",
        images: [],
        deepLink: nil,
        isPlaceholder: false
      )
    }
    return FrameTimeEntry(
      date: Date(),
      title: payload.title,
      images: WidgetPayloadReader.images(from: payload),
      deepLink: URL(string: payload.deepLink),
      isPlaceholder: false
    )
  }
}

struct FrameTimeWidgetView: View {
  var entry: FrameTimeProvider.Entry
  @Environment(\.widgetFamily) var family

  var body: some View {
    ZStack {
      Color.black
      if entry.images.isEmpty {
        placeholderContent
      } else {
        photoLayout
      }
      LinearGradient(
        colors: [Color.black.opacity(0.15), Color.black.opacity(0.75)],
        startPoint: .top,
        endPoint: .bottom
      )
      VStack(alignment: .leading, spacing: 0) {
        Spacer()
        Text(entry.title)
          .font(.system(size: family == .systemLarge ? 24 : 18, weight: .semibold, design: .rounded))
          .foregroundStyle(.white)
          .lineLimit(2)
        if entry.images.count > 0 {
          Text("\(entry.images.count) photos")
            .font(.system(size: 13, weight: .medium, design: .rounded))
            .foregroundStyle(Color.white.opacity(0.72))
            .padding(.top, 4)
        }
      }
      .padding(18)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
    }
    .widgetURL(entry.deepLink)
  }

  private var placeholderContent: some View {
    VStack(spacing: 8) {
      Image(systemName: "photo.on.rectangle.angled")
        .font(.system(size: 36, weight: .light))
        .foregroundStyle(Color.white.opacity(0.35))
      Text("Open FrameTime")
        .font(.system(size: 14, weight: .medium, design: .rounded))
        .foregroundStyle(Color.white.opacity(0.5))
    }
  }

  @ViewBuilder
  private var photoLayout: some View {
    let imgs = Array(entry.images.prefix(4))
    GeometryReader { geo in
      if imgs.count == 1, let img = imgs.first {
        Image(uiImage: img)
          .resizable()
          .scaledToFill()
          .frame(width: geo.size.width, height: geo.size.height)
          .clipped()
      } else {
        let cols = 2
        let rows = (imgs.count + 1) / 2
        let cellW = geo.size.width / CGFloat(cols)
        let cellH = geo.size.height / CGFloat(max(rows, 1))
        ForEach(0..<imgs.count, id: \.self) { i in
          let col = i % cols
          let row = i / cols
          Image(uiImage: imgs[i])
            .resizable()
            .scaledToFill()
            .frame(width: cellW, height: cellH)
            .clipped()
            .position(
              x: cellW * (CGFloat(col) + 0.5),
              y: cellH * (CGFloat(row) + 0.5)
            )
        }
      }
    }
  }
}

struct FrameTimeWidget: Widget {
  let kind: String = "FrameTimeWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: FrameTimeProvider()) { entry in
      FrameTimeWidgetView(entry: entry)
        .containerBackground(.fill.tertiary, for: .widget)
    }
    .configurationDisplayName("FrameTime")
    .description("Shows your active photo session.")
    .supportedFamilies([.systemLarge])
  }
}
