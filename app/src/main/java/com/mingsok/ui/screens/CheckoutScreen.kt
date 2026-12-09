package com.mingsok.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mingsok.model.*
import com.mingsok.ui.theme.MingSokColors
import com.mingsok.ui.theme.MingSokDimens

/**
 * Ming SOK 结算确认页 (1080x1920 竖屏自助点餐终端优化)
 * 无顶部门店广告牌，直接展示应付金额、商品清单、就餐方式、支付方式与底部双按钮操作栏。
 */
@Composable
fun CheckoutScreen(
    cartItems: List<CartItem>,
    diningMode: DiningMode,
    tableNumber: String,
    paymentMethod: PaymentMethod,
    onChangeDiningMode: (DiningMode) -> Unit,
    onChangeTableNumber: (String) -> Unit,
    onChangePaymentMethod: (PaymentMethod) -> Unit,
    onUpdateQuantity: (String, Int) -> Unit,
    onRemoveItem: (String) -> Unit,
    onClearCart: () -> Unit,
    onContinueOrdering: () -> Unit,
    onProceedToPay: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val totalCents = cartItems.sumOf { it.lineTotalCents }
    val totalCount = cartItems.sumOf { it.quantity }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = MingSokColors.CanvasBackground,
        bottomBar = {
            CheckoutBottomBar(
                totalCents = totalCents,
                isPayEnabled = cartItems.isNotEmpty(),
                onContinueOrdering = onContinueOrdering,
                onProceedToPay = onProceedToPay,
            )
        },
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(
                horizontal = MingSokDimens.HorizontalPadding,
                vertical = MingSokDimens.VerticalPadding,
            ),
            verticalArrangement = Arrangement.spacedBy(MingSokDimens.SectionSpacing),
        ) {
            // 1. 应付金额总览卡片 (替代原广告牌下方区域，首屏直达核心金额)
            item {
                AmountSummaryCard(
                    totalCents = totalCents,
                    totalCount = totalCount,
                )
            }

            // 2. 商品清单明细卡片
            item {
                ItemListSection(
                    cartItems = cartItems,
                    onUpdateQuantity = onUpdateQuantity,
                    onRemoveItem = onRemoveItem,
                    onClearCart = onClearCart,
                )
            }

            // 3. 就餐方式与桌号卡片
            item {
                DiningModeCard(
                    diningMode = diningMode,
                    tableNumber = tableNumber,
                    onChangeDiningMode = onChangeDiningMode,
                    onChangeTableNumber = onChangeTableNumber,
                )
            }

            // 4. 支付方式选择卡片
            item {
                PaymentMethodCard(
                    selectedMethod = paymentMethod,
                    onSelectMethod = onChangePaymentMethod,
                )
            }
        }
    }
}

@Composable
private fun AmountSummaryCard(
    totalCents: Long,
    totalCount: Int,
) {
    Surface(
        shape = RoundedCornerShape(MingSokDimens.CardRadius),
        color = MingSokColors.SummaryBlushSurface,
        border = BorderStroke(1.dp, MingSokColors.SummaryBlushBorder),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = MingSokDimens.CardPadding, vertical = 18.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(50.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color.White)
                        .border(1.dp, Color(0xFFF5E0DC), RoundedCornerShape(14.dp)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Outlined.AccountBalanceWallet,
                        contentDescription = null,
                        tint = MingSokColors.CinnabarPrimary,
                        modifier = Modifier.size(24.dp),
                    )
                }
                Column {
                    Text(
                        text = "应付金额",
                        style = MaterialTheme.typography.labelMedium,
                        color = Color(0xFF7A5E5B),
                    )
                    Text(
                        text = "¥${formatPriceCents(totalCents)}",
                        style = MaterialTheme.typography.headlineLarge,
                        color = MingSokColors.InkAmount,
                    )
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color.White.copy(alpha = 0.88f))
                        .border(1.dp, Color(0xFFF5E0DC), RoundedCornerShape(10.dp)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Outlined.ShoppingBag,
                        contentDescription = null,
                        tint = MingSokColors.CinnabarPrimary,
                        modifier = Modifier.size(20.dp),
                    )
                }
                Text(
                    text = "共 $totalCount 件商品",
                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium),
                    color = Color(0xFF6B5451),
                )
            }
        }
    }
}

