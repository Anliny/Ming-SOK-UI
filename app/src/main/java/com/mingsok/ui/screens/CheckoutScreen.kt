package com.mingsok.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mingsok.model.*
import com.mingsok.ui.theme.MingSokColors
import com.mingsok.ui.theme.MingSokDimens

/**
 * Ming SOK 结算确认页 (1080x1920 竖屏自助点餐终端优化)
 * 无顶部门店广告牌，展示应付金额、商品清单、会员信息（手机号/会员码查询与卡券余额）、就餐方式、支付方式与底部操作栏。
 */
@Composable
fun CheckoutScreen(
    cartItems: List<CartItem>,
    diningMode: DiningMode,
    tableNumber: String,
    paymentMethod: PaymentMethod,
    memberLookupMode: MemberLookupMode,
    memberCountryCode: String,
    memberQuery: String,
    memberProfile: MemberProfile?,
    selectedCardId: String?,
    selectedCouponId: String?,
    useMemberBalance: Boolean,
    onChangeMemberMode: (MemberLookupMode) -> Unit,
    onChangeMemberCountryCode: (String) -> Unit,
    onChangeMemberQuery: (String) -> Unit,
    onSubmitMemberLookup: () -> Unit,
    onClearMember: () -> Unit,
    onSelectMemberCard: (String) -> Unit,
    onToggleMemberCoupon: (String) -> Unit,
    onToggleMemberBalance: (Boolean) -> Unit,
    onChangeDiningMode: (DiningMode) -> Unit,
    onChangeTableNumber: (String) -> Unit,
    onChangePaymentMethod: (PaymentMethod) -> Unit,
    onClearCart: () -> Unit,
    onContinueOrdering: () -> Unit,
    onProceedToPay: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val subtotalCents = cartItems.sumOf { it.lineTotalCents }
    val totalCount = cartItems.sumOf { it.quantity }
    val selectedCard = memberProfile?.cards?.find { it.id == selectedCardId } ?: memberProfile?.cards?.firstOrNull()
    val selectedCoupon = memberProfile?.coupons?.find { it.id == selectedCouponId }
    val breakdown = calculatePayableCents(
        subtotalCents = subtotalCents,
        selectedCard = selectedCard,
        selectedCoupon = selectedCoupon,
        useMemberBalance = useMemberBalance,
    )

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = MingSokColors.CanvasBackground,
        bottomBar = {
            CheckoutBottomBar(
                totalCents = breakdown.payableCents,
                isPayEnabled = cartItems.isNotEmpty(),
                onContinueOrdering = onContinueOrdering,
                onProceedToPay = onProceedToPay,
            )
        },
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(
                    horizontal = MingSokDimens.HorizontalPadding,
                    vertical = MingSokDimens.VerticalPadding,
                ),
            verticalArrangement = Arrangement.spacedBy(MingSokDimens.SectionSpacing),
        ) {
            // 1. 商品清单明细卡片 (固定可用高度，商品过多时仅在卡片内部上下滑动，整页不出现滚动条)
            ItemListSection(
                cartItems = cartItems,
                onClearCart = onClearCart,
                modifier = Modifier.weight(1f, fill = false),
            )

            // 2. 会员信息识别卡片 (手机号 / 扫码识别 + 会员卡 + 优惠券 + 余额支付)
            MemberInfoCard(
                mode = memberLookupMode,
                countryCode = memberCountryCode,
                query = memberQuery,
                memberProfile = memberProfile,
                selectedCard = selectedCard,
                selectedCouponId = selectedCouponId,
                useMemberBalance = useMemberBalance,
                balanceUsedCents = breakdown.balanceUsedCents,
                onChangeMode = onChangeMemberMode,
                onChangeCountryCode = onChangeMemberCountryCode,
                onChangeQuery = onChangeMemberQuery,
                onSubmitLookup = onSubmitMemberLookup,
                onClearMember = onClearMember,
                onSelectCard = onSelectMemberCard,
                onToggleCoupon = onToggleMemberCoupon,
                onToggleBalance = onToggleMemberBalance,
            )

            // 3. 金额明细卡片 (位于就餐方式上方，展示会员卡折扣、优惠券抵扣、会员余额抵扣、应付金额)
            AmountSummaryCard(
                breakdown = breakdown,
                totalCount = totalCount,
            )

            // 4. 就餐方式与桌号卡片
            DiningModeCard(
                diningMode = diningMode,
                tableNumber = tableNumber,
                onChangeDiningMode = onChangeDiningMode,
                onChangeTableNumber = onChangeTableNumber,
            )

            // 5. 支付方式选择卡片
            PaymentMethodCard(
                selectedMethod = paymentMethod,
                onSelectMethod = onChangePaymentMethod,
            )
        }
    }
}

