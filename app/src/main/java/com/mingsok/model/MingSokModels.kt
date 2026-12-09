package com.mingsok.model

enum class DiningMode(val label: String) {
    DINE_IN("堂食"),
    TAKEAWAY("外带"),
}

enum class PaymentMethod(val label: String, val subtitle: String) {
    MOBILE("移动支付", "微信、支付宝"),
}

enum class MemberLookupMode(val label: String) {
    PHONE("手机号"),
    CODE("会员码"),
}

data class MemberCard(
    val id: String,
    val name: String,
    val cardTypeLabel: String,
    val tierLabel: String,
    val isEnterprise: Boolean,
    val discountRate: Double,
    val discountLabel: String,
    val balanceCents: Long,
    val points: Int? = null,
    val validityLabel: String? = null,
)

data class MemberCoupon(
    val id: String,
    val badgeTitle: String,
    val badgeSubtitle: String,
    val title: String,
    val thresholdLabel: String,
    val validityPeriod: String,
    val deductionCents: Long = 0L,
)

data class MemberProfile(
    val id: String,
    val name: String,
    val countryCode: String,
    val rawPhone: String,
    val maskedPhone: String,
    val memberTierTitle: String,
    val cards: List<MemberCard>,
    val couponTotalCount: Int,
    val coupons: List<MemberCoupon>,
)

data class OrderSubItem(
    val id: String,
    val name: String,
    val options: List<String> = emptyList(),
    val quantity: Int = 1,
    val unitPriceCents: Long = 0L,
)

data class CartItem(
    val lineId: String,
    val menuId: String,
    val name: String,
    val category: String,
    val quantity: Int,
    val basePriceCents: Long,
    val subItems: List<OrderSubItem> = emptyList(),
    val note: String = "",
) {
    val unitPriceCents: Long
        get() = basePriceCents + subItems.sumOf { it.unitPriceCents * it.quantity }

    val lineTotalCents: Long
        get() = unitPriceCents * quantity
}

data class MenuItem(
    val id: String,
    val name: String,
    val category: String,
    val description: String,
    val basePriceCents: Long,
)

fun formatPriceCents(cents: Long): String {
    val safeCents = cents.coerceAtLeast(0L)
    val yuan = safeCents / 100L
    val fen = safeCents % 100L
    return "$yuan.${fen.toString().padStart(2, '0')}"
}

fun maskPhoneNumber(phone: String): String {
    val digits = phone.filter { it.isDigit() }
    return if (digits.length >= 7) {
        "${digits.take(3)}****${digits.takeLast(4)}"
    } else {
        digits
    }
}

data class PayableBreakdown(
    val subtotalCents: Long,
    val cardDiscountCents: Long,
    val couponDeductionCents: Long,
    val balanceUsedCents: Long,
    val payableCents: Long,
)

fun calculatePayableCents(
    subtotalCents: Long,
    selectedCard: MemberCard?,
    selectedCoupon: MemberCoupon?,
    useMemberBalance: Boolean,
): PayableBreakdown {
    val safeSubtotal = subtotalCents.coerceAtLeast(0L)
    if (selectedCard == null) {
        return PayableBreakdown(
            subtotalCents = safeSubtotal,
            cardDiscountCents = 0L,
            couponDeductionCents = 0L,
            balanceUsedCents = 0L,
            payableCents = safeSubtotal,
        )
    }
    val afterDiscount = Math.round(safeSubtotal * selectedCard.discountRate)
    val cardDiscount = (safeSubtotal - afterDiscount).coerceAtLeast(0L)
    val couponDeduction = (selectedCoupon?.deductionCents ?: 0L).coerceIn(0L, afterDiscount)
    val afterCoupon = (afterDiscount - couponDeduction).coerceAtLeast(0L)
    val balanceUsed = if (useMemberBalance) minOf(afterCoupon, selectedCard.balanceCents.coerceAtLeast(0L)) else 0L
    val finalPayable = (afterCoupon - balanceUsed).coerceAtLeast(0L)
    return PayableBreakdown(
        subtotalCents = safeSubtotal,
        cardDiscountCents = cardDiscount,
        couponDeductionCents = couponDeduction,
        balanceUsedCents = balanceUsed,
        payableCents = finalPayable,
    )
}

