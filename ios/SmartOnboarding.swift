import Foundation
import UIKit
import React

private func number(_ dict: [String: Any], _ key: String, _ fallback: CGFloat, _ lo: CGFloat = 0, _ hi: CGFloat = 10000) -> CGFloat {
 guard let n = dict[key] as? NSNumber, n.doubleValue.isFinite else { return fallback }
 return max(lo, min(hi, CGFloat(n.doubleValue)))
}
private func tint(_ raw: Any?, _ fallback: UIColor) -> UIColor {
 guard let string = raw as? String else { return fallback }
 let hex = string.replacingOccurrences(of: "#", with: "")
 guard (hex.count == 6 || hex.count == 8), let n = UInt64(hex, radix: 16) else { return fallback }
 if hex.count == 6 { return UIColor(red: CGFloat((n >> 16) & 255)/255, green: CGFloat((n >> 8) & 255)/255, blue: CGFloat(n & 255)/255, alpha: 1) }
 return UIColor(red: CGFloat((n >> 24) & 255)/255, green: CGFloat((n >> 16) & 255)/255, blue: CGFloat((n >> 8) & 255)/255, alpha: CGFloat(n & 255)/255)
}
private final class TutorialView: UIView {
 var focus = CGRect.zero
 var style: [String: Any] = [:]
 var action: ((String) -> Void)?
 private let title = UILabel()
 private let detail = UILabel()
 private let image = UIImageView()
 private let card = UIStackView()
 private let buttons = UIStackView()
 private var imageTask: URLSessionDataTask?
 private var generation = UUID()
 private var currentImageHeight: NSLayoutConstraint?
 private var ctas: [UIButton] = []
 private var immersive = false
 private var position: [String: Any] = [:]
 private var oldFocus = CGRect.zero
 private var transition: CADisplayLink?
 private var timing: (Double, Double, CGRect, CGRect)?