@Composable
private fun ItemListSection(
    cartItems: List<CartItem>,
    onUpdateQuantity: (String, Int) -> Unit,
    onRemoveItem: (String) -> Unit,
    onClearCart: () -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(MingSokDimens.CardRadius),
        color = MingSokColors.CardSurface,
        border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = MingSokDimens.CardPadding, vertical = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text(
                        text = "商品清单",
                        style = MaterialTheme.typography.titleMedium,
                        color = MingSokColors.InkPrimary,
                    )
                    Text(
                        text = "${cartItems.size} 项明目",
                        style = MaterialTheme.typography.labelMedium,
                        color = MingSokColors.InkMuted,
                    )
                }
                if (cartItems.isNotEmpty()) {
                    TextButton(onClick = onClearCart) {
                        Text("清空清单", color = MingSokColors.InkMuted, fontSize = 13.sp)
                    }
                }
            }

            HorizontalDivider(color = MingSokColors.HairlineSubtle)

            cartItems.forEachIndexed { index, item ->
                Column(
                    modifier = Modifier.padding(
                        horizontal = MingSokDimens.CardPadding,
                        vertical = 18.dp,
                    ),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Row(
                            modifier = Modifier.weight(1f),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text(
                                text = item.name,
                                style = MaterialTheme.typography.titleMedium,
                                color = MingSokColors.InkPrimary,
                            )
                            Text(
                                text = item.category,
                                style = MaterialTheme.typography.labelMedium,
                                color = MingSokColors.InkMuted,
                            )
                        }

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .border(1.dp, MingSokColors.HairlineBorder, RoundedCornerShape(10.dp))
                                    .background(Color(0xFFF9FAFB)),
                            ) {
                                IconButton(
                                    onClick = { onUpdateQuantity(item.lineId, -1) },
                                    modifier = Modifier.size(MingSokDimens.StepperButtonSize),
                                ) {
                                    Icon(Icons.Rounded.Remove, contentDescription = "减少数量", modifier = Modifier.size(18.dp))
                                }
                                Text(
                                    text = "x${item.quantity}",
                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                                    modifier = Modifier.padding(horizontal = 10.dp),
                                )
                                IconButton(
                                    onClick = { onUpdateQuantity(item.lineId, 1) },
                                    modifier = Modifier.size(MingSokDimens.StepperButtonSize),
                                ) {
                                    Icon(Icons.Rounded.Add, contentDescription = "增加数量", modifier = Modifier.size(18.dp))
                                }
                            }

                            Text(
                                text = formatPriceCents(item.lineTotalCents),
                                style = MaterialTheme.typography.titleMedium.copy(
                                    fontFeatureSettings = "tnum",
                                ),
                                color = MingSokColors.CinnabarPrimary,
                            )

                            IconButton(
                                onClick = { onRemoveItem(item.lineId) },
                                modifier = Modifier.size(MingSokDimens.StepperButtonSize),
                            ) {
                                Icon(
                                    imageVector = Icons.Outlined.Delete,
                                    contentDescription = "移除 ${item.name}",
                                    tint = MingSokColors.InkMuted,
                                )
                            }
                        }
                    }

                    if (item.subItems.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(start = 14.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            item.subItems.forEach { sub ->
                                val optSuffix = if (sub.options.isNotEmpty()) {
                                    " (${sub.options.joinToString(" / ")})"
                                } else ""
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                ) {
                                    Text(
                                        text = "${sub.name}$optSuffix",
                                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp),
                                        color = MingSokColors.InkSecondary,
                                        modifier = Modifier.weight(1f),
                                    )
                                    Text(
                                        text = "x${sub.quantity * item.quantity}    ${formatPriceCents(sub.unitPriceCents * sub.quantity * item.quantity)}",
                                        style = MaterialTheme.typography.labelMedium.copy(fontFeatureSettings = "tnum"),
                                        color = MingSokColors.InkMuted,
                                    )
                                }
                            }
                        }
                    }
                }

                if (index < cartItems.lastIndex) {
                    HorizontalDivider(color = MingSokColors.HairlineSubtle)
                }
            }
        }
    }
}