object MingSokSeedData {
    val demoMember = MemberProfile(
        id = "member-zhuo-0054",
        name = "卓代丰",
        countryCode = "+86",
        rawPhone = "16602330054",
        maskedPhone = "166****0054",
        memberTierTitle = "会员卡会员",
        cards = listOf(
            MemberCard(
                id = "card-personal-1",
                name = "个人专享卡1",
                cardTypeLabel = "个人卡",
                tierLabel = "V3 玫瑰红",
                isEnterprise = false,
                discountRate = 0.8,
                discountLabel = "8折",
                balanceCents = 1L,
                points = 194,
            ),
            MemberCard(
                id = "card-enterprise-tencent",
                name = "腾讯科技会员卡",
                cardTypeLabel = "企业卡",
                tierLabel = "v4 耀黑",
                isEnterprise = true,
                discountRate = 0.5,
                discountLabel = "5折",
                balanceCents = 96759L,
                validityLabel = "2026-11-17 - 2029-05-31",
            ),
        ),
        couponTotalCount = 82,
        coupons = listOf(
            MemberCoupon("coupon-1", "兑换", "兑换券", "兑换券", "无门槛", "2026-11-17 至 2026-12-17"),
            MemberCoupon("coupon-2", "兑换", "兑换券", "兑换券", "无门槛", "2026-11-17 至 2026-12-17"),
            MemberCoupon("coupon-3", "兑换", "兑换券", "兑换券", "无门槛", "2026-11-17 至 2026-12-17"),
        ),
    )

    val initialCart: List<CartItem> = listOf(
        CartItem(
            lineId = "seed-beef-burger",
            menuId = "beef-burger",
            name = "牛肉堡",
            category = "主食汉堡",
            quantity = 1,
            basePriceCents = 100L,
        ),
        CartItem(
            lineId = "seed-steak-combo-1",
            menuId = "steak-combo",
            name = "香煎牛排套餐",
            category = "招牌套餐",
            quantity = 1,
            basePriceCents = 10800L,
            subItems = listOf(
                OrderSubItem("steak", "牛排", listOf("微微辣", "少盐", "不加"), 1, 0L),
                OrderSubItem("mushroom-soup", "奶油蘑菇汤", emptyList(), 1, 0L),
                OrderSubItem("tiramisu", "提拉米苏", emptyList(), 1, 0L),
                OrderSubItem("berry-smoothie", "莓果冰沙", listOf("多冰"), 1, 10L),
            ),
        ),
        CartItem(
            lineId = "seed-steak-combo-2",
            menuId = "steak-combo",
            name = "香煎牛排套餐",
            category = "招牌套餐",
            quantity = 1,
            basePriceCents = 10800L,
            subItems = listOf(
                OrderSubItem("steak", "牛排", listOf("微微辣", "少盐", "不加"), 1, 0L),
                OrderSubItem("borscht", "罗宋汤", listOf("少盐", "不加", "微微辣"), 1, 0L),
                OrderSubItem("tiramisu", "提拉米苏", emptyList(), 1, 0L),
                OrderSubItem("berry-smoothie", "莓果冰沙", listOf("多冰"), 1, 10L),
                OrderSubItem("sticker", "贴纸", emptyList(), 1, 2L),
            ),
        ),
    )

    val menuCatalog: List<MenuItem> = listOf(
        MenuItem("steak-combo", "香煎牛排套餐", "招牌套餐", "谷饲西冷牛排配例汤、提拉米苏及现打饮品。", 10800L),
        MenuItem("beef-burger", "牛肉堡", "主食汉堡", "现煎厚切手打牛肉饼搭配切达芝士与焦糖洋葱。", 100L),
        MenuItem("angus-rice", "黑椒安格斯牛排饭", "招牌套餐", "炙烤谷饲牛排切片铺于香米之上，搭配温泉蛋。", 4600L),
        MenuItem("double-burger", "双层芝士和牛肉堡", "主食汉堡", "双倍厚实和牛饼配烟熏培根与布里欧修面包胚。", 3800L),
        MenuItem("mushroom-soup", "奶油蘑菇汤", "汤品小食", "鲜口蘑与淡奶油慢火熬煮，搭配酥脆法棍片。", 1800L),
        MenuItem("borscht-soup", "经典红烩罗宋汤", "汤品小食", "慢炖牛腩与番茄洋葱熬出酸甜醇厚汤底。", 1800L),
        MenuItem("truffle-fries", "黑松露帕玛森薯条", "汤品小食", "现炸粗切薯条裹以黑松露油与帕玛森干酪。", 2200L),
        MenuItem("tiramisu", "经典意式提拉米苏", "甜品饮品", "马斯卡彭慕斯浸润现萃意式浓缩与可可粉。", 2400L),
        MenuItem("berry-smoothie", "鲜果莓果冰沙", "甜品饮品", "草莓、蓝莓与树莓现打冰沙，酸甜清爽解腻。", 1900L),
    )
}
