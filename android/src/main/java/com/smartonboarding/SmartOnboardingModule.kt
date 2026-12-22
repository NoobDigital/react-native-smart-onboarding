package com.smartonboarding

import android.app.Activity
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.widget.Button
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import kotlin.math.max
import kotlin.math.min

private fun ReadableMap?.str(key: String, fallback: String = "") =
    try {
        this?.getString(key) ?: fallback
    } catch (_: Exception) {
        fallback
    }

private fun ReadableMap?.map(key: String) =
    try {
        this?.getMap(key)
    } catch (_: Exception) {
        null
    }

private fun ReadableMap?.num(
    key: String,
    fallback: Double,
    low: Double = -10000.0,
    high: Double = 10000.0
): Float = try {
    val n = this?.getDouble(key) ?: fallback
    if (n.isFinite()) n.coerceIn(low, high).toFloat()
    else fallback.toFloat()
} catch (_: Exception) {
    fallback.toFloat()
}

private fun ReadableMap?.flag(
    key: String,
    fallback: Boolean = false
) = try {
    this?.getBoolean(key) ?: fallback
} catch (_: Exception) {
    fallback
}

private fun ReadableMap?.color(key: String, fallback: Int): Int {
    val value = str(key)

    if (!Regex("^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$").matches(value)) {
        return fallback
    }

    return try {
        if (value.length == 7) {
            Color.parseColor(value)
        } else {
            val rgb = Color.parseColor(value.substring(0, 7))
            Color.argb(
                value.substring(7).toInt(16),
                Color.red(rgb),
                Color.green(rgb),
                Color.blue(rgb)
            )
        }
    } catch (_: Exception) {
        fallback
    }
}