 override init(frame: CGRect) {
  super.init(frame: frame)
  backgroundColor = .clear
  isOpaque = false
  title.numberOfLines = 0
  detail.numberOfLines = 0
  image.contentMode = .scaleAspectFit
  image.isHidden = true
  card.axis = .vertical; card.spacing = 10
  card.isLayoutMarginsRelativeArrangement = true
  card.layoutMargins = UIEdgeInsets(top: 18, left: 18, bottom: 18, right: 18)
  card.layer.cornerRadius = 18
  buttons.axis = .horizontal; buttons.spacing = 8; buttons.distribution = .fillEqually
  for (label, key) in [("Skip", "skip"), ("Back", "back"), ("Next", "next")] {
   let button = UIButton(type: .system)
   button.setTitle(label, for: .normal)
   button.addAction(UIAction { [weak self] _ in self?.action?(key) }, for: .touchUpInside)
   ctas.append(button)
   buttons.addArrangedSubview(button)
  }
  [image, title, detail, buttons].forEach { card.addArrangedSubview($0) }
  addSubview(card)
 }
 required init?(coder: NSCoder) { fatalError("Not supported") }
 override func draw(_ bounds: CGRect) {
  let shape = style["shape"] as? String ?? "roundedRectangle"
  let cutout: UIBezierPath
  if shape == "circle" {
   let diameter = max(focus.width, focus.height)
   cutout = UIBezierPath(ovalIn: CGRect(x: focus.midX-diameter/2, y: focus.midY-diameter/2, width: diameter, height: diameter))
  } else if shape == "rectangle" { cutout = UIBezierPath(rect: focus) }
  else { cutout = UIBezierPath(roundedRect: focus, cornerRadius: number(style, "cornerRadius", 14, 0, 100)) }
  let dim = UIBezierPath(rect: bounds); dim.append(cutout); dim.usesEvenOddFillRule = true
  tint(style["overlayColor"], .black).withAlphaComponent(number(style, "overlayOpacity", 0.75, 0, 1)).setFill(); dim.fill()
  tint(style["borderColor"], .systemCyan).setStroke()
  cutout.lineWidth = number(style, "borderWidth", 2, 0, 12); cutout.stroke()
  if style["glowEnabled"] as? Bool ?? true, let raw = style["glowColor"] {
   for ring in 1...3 {
    let distance = number(style, "glowRadius", 20, 0, 70) * CGFloat(ring)/3
    tint(raw, .systemCyan).withAlphaComponent(0.22 / CGFloat(ring)).setStroke()
    let expanded = focus.insetBy(dx: -distance, dy: -distance)
    let path = UIBezierPath(roundedRect: expanded, cornerRadius: number(style, "cornerRadius", 14, 0, 100) + distance)
    path.lineWidth = 5; path.stroke()
   }
  }
 }
 override func layoutSubviews() { super.layoutSubviews(); placeCard() }
 private func placeCard() {
  let safe = bounds.inset(by: safeAreaInsets).insetBy(dx: 16, dy: 12)
  guard safe.width > 0 && safe.height > 0 else { return }
  let width = min(420, safe.width)
  let size = card.systemLayoutSizeFitting(CGSize(width: width, height: UIView.layoutFittingCompressedSize.height), withHorizontalFittingPriority: .required, verticalFittingPriority: .fittingSizeLevel)
  let height = min(size.height, safe.height)
  let gap: CGFloat = 18
  let above = focus.minY-safe.minY
  let below = safe.maxY-focus.maxY
  let placement = position["placement"] as? String ?? "auto"
  let preferAbove = placement == "top" || (placement != "bottom" && above > below)
  let preferredY = preferAbove ? focus.minY-height-gap : focus.maxY+gap
  let y = max(safe.minY, min(preferredY, safe.maxY-height))
  let horizontal = position["horizontal"] as? String ?? "center"
  let x = horizontal == "left" ? safe.minX : horizontal == "right" ? safe.maxX-width : safe.midX-width/2
  card.frame = CGRect(x: x, y: y, width: width, height: height)
 }
 func configure(_ step: [String: Any], window: UIWindow, focus: CGRect, animated: Bool) {
  transition?.invalidate(); transition = nil
  let from = self.focus
  self.focus = focus
  // Mirror only the tutorial content. Spotlight and card coordinates remain physical.
  let rtl = step["isRTL"] as? Bool ?? false
  let direction: UISemanticContentAttribute = rtl ? .forceRightToLeft : .forceLeftToRight
  semanticContentAttribute = direction
  card.semanticContentAttribute = direction
  buttons.semanticContentAttribute = direction
  title.semanticContentAttribute = direction
  detail.semanticContentAttribute = direction
  title.textAlignment = rtl ? .right : .natural
  detail.textAlignment = rtl ? .right : .natural
  for button in ctas {
   button.semanticContentAttribute = direction
   button.titleLabel?.textAlignment = .center
  }
  style = step["style"] as? [String: Any] ?? [:]
  position = step["actionPosition"] as? [String: Any] ?? [:]
  immersive = step["presentation"] as? String == "immersive"
  title.text = step["title"] as? String ?? ""
  detail.text = step["description"] as? String ?? ""
  title.font = .boldSystemFont(ofSize: number(style, "titleFontSize", 20, 10, 40))
  detail.font = .systemFont(ofSize: number(style, "descriptionFontSize", 15, 10, 36))
  title.textColor = tint(style["titleColor"], immersive ? .white : .black)
  detail.textColor = tint(style["descriptionColor"], immersive ? .white : .darkGray)
  card.backgroundColor = immersive ? .clear : tint(style["cardColor"], .white)
  card.layer.cornerRadius = number(style, "cardCornerRadius", 18, 0, 50)
  let cta = step["ctaStyles"] as? [String: Any] ?? [:]
  let common = cta["default"] as? [String: Any] ?? [:]
  let index = (step["stepIndex"] as? NSNumber)?.intValue ?? 0
  let count = max(1, (step["stepCount"] as? NSNumber)?.intValue ?? 1)
  for (i, button) in ctas.enumerated() {
   let key = i == 0 ? "skip" : i == 1 ? "back" : index == count-1 ? "finish" : "next"
   let specific = cta[key] as? [String: Any] ?? [:]
   let options = common.merging(specific) { _, new in new }
   let label = options["label"] as? String ?? (i == 0 ? "Skip" : i == 1 ? "Back" : index == count-1 ? "Done" : "Next")
   button.setTitle(String(label.prefix(50)), for: .normal)
   button.titleLabel?.font = .systemFont(ofSize: number(options, "fontSize", 14, 10, 28), weight: .semibold)
   button.backgroundColor = tint(options["backgroundColor"], i == 2 ? .systemBlue : .clear)
   button.setTitleColor(tint(options["textColor"], i == 2 ? .white : .systemBlue), for: .normal)
   button.layer.cornerRadius = number(options, "borderRadius", 10, 0, 40)
   button.layer.borderWidth = number(options, "borderWidth", 0, 0, 8)
   button.layer.borderColor = tint(options["borderColor"], .clear).cgColor
   button.contentEdgeInsets = UIEdgeInsets(top: 12, left: 8, bottom: 12, right: 8)
   button.isHidden = !(options["visible"] as? Bool ?? true) || (i == 1 && index == 0)
   button.accessibilityLabel = label
  }
  imageTask?.cancel(); generation = UUID(); image.image = nil; image.isHidden = true
  currentImageHeight?.isActive = false; currentImageHeight = nil
  if let info = step["image"] as? [String: Any], let raw = info["uri"] as? String,
   let url = URL(string: raw), url.scheme == "https", url.host != nil {
   let constraint = image.heightAnchor.constraint(equalToConstant: number(info, "height", 100, 24, 180))
   constraint.isActive = true; currentImageHeight = constraint
   let token = generation
   imageTask = URLSession.shared.dataTask(with: url) { [weak self] data, response, error in
    guard error == nil, let data = data, data.count <= 2_000_000,
     let http = response as? HTTPURLResponse, http.statusCode == 200,
     http.mimeType?.hasPrefix("image/") == true, let decoded = UIImage(data: data) else { return }
    DispatchQueue.main.async { guard let self = self, self.generation == token else { return }; self.image.image = decoded; self.image.isHidden = false; self.setNeedsLayout() }
   }
   imageTask?.resume()
  }
  if animated && from != .zero {
   let duration = Double(number(style, "animationDurationMs", 240, 0, 1200))/1000
   if duration > 0 {
    let start = CACurrentMediaTime()
    timing = (start, duration, from, focus)
    let link = CADisplayLink(target: self, selector: #selector(tick(_:)))
    transition = link; link.add(to: .main, forMode: .common)
   }
  }
  setNeedsLayout(); setNeedsDisplay()
  UIAccessibility.post(notification: .announcement, argument: title.text)
 }
 @objc private func tick(_ link: CADisplayLink) {
  guard let (start, duration, from, to) = timing else { link.invalidate(); return }
  let t = min(1, max(0, (CACurrentMediaTime()-start)/duration))
  let e = CGFloat(t*t*(3-2*t))
  func mix(_ a: CGFloat, _ b: CGFloat) -> CGFloat { a+(b-a)*e }
  focus = CGRect(x: mix(from.minX,to.minX), y: mix(from.minY,to.minY), width: mix(from.width,to.width), height: mix(from.height,to.height))
  setNeedsLayout(); setNeedsDisplay()
  if t >= 1 { link.invalidate(); transition = nil; timing = nil }
 }
 func stop() { transition?.invalidate(); transition = nil; imageTask?.cancel(); imageTask = nil }
}

@objc(SmartOnboarding)
public final class SmartOnboarding: RCTEventEmitter {
 private weak var overlay: TutorialView?
 private var generation = 0
 @objc public override static func requiresMainQueueSetup() -> Bool { true }
 public override func supportedEvents() -> [String]! { ["SmartOnboardingAction"] }