@Composable
private fun DiningModeCard(
    diningMode: DiningMode,
    tableNumber: String,
    onChangeDiningMode: (DiningMode) -> Unit,
    onChangeTableNumber: (String) -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(MingSokDimens.CardRadius),
        color = MingSokColors.CardSurface,
        border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(MingSokDimens.CardPadding),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text(
                text = "就餐方式",
                style = MaterialTheme.typography.titleMedium,
                color = MingSokColors.InkPrimary,
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                DiningMode.entries.forEach { mode ->
                    val selected = diningMode == mode
                    Surface(
                        shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                        color = if (selected) MingSokColors.SummaryBlushSurface else Color.White,
                        border = BorderStroke(
                            1.dp,
                            if (selected) MingSokColors.CinnabarPrimary else MingSokColors.HairlineBorder,
                        ),
                        modifier = Modifier
                            .weight(1f)
                            .height(MingSokDimens.DiningToggleHeight)
                            .clip(RoundedCornerShape(MingSokDimens.ControlRadius))
                            .clickable { onChangeDiningMode(mode) },
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center,
                        ) {
                            Icon(
                                imageVector = if (mode == DiningMode.DINE_IN) Icons.Outlined.Restaurant else Icons.Outlined.ShoppingBag,
                                contentDescription = null,
                                tint = if (selected) MingSokColors.CinnabarPrimary else MingSokColors.InkSecondary,
                                modifier = Modifier.size(19.dp),
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = mode.label,
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                                ),
                                color = if (selected) MingSokColors.CinnabarPrimary else MingSokColors.InkSecondary,
                            )
                        }
                    }
                }
            }

            if (diningMode == DiningMode.DINE_IN) {
                OutlinedTextField(
                    value = tableNumber,
                    onValueChange = onChangeTableNumber,
                    placeholder = { Text("桌号（选填）") },
                    singleLine = true,
                    shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
    }
}

@Composable
private fun PaymentMethodCard(
    selectedMethod: PaymentMethod,
    onSelectMethod: (PaymentMethod) -> Unit,
) {
    val method = PaymentMethod.MOBILE
    val isSelected = selectedMethod == method
    val activeColor = MingSokColors.WeChatGreen
    val activeTint = MingSokColors.WeChatTint

    Surface(
        shape = RoundedCornerShape(MingSokDimens.CardRadius),
        color = MingSokColors.CardSurface,
        border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(MingSokDimens.CardPadding),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = "支付方式",
                style = MaterialTheme.typography.titleMedium,
                color = MingSokColors.InkPrimary,
            )

            Surface(
                shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                color = if (isSelected) activeTint else Color.White,
                border = BorderStroke(
                    1.dp,
                    if (isSelected) activeColor else MingSokColors.HairlineBorder,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .defaultMinSize(minHeight = MingSokDimens.PaymentRowHeight)
                    .clip(RoundedCornerShape(MingSokDimens.ControlRadius))
                    .clickable { onSelectMethod(method) },
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(RoundedCornerShape(9.dp))
                                .background(activeColor),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.Smartphone,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = method.label,
                                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                                color = MingSokColors.InkPrimary,
                            )
                            Text(
                                text = method.subtitle,
                                style = MaterialTheme.typography.labelMedium,
                                color = MingSokColors.InkMuted,
                            )
                        }
                    }
                    Box(
                        modifier = Modifier
                            .size(22.dp)
                            .clip(CircleShape)
                            .background(if (isSelected) activeColor else Color.White)
                            .border(
                                1.dp,
                                if (isSelected) activeColor else MingSokColors.HairlineBorder,
                                CircleShape,
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (isSelected) {
                            Icon(
                                imageVector = Icons.Rounded.Check,
                                contentDescription = "已选择",
                                tint = Color.White,
                                modifier = Modifier.size(14.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CheckoutBottomBar(
    totalCents: Long,
    isPayEnabled: Boolean,
    onContinueOrdering: () -> Unit,
    onProceedToPay: () -> Unit,
) {
    Surface(
        color = MingSokColors.CardSurface,
        border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = MingSokDimens.HorizontalPadding, vertical = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            OutlinedButton(
                onClick = onContinueOrdering,
                shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                border = BorderStroke(1.dp, Color(0xFFD1D5DB)),
                modifier = Modifier
                    .weight(1f)
                    .height(MingSokDimens.BottomActionHeight),
            ) {
                Text(
                    text = "继续点餐",
                    style = MaterialTheme.typography.titleMedium,
                    color = MingSokColors.InkPrimary,
                )
            }

            Button(
                onClick = onProceedToPay,
                enabled = isPayEnabled,
                shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                colors = ButtonDefaults.buttonColors(
                    containerColor = MingSokColors.CinnabarPrimary,
                    contentColor = Color.White,
                ),
                modifier = Modifier
                    .weight(1f)
                    .height(MingSokDimens.BottomActionHeight),
            ) {
                Text(
                    text = if (isPayEnabled) "去支付 · ¥${formatPriceCents(totalCents)}" else "去支付",
                    style = MaterialTheme.typography.titleMedium,
                )
            }
        }
    }
}