private class TutorialLayer(
    activity: Activity,
    val callback: (String) -> Unit
) : FrameLayout(activity) {

    private val density = resources.displayMetrics.density

    private fun dp(value: Float) = value * density

    private var style: ReadableMap? = null
    private var position: ReadableMap? = null

    private val focus = RectF()

    private val card = LinearLayout(activity).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(
            dp(18f).toInt(),
            dp(18f).toInt(),
            dp(18f).toInt(),
            dp(18f).toInt()
        )
        elevation = dp(10f)
    }

    private val title = TextView(activity)
    private val detail = TextView(activity)

    private val row = LinearLayout(activity).apply {
        orientation = LinearLayout.HORIZONTAL
    }

    private val buttons = mutableListOf<Button>()

    private val mask = object : View(activity) {

        private val paint = Paint(Paint.ANTI_ALIAS_FLAG)

        override fun onDraw(canvas: Canvas) {
            val cutout = Path()

            when (style.str("shape", "roundedRectangle")) {
                "rectangle" -> {
                    cutout.addRect(focus, Path.Direction.CW)
                }

                "circle" -> {
                    cutout.addCircle(
                        focus.centerX(),
                        focus.centerY(),
                        max(focus.width(), focus.height()) / 2f,
                        Path.Direction.CW
                    )
                }

                else -> {
                    cutout.addRoundRect(
                        focus,
                        dp(style.num("cornerRadius", 14.0, 0.0, 100.0)),
                        dp(style.num("cornerRadius", 14.0, 0.0, 100.0)),
                        Path.Direction.CW
                    )
                }
            }

            val background = Path().apply {
                fillType = Path.FillType.EVEN_ODD
                addRect(
                    0f,
                    0f,
                    width.toFloat(),
                    height.toFloat(),
                    Path.Direction.CW
                )
                addPath(cutout)
            }

            val shade = style.color("overlayColor", Color.BLACK)

            paint.style = Paint.Style.FILL
            paint.color = shade
            paint.alpha = (
                Color.alpha(shade) *
                    style.num("overlayOpacity", 0.75, 0.0, 1.0)
                ).toInt()

            canvas.drawPath(background, paint)

            paint.style = Paint.Style.STROKE
            paint.strokeWidth = dp(
                style.num("borderWidth", 2.0, 0.0, 12.0)
            )

            paint.color = style.color("borderColor", Color.CYAN)
            paint.alpha = Color.alpha(paint.color)

            canvas.drawPath(cutout, paint)

            if (
                style.flag("glowEnabled", true) &&
                style.str("glowColor").isNotEmpty()
            ) {
                for (ring in 1..3) {
                    val radius = dp(
                        style.num("glowRadius", 20.0, 0.0, 70.0)
                    ) * ring / 3

                    val expanded = RectF(focus).apply {
                        inset(-radius, -radius)
                    }

                    val path = Path().apply {
                        addRoundRect(
                            expanded,
                            radius,
                            radius,
                            Path.Direction.CW
                        )
                    }

                    paint.color = style.color(
                        "glowColor",
                        Color.CYAN
                    )

                    paint.alpha = (
                        Color.alpha(paint.color) * 0.22f / ring
                    ).toInt()

                    paint.strokeWidth = dp(5f)

                    canvas.drawPath(path, paint)
                }
            }
        }
    }

    init {
        layoutDirection = View.LAYOUT_DIRECTION_LTR
        isClickable = true

        addView(mask, LayoutParams(-1, -1))

        card.addView(title)
        card.addView(detail)

        listOf(
            "Skip" to "skip",
            "Back" to "back",
            "Next" to "next"
        ).forEach { (label, key) ->

            val button = Button(activity).apply {
                text = label
                isAllCaps = false
                setOnClickListener {
                    callback(key)
                }
            }

            buttons.add(button)

            row.addView(
                button,
                LinearLayout.LayoutParams(0, -2, 1f)
            )
        }

        card.addView(row)

        addView(
            card,
            LayoutParams(
                -2,
                -2,
                Gravity.TOP or Gravity.LEFT
            )
        )

        addOnLayoutChangeListener {
                _, _, _, _, _, _, _, _, _ ->
            positionCard()
        }
    }

    private fun safeArea(): RectF {
        if (Build.VERSION.SDK_INT >= 30) {
            val inset = rootWindowInsets?.getInsets(
                WindowInsets.Type.systemBars() or
                    WindowInsets.Type.displayCutout()
            )

            if (inset != null) {
                return RectF(
                    inset.left.toFloat(),
                    inset.top.toFloat(),
                    (width - inset.right).toFloat(),
                    (height - inset.bottom).toFloat()
                )
            }
        }

        val rect = Rect()
        getWindowVisibleDisplayFrame(rect)

        val loc = IntArray(2)
        getLocationOnScreen(loc)

        return RectF(
            max(0, rect.left - loc[0]).toFloat(),
            max(0, rect.top - loc[1]).toFloat(),
            min(width, rect.right - loc[0]).toFloat(),
            min(height, rect.bottom - loc[1]).toFloat()
        )
    }

    private fun positionCard() {
        if (width <= 0 || height <= 0) return

        val safe = safeArea()
        val margin = dp(16f)
        val gap = dp(18f)

        val w = min(
            dp(420f),
            safe.width() - 2 * margin
        ).toInt().coerceAtLeast(1)

        card.measure(
            MeasureSpec.makeMeasureSpec(
                w,
                MeasureSpec.EXACTLY
            ),
            MeasureSpec.makeMeasureSpec(
                (safe.height() - 2 * margin)
                    .toInt()
                    .coerceAtLeast(1),
                MeasureSpec.AT_MOST
            )
        )

        val h = card.measuredHeight.toFloat()

        val placement = position.str(
            "placement",
            "auto"
        )

        val above = focus.top - safe.top
        val below = safe.bottom - focus.bottom

        val y = if (
            placement == "top" ||
            (placement != "bottom" && above > below)
        ) {
            focus.top - h - gap
        } else {
            focus.bottom + gap
        }

        val clampedY = y.coerceIn(
            safe.top + margin,
            max(
                safe.top + margin,
                safe.bottom - margin - h
            )
        )

        val x = when (
            position.str("horizontal", "center")
        ) {
            "left" -> safe.left + margin
            "right" -> safe.right - margin - w
            else -> safe.centerX() - w / 2
        }

        val lp = card.layoutParams as LayoutParams

        if (
            lp.leftMargin != x.toInt() ||
            lp.topMargin != clampedY.toInt() ||
            lp.width != w
        ) {
            lp.width = w
            lp.height = -2
            lp.leftMargin = x.toInt()
            lp.topMargin = clampedY.toInt()

            card.layoutParams = lp
        }
    }

    fun update(step: ReadableMap, rectangle: RectF) {
        focus.set(rectangle)

        // Only tutorial content is mirrored.
        // Target coordinates remain physical.
        val rtl = step.flag("isRTL", false)

        val direction = if (rtl) {
            View.LAYOUT_DIRECTION_RTL
        } else {
            View.LAYOUT_DIRECTION_LTR
        }

        val textDirection = if (rtl) {
            View.TEXT_DIRECTION_FIRST_STRONG_RTL
        } else {
            View.TEXT_DIRECTION_FIRST_STRONG_LTR
        }

        card.layoutDirection = direction
        row.layoutDirection = direction

        title.layoutDirection = direction
        detail.layoutDirection = direction

        title.textDirection = textDirection
        detail.textDirection = textDirection

        title.gravity = Gravity.START
        detail.gravity = Gravity.START

        buttons.forEach {
            it.layoutDirection = direction
            it.textDirection = textDirection
        }

        style = step.map("style")
        position = step.map("actionPosition")

        title.text = step.str("title")
        detail.text = step.str("description")

        title.textSize = style.num(
            "titleFontSize",
            20.0,
            10.0,
            40.0
        )

        detail.textSize = style.num(
            "descriptionFontSize",
            15.0,
            10.0,
            36.0
        )

        title.setTypeface(null, Typeface.BOLD)

        val immersive =
            step.str("presentation") == "immersive"

        title.setTextColor(
            style.color(
                "titleColor",
                if (immersive) Color.WHITE else Color.BLACK
            )
        )

        detail.setTextColor(
            style.color(
                "descriptionColor",
                if (immersive) Color.WHITE else Color.DKGRAY
            )
        )

        detail.setPadding(
            0,
            dp(10f).toInt(),
            0,
            dp(10f).toInt()
        )

        card.background = GradientDrawable().apply {
            setColor(
                if (immersive) {
                    Color.TRANSPARENT
                } else {
                    style.color("cardColor", Color.WHITE)
                }
            )

            cornerRadius = dp(
                style.num(
                    "cardCornerRadius",
                    18.0,
                    0.0,
                    50.0
                )
            )
        }

        val theme = step.map("ctaStyles")
        val common = theme.map("default")

        val index = try {
            step.getInt("stepIndex")
        } catch (_: Exception) {
            0
        }

        val count = try {
            step.getInt("stepCount")
        } catch (_: Exception) {
            1
        }

        buttons.forEachIndexed { i, button ->

            val key = if (i == 0) {
                "skip"
            } else if (i == 1) {
                "back"
            } else if (index >= count - 1) {
                "finish"
            } else {
                "next"
            }

            val specific = theme.map(key)

            fun text(
                k: String,
                fallback: String
            ) = specific.str(
                k,
                common.str(k, fallback)
            )

            fun n(
                k: String,
                fallback: Double,
                lo: Double,
                hi: Double
            ) = specific.num(
                k,
                common.num(k, fallback, lo, hi).toDouble(),
                lo,
                hi
            )

            fun color(
                k: String,
                fallback: Int
            ) = specific.color(
                k,
                common.color(k, fallback)
            )

            val label = text(
                "label",
                if (i == 0) {
                    "Skip"
                } else if (i == 1) {
                    "Back"
                } else if (index >= count - 1) {
                    "Done"
                } else {
                    "Next"
                }
            )

            button.text = label.take(50)
            button.contentDescription = label

            button.textSize = n(
                "fontSize",
                14.0,
                10.0,
                28.0
            )

            button.setTextColor(
                color(
                    "textColor",
                    if (i == 2) {
                        Color.WHITE
                    } else {
                        Color.CYAN
                    }
                )
            )

            button.background = GradientDrawable().apply {
                setColor(
                    color(
                        "backgroundColor",
                        if (i == 2) {
                            Color.rgb(55, 120, 240)
                        } else {
                            Color.TRANSPARENT
                        }
                    )
                )

                cornerRadius = dp(
                    n(
                        "borderRadius",
                        10.0,
                        0.0,
                        40.0
                    )
                )

                setStroke(
                    dp(
                        n(
                            "borderWidth",
                            0.0,
                            0.0,
                            8.0
                        )
                    ).toInt(),
                    color(
                        "borderColor",
                        Color.TRANSPARENT
                    )
                )
            }

            val visible = if (
                specific?.hasKey("visible") == true
            ) {
                specific.flag("visible", true)
            } else {
                common.flag("visible", true)
            }

            button.visibility = if (
                visible &&
                !(i == 1 && index == 0)
            ) {
                View.VISIBLE
            } else {
                View.GONE
            }
        }

        mask.invalidate()
        positionCard()

        title.announceForAccessibility(title.text)
    }
}