@Composable
private fun AmountSummaryCard(
    breakdown: PayableBreakdown,
    totalCount: Int,
) {
    Surface(
        shape = RoundedCornerShape(MingSokDimens.CardRadius),
        color = MingSokColors.SummaryBlushSurface,
        border = BorderStroke(1.dp, MingSokColors.SummaryBlushBorder),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(MingSokDimens.CardPadding),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                listOf(
                    "会员卡折扣" to "-¥${formatPriceCents(breakdown.cardDiscountCents)}",
                    "优惠券抵扣" to "-¥${formatPriceCents(breakdown.couponDeductionCents)}",
                    "会员余额抵扣" to "-¥${formatPriceCents(breakdown.balanceUsedCents)}",
                ).forEach { (label, value) ->
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color.White.copy(alpha = 0.88f),
                        border = BorderStroke(1.dp, Color(0xFFF5E0DC)),
                        modifier = Modifier.weight(1f),
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp)) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFF7A5E5B),
                            )
                            Text(
                                text = value,
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    fontWeight = FontWeight.SemiBold,
                                    fontFeatureSettings = "tnum",
                                ),
                                color = MingSokColors.CinnabarPrimary,
                            )
                        }
                    }
                }
            }

            HorizontalDivider(color = Color(0xFFF1D5D0))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White)
                            .border(1.dp, Color(0xFFF5E0DC), RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.AccountBalanceWallet,
                            contentDescription = null,
                            tint = MingSokColors.CinnabarPrimary,
                            modifier = Modifier.size(22.dp),
                        )
                    }
                    Column {
                        Text(
                            text = "应付金额",
                            style = MaterialTheme.typography.labelMedium,
                            color = Color(0xFF7A5E5B),
                        )
                        Text(
                            text = "共 $totalCount 件商品 · 原价 ¥${formatPriceCents(breakdown.subtotalCents)}",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xFF8B6F6B),
                        )
                    }
                }

                Text(
                    text = "¥${formatPriceCents(breakdown.payableCents)}",
                    style = MaterialTheme.typography.headlineLarge.copy(
                        fontFeatureSettings = "tnum",
                    ),
                    color = MingSokColors.InkAmount,
                )
            }
        }
    }
}