 private func matchesAccessibilityLabel(_ view: UIView, value: String) -> Bool {
  guard !value.isEmpty else { return false }
  return view.accessibilityLabel == value
 }
 private func matchesNativeId(_ view: UIView, value: String) -> Bool {
  guard !value.isEmpty else { return false }
  // Fabric: RCTViewComponentView.nativeId; Paper: UIView+React nativeID.
  for key in ["nativeId", "nativeID"] {
   let selector = NSSelectorFromString(key)
   if view.responds(to: selector), let id = view.value(forKey: key) as? String, id == value { return true }
  }
  return view.accessibilityIdentifier == value
 }
 private func matchesText(_ view: UIView, value: String) -> Bool {
  if let label = view as? UILabel {
   if label.text == value || label.attributedText?.string == value { return true }
  }
  if let button = view as? UIButton {
   if button.currentTitle == value || button.titleLabel?.text == value { return true }
  }
  if view.accessibilityLabel == value { return true }
  if let accValue = view.accessibilityValue as? String, accValue == value { return true }
  if view.responds(to: NSSelectorFromString("attributedText")),
   let attr = view.value(forKey: "attributedText") as? NSAttributedString,
   attr.string == value { return true }
  return false
 }
 private func find(_ root: UIView, type: String, value: String) -> UIView? {
  if !root.isHidden && root.alpha > 0.01 && root.bounds.width > 0 && root.bounds.height > 0 {
   let match: Bool
   switch type {
   case "accessibilityLabel": match = matchesAccessibilityLabel(root, value: value)
   case "nativeId": match = matchesNativeId(root, value: value)
   case "text": match = matchesText(root, value: value)
   default: match = false
   }
   if match { return root }
   for child in root.subviews { if child !== overlay, let found = find(child, type: type, value: value) { return found } }
  }
  return nil
 }
 private func resolve(_ target: [String: Any], window: UIWindow, depth: Int = 0) -> CGRect? {
  guard depth < 3 else { return nil }
  let mode = target["mode"] as? String ?? "relative"
  if mode == "selector" {
   for selector in target["selectors"] as? [[String: String]] ?? [] {
    guard let type = selector["type"], let value = selector["value"], !value.isEmpty else { continue }
    if let view = find(window, type: type, value: value) {
     let rect = view.convert(view.bounds, to: window)
     if rect.intersects(window.bounds) {
      let pad = number(target, "padding", 4, 0, 50)
      return rect.insetBy(dx: -pad, dy: -pad)
     }
    }
   }
   return (target["fallback"] as? [String: Any]).flatMap { resolve($0, window: window, depth: depth+1) }
  }
  let area = target["coordinateSpace"] as? String == "window" ? window.bounds : window.bounds.inset(by: window.safeAreaInsets)
  if mode == "anchor" {
   let w = number(target, "width", 48, 1, 1000), h = number(target, "height", 48, 1, 1000)
   let horizontal = target["horizontal"] as? String ?? "right"
   let vertical = target["vertical"] as? String ?? "top"
   let x = (horizontal == "left" ? area.minX : horizontal == "center" ? area.midX-w/2 : area.maxX-w) + number(target, "offsetX", 0, -2000, 2000)
   let y = (vertical == "top" ? area.minY : vertical == "center" ? area.midY-h/2 : area.maxY-h) + number(target, "offsetY", 0, -2000, 2000)
   return CGRect(x:x,y:y,width:w,height:h)
  }
  guard let x = target["x"] as? NSNumber, let y = target["y"] as? NSNumber,
   let w = target["width"] as? NSNumber, let h = target["height"] as? NSNumber,
   [x,y,w,h].allSatisfy({ $0.doubleValue.isFinite }), x.doubleValue >= 0, y.doubleValue >= 0,
   w.doubleValue > 0, h.doubleValue > 0, x.doubleValue+w.doubleValue <= 1, y.doubleValue+h.doubleValue <= 1 else { return nil }
  return CGRect(x: area.minX + CGFloat(x.doubleValue)*area.width, y: area.minY + CGFloat(y.doubleValue)*area.height,
   width: CGFloat(w.doubleValue)*area.width, height: CGFloat(h.doubleValue)*area.height)
 }

