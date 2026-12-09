package com.mingsok.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Design tokens calibrated for 1080x1920 portrait Ming SOK kiosk terminals.
 */
object MingSokDimens {
    const val TargetScreenWidthPx = 1080
    const val TargetScreenHeightPx = 1920

    val HorizontalPadding = 24.dp
    val VerticalPadding = 20.dp
    val SectionSpacing = 18.dp
    val CardPadding = 22.dp
    val CardRadius = 18.dp
    val ControlRadius = 12.dp

    val TopBarHeight = 64.dp
    val DiningToggleHeight = 54.dp
    val PaymentRowHeight = 60.dp
    val StepperButtonSize = 40.dp
    val BottomActionHeight = 58.dp
}

object MingSokColors {
    val CanvasBackground = Color(0xFFF6F6F7)
    val CardSurface = Color(0xFFFFFFFF)
    val SummaryBlushSurface = Color(0xFFFDF2F0)
    val SummaryBlushBorder = Color(0xFFF3D7D3)
    val CinnabarPrimary = Color(0xFFC83E32)
    val CinnabarPressed = Color(0xFFB23328)
    val WeChatGreen = Color(0xFF07C160)
    val WeChatTint = Color(0xFFF2FBF6)
    val AlipayBlue = Color(0xFF1677FF)
    val AlipayTint = Color(0xFFF2F7FF)
    val InkPrimary = Color(0xFF141417)
    val InkAmount = Color(0xFF1E192B)
    val InkSecondary = Color(0xFF4B5563)
    val InkMuted = Color(0xFF6B7280)
    val HairlineBorder = Color(0xFFE5E7EB)
    val HairlineSubtle = Color(0xFFF3F4F6)
}

private val MingSokLightColorScheme = lightColorScheme(
    primary = MingSokColors.CinnabarPrimary,
    onPrimary = Color.White,
    primaryContainer = MingSokColors.SummaryBlushSurface,
    onPrimaryContainer = MingSokColors.CinnabarPrimary,
    secondary = MingSokColors.InkPrimary,
    onSecondary = Color.White,
    background = MingSokColors.CanvasBackground,
    onBackground = MingSokColors.InkPrimary,
    surface = MingSokColors.CardSurface,
    onSurface = MingSokColors.InkPrimary,
    surfaceVariant = Color(0xFFF9FAFB),
    onSurfaceVariant = MingSokColors.InkSecondary,
    outline = MingSokColors.HairlineBorder,
    outlineVariant = MingSokColors.HairlineSubtle,
)

private val MingSokTypography = Typography(
    headlineLarge = TextStyle(
        fontSize = 32.sp,
        lineHeight = 38.sp,
        fontWeight = FontWeight.Bold,
        fontFeatureSettings = "tnum",
    ),
    titleLarge = TextStyle(
        fontSize = 20.sp,
        lineHeight = 26.sp,
        fontWeight = FontWeight.Bold,
    ),
    titleMedium = TextStyle(
        fontSize = 17.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight.SemiBold,
    ),
    bodyMedium = TextStyle(
        fontSize = 15.sp,
        lineHeight = 22.sp,
        fontWeight = FontWeight.Normal,
    ),
    labelMedium = TextStyle(
        fontSize = 13.sp,
        lineHeight = 18.sp,
        fontWeight = FontWeight.Medium,
    ),
)

@Composable
fun MingSokTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = MingSokLightColorScheme,
        typography = MingSokTypography,
        content = content,
    )
}