@Composable
private fun ItemListSection(
    cartItems: List<CartItem>,
    onClearCart: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        shape = RoundedCornerShape(MingSokDimens.CardRadius),
        color = MingSokColors.CardSurface,
        border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
        modifier = modifier.fillMaxWidth(),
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

            LazyColumn(modifier = Modifier.fillMaxWidth()) {
                itemsIndexed(cartItems, key = { _, item -> item.lineId }) { index, item ->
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
                        Text(
                            text = item.name,
                            style = MaterialTheme.typography.titleMedium,
                            color = MingSokColors.InkPrimary,
                            modifier = Modifier.weight(1f),
                        )

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            Text(
                                text = "x${item.quantity}",
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    fontFeatureSettings = "tnum",
                                ),
                                color = MingSokColors.InkMuted,
                            )

                            Text(
                                text = formatPriceCents(item.lineTotalCents),
                                style = MaterialTheme.typography.titleMedium.copy(
                                    fontFeatureSettings = "tnum",
                                ),
                                color = MingSokColors.CinnabarPrimary,
                            )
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
}

@Composable
private fun MemberInfoCard(
    mode: MemberLookupMode,
    countryCode: String,
    query: String,
    memberProfile: MemberProfile?,
    selectedCard: MemberCard?,
    selectedCouponId: String?,
    useMemberBalance: Boolean,
    balanceUsedCents: Long,
    onChangeMode: (MemberLookupMode) -> Unit,
    onChangeCountryCode: (String) -> Unit,
    onChangeQuery: (String) -> Unit,
    onSubmitLookup: () -> Unit,
    onClearMember: () -> Unit,
    onSelectCard: (String) -> Unit,
    onToggleCoupon: (String) -> Unit,
    onToggleBalance: (Boolean) -> Unit,
) {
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
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Outlined.ManageSearch,
                        contentDescription = null,
                        tint = MingSokColors.CinnabarPrimary,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = "1. 会员信息",
                        style = MaterialTheme.typography.titleMedium,
                        color = MingSokColors.InkPrimary,
                    )
                    MemberLookupMode.entries.forEach { tab ->
                        val active = mode == tab
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = if (active) MingSokColors.SummaryBlushSurface else Color(0xFFF1F1F3),
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .clickable { onChangeMode(tab) },
                        ) {
                            Text(
                                text = tab.label,
                                fontSize = 12.sp,
                                fontWeight = if (active) FontWeight.SemiBold else FontWeight.Medium,
                                color = if (active) MingSokColors.CinnabarPrimary else MingSokColors.InkSecondary,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            )
                        }
                    }
                }

                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = Color(0xFFF3F3F5),
                ) {
                    Text(
                        text = if (memberProfile != null) "已识别" else "等待识别",
                        fontSize = 12.sp,
                        color = MingSokColors.InkSecondary,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (mode == MemberLookupMode.PHONE) {
                    OutlinedButton(
                        onClick = {
                            onChangeCountryCode(if (countryCode == "+86") "+852" else "+86")
                        },
                        shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                        modifier = Modifier.height(48.dp),
                    ) {
                        Text(countryCode, color = MingSokColors.InkPrimary)
                    }
                }

                OutlinedTextField(
                    value = query,
                    onValueChange = onChangeQuery,
                    singleLine = true,
                    placeholder = {
                        Text(
                            if (mode == MemberLookupMode.PHONE) "请输入手机号" else "等待扫码枪扫描会员码",
                        )
                    },
                    shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                    modifier = Modifier.weight(1f),
                )

                Button(
                    onClick = onSubmitLookup,
                    enabled = query.isNotBlank(),
                    shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MingSokColors.CinnabarPrimary,
                        contentColor = Color.White,
                    ),
                    modifier = Modifier.height(48.dp),
                ) {
                    Text("精确识别")
                }
            }

            if (memberProfile == null) {
                Surface(
                    shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                    color = Color(0xFFF3F3F5),
                    border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(MingSokDimens.ControlRadius))
                        .clickable { onChangeMode(MemberLookupMode.CODE) },
                ) {
                    Column(
                        modifier = Modifier.padding(vertical = 18.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.QrCodeScanner,
                            contentDescription = null,
                            tint = MingSokColors.CinnabarPrimary,
                            modifier = Modifier.size(28.dp),
                        )
                        Text(
                            text = "扫码识别会员",
                            style = MaterialTheme.typography.titleSmall,
                            color = MingSokColors.InkPrimary,
                        )
                        Text(
                            text = "点击后使用扫码枪扫描会员码",
                            style = MaterialTheme.typography.labelMedium,
                            color = MingSokColors.InkMuted,
                        )
                    }
                }
            } else {
                // 会员基础信息横条
                Surface(
                    shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                    color = Color(0xFFEFEFF1),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(MingSokColors.CinnabarPrimary),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    text = memberProfile.name.take(1),
                                    color = Color.White,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }
                            Column {
                                Text(
                                    text = "${memberProfile.name} ${memberProfile.countryCode} ${memberProfile.maskedPhone}",
                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                                    color = MingSokColors.InkPrimary,
                                )
                                Text(
                                    text = memberProfile.memberTierTitle,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MingSokColors.InkMuted,
                                )
                            }
                        }
                        IconButton(onClick = onClearMember) {
                            Icon(Icons.Outlined.Close, contentDescription = "清除会员")
                        }
                    }
                }

                // 2. 选择会员卡
                Text(
                    text = "2. 选择会员卡 (${memberProfile.cards.size} 张)",
                    style = MaterialTheme.typography.labelLarge,
                    color = MingSokColors.InkPrimary,
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    memberProfile.cards.forEach { card ->
                        val active = selectedCard?.id == card.id
                        Surface(
                            shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                            color = if (active) MingSokColors.SummaryBlushSurface else Color.White,
                            border = BorderStroke(
                                1.dp,
                                if (active) MingSokColors.CinnabarPrimary else MingSokColors.HairlineBorder,
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(MingSokDimens.ControlRadius))
                                .clickable { onSelectCard(card.id) },
                        ) {
                            Column(
                                modifier = Modifier.padding(10.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Text(
                                    text = card.name,
                                    style = MaterialTheme.typography.labelLarge,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    text = "${card.cardTypeLabel} · ${card.tierLabel}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MingSokColors.InkMuted,
                                )
                                Text(
                                    text = "${card.discountLabel}  余额 ${formatPriceCents(card.balanceCents)}",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MingSokColors.CinnabarPrimary,
                                )
                            }
                        }
                    }
                }

                // 3. 优惠券
                Text(
                    text = "3. 优惠券 (${memberProfile.couponTotalCount} 张)",
                    style = MaterialTheme.typography.labelLarge,
                    color = MingSokColors.InkPrimary,
                )
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 150.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    itemsIndexed(memberProfile.coupons, key = { _, c -> c.id }) { _, coupon ->
                        val active = selectedCouponId == coupon.id
                        Surface(
                            shape = RoundedCornerShape(MingSokDimens.ControlRadius),
                            color = if (active) Color(0xFFECECEE) else Color.White,
                            border = BorderStroke(
                                1.dp,
                                if (active) MingSokColors.CinnabarPrimary else MingSokColors.HairlineBorder,
                            ),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(MingSokDimens.ControlRadius))
                                .clickable { onToggleCoupon(coupon.id) },
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = coupon.badgeTitle,
                                    color = MingSokColors.CinnabarPrimary,
                                    fontWeight = FontWeight.Bold,
                                )
                                Column {
                                    Text(coupon.title, style = MaterialTheme.typography.labelLarge)
                                    Text(
                                        text = "${coupon.thresholdLabel} · ${coupon.validityPeriod}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MingSokColors.InkMuted,
                                    )
                                }
                            }
                        }
                    }
                }

                // 4. 会员卡余额支付
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column {
                        Text(
                            text = "4. 会员卡余额支付",
                            style = MaterialTheme.typography.labelLarge,
                            color = MingSokColors.InkPrimary,
                        )
                        Text(
                            text = "可用 ¥${formatPriceCents(selectedCard?.balanceCents ?: 0L)} · 本单使用 ¥${formatPriceCents(balanceUsedCents)}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MingSokColors.InkMuted,
                        )
                    }
                    Switch(
                        checked = useMemberBalance,
                        onCheckedChange = onToggleBalance,
                    )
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