class SmartOnboardingModule(
    private val context: ReactApplicationContext
) : ReactContextBaseJavaModule(context) {

    override fun getName() = "SmartOnboarding"

    private var overlay: TutorialLayer? = null
    private var generation = 0

    private fun remove() {
        overlay?.let {
            (it.parent as? ViewGroup)?.removeView(it)
        }
        overlay = null
    }

    private fun emit(action: String) {
        context.getJSModule(
            DeviceEventManagerModule.RCTDeviceEventEmitter::class.java
        ).emit(
            "SmartOnboardingAction",
            Arguments.createMap().apply {
                putString("action", action)
            }
        )
    }

    // Existing Paper/Fabric nativeID resolution retained.
    private fun resolveNativeId(
        view: View,
        value: String
    ): Boolean {
        if (value.isEmpty()) return false

        if (view.tag is String && view.tag == value) {
            return true
        }

        if (
            view.resources.getResourceEntryNameOrNull(view.id) == value
        ) {
            return true
        }

        val keys = intArrayOf(
            view.resources.getIdentifier(
                "view_tag_native_id",
                "id",
                "com.facebook.react"
            ),
            view.resources.getIdentifier(
                "view_tag_native_id",
                "id",
                view.context.packageName
            )
        )

        for (key in keys) {
            if (key != 0 && view.getTag(key) == value) {
                return true
            }
        }

        try {
            val key = Class.forName(
                "com.facebook.react.R\$id"
            ).getField(
                "view_tag_native_id"
            ).getInt(null)

            if (view.getTag(key) == value) {
                return true
            }
        } catch (_: ReflectiveOperationException) {
        }

        return false
    }

    private fun matchesAccessibilityLabel(
        view: View,
        value: String
    ): Boolean =
        value.isNotEmpty() &&
            view.contentDescription?.toString() == value

    private fun matchesTextAndroid(
        view: View,
        value: String
    ): Boolean {
        if (view is TextView) {
            if (view.text?.toString() == value) {
                return true
            }
        }

        if (view.contentDescription?.toString() == value) {
            return true
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            if (
                view.accessibilityPaneTitle?.toString() == value
            ) {
                return true
            }
        }

        return false
    }

    private fun find(
        root: View,
        type: String,
        value: String
    ): View? {
        if (
            root.visibility != View.VISIBLE ||
            root.alpha <= 0.01f
        ) {
            return null
        }

        val hasBounds =
            root.width > 0 && root.height > 0

        val match = if (!hasBounds) {
            false
        } else {
            when (type) {
                "accessibilityLabel" ->
                    matchesAccessibilityLabel(root, value)

                "nativeId" ->
                    resolveNativeId(root, value)

                "text" ->
                    matchesTextAndroid(root, value)

                else -> false
            }
        }

        if (match) return root

        if (root is ViewGroup) {
            for (i in 0 until root.childCount) {
                val child = root.getChildAt(i)

                if (child !== overlay) {
                    find(child, type, value)?.let {
                        return it
                    }
                }
            }
        }

        return null
    }

    private fun android.content.res.Resources.getResourceEntryNameOrNull(
        id: Int
    ): String? = try {
        if (id == View.NO_ID) {
            null
        } else {
            getResourceEntryName(id)
        }
    } catch (_: Exception) {
        null
    }

    private fun resolve(
        target: ReadableMap,
        root: ViewGroup,
        depth: Int = 0
    ): RectF? {
        if (depth > 2) return null

        val mode = target.str("mode", "relative")

        if (mode == "selector") {
            val selectors = try {
                target.getArray("selectors")
            } catch (_: Exception) {
                null
            }

            if (selectors != null) {
                for (i in 0 until selectors.size()) {
                    val selector =
                        selectors.getMap(i) ?: continue

                    val value = selector.str("value")

                    if (value.isBlank()) continue

                    val view = find(
                        root,
                        selector.str("type"),
                        value
                    ) ?: continue

                    val location = IntArray(2)
                    val origin = IntArray(2)

                    view.getLocationInWindow(location)
                    root.getLocationInWindow(origin)

                    val rect = RectF(
                        (location[0] - origin[0]).toFloat(),
                        (location[1] - origin[1]).toFloat(),
                        (
                            location[0] -
                                origin[0] +
                                view.width
                            ).toFloat(),
                        (
                            location[1] -
                                origin[1] +
                                view.height
                            ).toFloat()
                    )

                    if (
                        rect.width() > 0 &&
                        rect.height() > 0
                    ) {
                        val padding = target.num(
                            "padding",
                            4.0,
                            0.0,
                            50.0
                        ) * context.resources.displayMetrics.density

                        rect.inset(-padding, -padding)

                        return rect
                    }
                }
            }

            return target.map("fallback")?.let {
                resolve(it, root, depth + 1)
            }
        }

        val density =
            context.resources.displayMetrics.density

        val safe = if (
            target.str("coordinateSpace", "safeArea") == "window"
        ) {
            RectF(
                0f,
                0f,
                root.width.toFloat(),
                root.height.toFloat()
            )
        } else if (Build.VERSION.SDK_INT >= 30) {
            val insets = root.rootWindowInsets?.getInsets(
                WindowInsets.Type.systemBars() or
                    WindowInsets.Type.displayCutout()
            )

            if (insets == null) {
                RectF(
                    0f,
                    0f,
                    root.width.toFloat(),
                    root.height.toFloat()
                )
            } else {
                RectF(
                    insets.left.toFloat(),
                    insets.top.toFloat(),
                    (root.width - insets.right).toFloat(),
                    (root.height - insets.bottom).toFloat()
                )
            }
        } else {
            RectF(
                0f,
                0f,
                root.width.toFloat(),
                root.height.toFloat()
            )
        }

        if (mode == "anchor") {
            val w = target.num(
                "width",
                48.0,
                1.0,
                1000.0
            ) * density

            val h = target.num(
                "height",
                48.0,
                1.0,
                1000.0
            ) * density

            val x = (
                when (target.str("horizontal", "right")) {
                    "left" -> safe.left
                    "center" -> safe.centerX() - w / 2
                    else -> safe.right - w
                }
                ) + target.num("offsetX", 0.0) * density

            val y = (
                when (target.str("vertical", "top")) {
                    "top" -> safe.top
                    "center" -> safe.centerY() - h / 2
                    else -> safe.bottom - h
                }
                ) + target.num("offsetY", 0.0) * density

            return RectF(
                x,
                y,
                x + w,
                y + h
            )
        }

        val x = target.num("x", Double.NaN)
        val y = target.num("y", Double.NaN)
        val w = target.num("width", Double.NaN)
        val h = target.num("height", Double.NaN)

        if (
            listOf(x, y, w, h).any { !it.isFinite() } ||
            x < 0 ||
            y < 0 ||
            w <= 0 ||
            h <= 0 ||
            x + w > 1 ||
            y + h > 1
        ) {
            return null
        }

        return RectF(
            safe.left + x * safe.width(),
            safe.top + y * safe.height(),
            safe.left + (x + w) * safe.width(),
            safe.top + (y + h) * safe.height()
        )
    }

    // Existing mounted-selector resolution retained.
    private fun selectorView(
        target: ReadableMap,
        root: ViewGroup
    ): View? {
        if (
            target.str("mode", "relative") != "selector"
        ) {
            return null
        }

        val selectors = try {
            target.getArray("selectors")
        } catch (_: Exception) {
            null
        } ?: return null

        for (i in 0 until selectors.size()) {
            val selector =
                selectors.getMap(i) ?: continue

            val value = selector.str("value")

            if (value.isNotBlank()) {
                find(
                    root,
                    selector.str("type"),
                    value
                )?.let {
                    return it
                }
            }
        }

        return null
    }

    // v0.5.1 FIX:
    // Check visibility using local coordinates and root-relative
    // coordinates. Avoid mixing screen and window coordinates.
    private fun visible(
        view: View,
        root: ViewGroup
    ): Boolean {
        if (
            !view.isShown ||
            !view.isAttachedToWindow ||
            view.width <= 0 ||
            view.height <= 0
        ) {
            return false
        }

        // Check clipping by ancestors in the target's own coordinates.
        val visibleRect = Rect()

        if (!view.getLocalVisibleRect(visibleRect)) {
            return false
        }

        // Preserve a 1 px edge tolerance without producing an
        // invalid rectangle for very small targets.
        val tolerance = 1

        if (
            visibleRect.left > tolerance ||
            visibleRect.top > tolerance ||
            visibleRect.right < view.width - tolerance ||
            visibleRect.bottom < view.height - tolerance
        ) {
            return false
        }

        // Check the target against the overlay's root viewport.
        // Both rectangles are expressed in root-local coordinates.
        val bounds = Rect(
            0,
            0,
            view.width,
            view.height
        )

        try {
            root.offsetDescendantRectToMyCoords(view, bounds)
        } catch (_: IllegalArgumentException) {
            return false
        }

        return bounds.left >= -tolerance &&
            bounds.top >= -tolerance &&
            bounds.right <= root.width + tolerance &&
            bounds.bottom <= root.height + tolerance
    }

    // Existing automatic scrolling behavior retained.
    private fun scrollIntoView(view: View): Boolean {
        var parent = view.parent
        var scrollable = false

        while (parent is View) {
            if (
                parent is ScrollView ||
                parent is HorizontalScrollView ||
                parent.javaClass.name.contains("ReactScrollView") ||
                parent.javaClass.name.contains("ReactHorizontalScrollView") ||
                parent.javaClass.name.contains("RecyclerView")
            ) {
                scrollable = true
            }

            parent = parent.parent
        }

        if (!scrollable) return false

        val margin = (
            72 * context.resources.displayMetrics.density
            ).toInt()

        val rect = Rect(
            0,
            0,
            view.width,
            view.height + margin
        )

        return view.requestRectangleOnScreen(rect, true)
    }

    private fun display(
        step: ReadableMap,
        target: ReadableMap,
        root: ViewGroup,
        activity: Activity,
        promise: Promise
    ) {
        val rect = resolve(target, root)
            ?: throw IllegalArgumentException("TARGET_NOT_FOUND")

        val previous = overlay

        val layer = if (
            previous != null &&
            previous.parent === root
        ) {
            previous
        } else {
            remove()

            TutorialLayer(activity, ::emit).also {
                root.addView(
                    it,
                    ViewGroup.LayoutParams(-1, -1)
                )
                overlay = it
            }
        }

        layer.update(step, rect)
        promise.resolve(true)
    }

    // v0.5.1 FIX:
    // Preserve meaningful native error codes for JS retry handling.
    private fun rejectShowError(
        promise: Promise,
        error: Exception
    ) {
        val code = when (error.message) {
            "TARGET_NOT_FOUND" -> "TARGET_NOT_FOUND"
            "TARGET_NOT_VISIBLE" -> "TARGET_NOT_VISIBLE"
            "CANCELLED" -> "CANCELLED"
            else -> "SHOW_FAILED"
        }

        promise.reject(
            code,
            error.message ?: code,
            error
        )
    }

    @ReactMethod
    fun show(
        step: ReadableMap,
        promise: Promise
    ) {
        context.runOnUiQueueThread {
            val token = ++generation

            try {
                val activity = context.currentActivity
                    ?: throw IllegalStateException(
                        "No foreground Activity"
                    )

                val root =
                    activity.window.decorView as ViewGroup

                val target = step.map("target")
                    ?: throw IllegalArgumentException(
                        "Missing target"
                    )

                val view = selectorView(target, root)

                if (
                    view != null &&
                    !visible(view, root) &&
                    scrollIntoView(view)
                ) {
                    root.post {
                        if (token != generation) {
                            promise.reject(
                                "CANCELLED",
                                "Tutorial request cancelled"
                            )
                            return@post
                        }

                        try {
                            if (!visible(view, root)) {
                                throw IllegalArgumentException(
                                    "TARGET_NOT_VISIBLE"
                                )
                            }

                            display(
                                step,
                                target,
                                root,
                                activity,
                                promise
                            )
                        } catch (error: Exception) {
                            rejectShowError(promise, error)
                        }
                    }
                } else {
                    if (
                        view != null &&
                        !visible(view, root)
                    ) {
                        throw IllegalArgumentException(
                            "TARGET_NOT_VISIBLE"
                        )
                    }

                    display(
                        step,
                        target,
                        root,
                        activity,
                        promise
                    )
                }
            } catch (error: Exception) {
                rejectShowError(promise, error)
            }
        }
    }

    @ReactMethod
    fun hide(promise: Promise) {
        context.runOnUiQueueThread {
            generation++
            remove()
            promise.resolve(true)
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    override fun invalidate() {
        context.runOnUiQueueThread {
            generation++
            remove()
        }

        super.invalidate()
    }
}