 // New in 0.3.0: scroll mounted selector targets without changing the public API.
 private func selectorView(_ target: [String: Any], window: UIWindow) -> UIView? {
  guard target["mode"] as? String == "selector" else { return nil }
  for selector in target["selectors"] as? [[String: String]] ?? [] {
   guard let type = selector["type"], let value = selector["value"], !value.isEmpty else { continue }
   if let view = find(window, type: type, value: value) { return view }
  }
  return nil
 }
 private func fullyVisible(_ view: UIView, window: UIWindow) -> Bool {
  guard view.window === window, !view.isHidden, view.alpha > 0.01, !view.bounds.isEmpty else { return false }
  let rect = view.convert(view.bounds, to: window)
  guard window.bounds.contains(rect) else { return false }
  var parent = view.superview
  while let current = parent {
   if current.isHidden || current.alpha <= 0.01 { return false }
   if current.clipsToBounds && !current.convert(current.bounds, to: window).contains(rect) { return false }
   parent = current.superview
  }
  return true
 }
 private func scrollIntoView(_ view: UIView) -> Bool {
  var parent = view.superview
  var scrolled = false
  while let current = parent {
   if let scroll = current as? UIScrollView, scroll.isScrollEnabled {
    let before = scroll.contentOffset
    let rect = view.convert(view.bounds, to: scroll)
    let expanded = CGRect(x: rect.minX, y: rect.minY, width: rect.width, height: rect.height + 72)
    scroll.scrollRectToVisible(expanded, animated: false)
    scrolled = scrolled || scroll.contentOffset != before
   }
   parent = current.superview
  }
  return scrolled
 }
 private func display(_ dict: [String: Any], target: [String: Any], window: UIWindow, resolvePromise: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
  guard let rect = resolve(target, window: window) else {
   reject("TARGET_NOT_FOUND", "Target cannot be resolved", nil); return
  }
  let previous = overlay
  let view: TutorialView
  if let existing = previous, existing.window === window { view = existing }
  else {
   previous?.stop(); previous?.removeFromSuperview()
   view = TutorialView(frame: window.bounds)
   view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
   view.action = { [weak self] action in self?.sendEvent(withName: "SmartOnboardingAction", body: ["action": action]) }
   window.addSubview(view); overlay = view
  }
  view.configure(dict, window: window, focus: rect, animated: previous === view)
  resolvePromise(true)
 }
 @objc(show:resolver:rejecter:)
 public func show(_ step: NSDictionary, resolver resolvePromise: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
  DispatchQueue.main.async {
   self.generation += 1
   let token = self.generation
   guard let window = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene })
    .filter({ $0.activationState == .foregroundActive }).flatMap({ $0.windows }).first(where: { $0.isKeyWindow }) else {
    reject("NO_WINDOW", "No active application window", nil); return
   }
   guard let dict = step as? [String: Any], let target = dict["target"] as? [String: Any] else {
    reject("TARGET_NOT_FOUND", "Target cannot be resolved", nil); return
   }
   if let view = self.selectorView(target, window: window), !self.fullyVisible(view, window: window) {
    guard self.scrollIntoView(view) else {
     reject("TARGET_NOT_VISIBLE", "Target cannot be scrolled into view", nil); return
    }
    DispatchQueue.main.async {
     guard token == self.generation else { reject("CANCELLED", "Tutorial request cancelled", nil); return }
     guard self.fullyVisible(view, window: window) else {
      reject("TARGET_NOT_VISIBLE", "Target is outside the visible area", nil); return
     }
     self.display(dict, target: target, window: window, resolvePromise: resolvePromise, reject: reject)
    }
   } else {
    self.display(dict, target: target, window: window, resolvePromise: resolvePromise, reject: reject)
   }
  }
 }
 @objc(hide:rejecter:)
 public func hide(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
  DispatchQueue.main.async { self.generation += 1; self.overlay?.stop(); self.overlay?.removeFromSuperview(); self.overlay = nil; resolve(true) }
 }
}