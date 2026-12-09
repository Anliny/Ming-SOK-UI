package com.mingsok

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.mingsok.model.*
import com.mingsok.ui.screens.CheckoutScreen
import com.mingsok.ui.screens.MenuScreen
import com.mingsok.ui.theme.MingSokTheme

private enum class MingSokDestination(val route: String) {
    CHECKOUT("/pay"),
    MENU("/menu"),
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MingSokTheme {
                MingSokApp()
            }
        }
    }
}

@Composable
fun MingSokApp() {
    var currentScreen by remember { mutableStateOf(MingSokDestination.CHECKOUT) }
    var cartItems by remember { mutableStateOf(MingSokSeedData.initialCart) }
    var diningMode by remember { mutableStateOf(DiningMode.DINE_IN) }
    var tableNumber by remember { mutableStateOf("") }
    var paymentMethod by remember { mutableStateOf(PaymentMethod.MOBILE) }
    var memberLookupMode by remember { mutableStateOf(MemberLookupMode.PHONE) }
    var memberCountryCode by remember { mutableStateOf("+86") }
    var memberQuery by remember { mutableStateOf("") }
    var memberProfile by remember { mutableStateOf<MemberProfile?>(null) }
    var selectedCardId by remember { mutableStateOf<String?>(null) }
    var selectedCouponId by remember { mutableStateOf<String?>(null) }
    var useMemberBalance by remember { mutableStateOf(false) }
    var pickupDialogCode by remember { mutableStateOf<String?>(null) }

    Column(modifier = Modifier.fillMaxSize()) {
        when (currentScreen) {
            MingSokDestination.CHECKOUT -> {
                CheckoutScreen(
                    cartItems = cartItems,
                    diningMode = diningMode,
                    tableNumber = tableNumber,
                    paymentMethod = paymentMethod,
                    memberLookupMode = memberLookupMode,
                    memberCountryCode = memberCountryCode,
                    memberQuery = memberQuery,
                    memberProfile = memberProfile,
                    selectedCardId = selectedCardId,
                    selectedCouponId = selectedCouponId,
                    useMemberBalance = useMemberBalance,
                    onChangeMemberMode = { memberLookupMode = it },
                    onChangeMemberCountryCode = { memberCountryCode = it },
                    onChangeMemberQuery = { memberQuery = it },
                    onSubmitMemberLookup = {
                        val trimmed = memberQuery.trim()
                        if (trimmed.isNotEmpty()) {
                            val demo = MingSokSeedData.demoMember
                            val digits = trimmed.filter { it.isDigit() }
                            memberProfile = if (memberLookupMode == MemberLookupMode.PHONE && digits.length >= 7) {
                                demo.copy(
                                    countryCode = memberCountryCode,
                                    rawPhone = digits,
                                    maskedPhone = maskPhoneNumber(digits),
                                )
                            } else {
                                demo
                            }
                            selectedCardId = demo.cards.firstOrNull()?.id
                            selectedCouponId = null
                            useMemberBalance = false
                        }
                    },
                    onClearMember = {
                        memberProfile = null
                        selectedCardId = null
                        selectedCouponId = null
                        useMemberBalance = false
                    },
                    onSelectMemberCard = { selectedCardId = it },
                    onToggleMemberCoupon = { couponId ->
                        selectedCouponId = if (selectedCouponId == couponId) null else couponId
                    },
                    onToggleMemberBalance = { useMemberBalance = it },
                    onChangeDiningMode = { diningMode = it },
                    onChangeTableNumber = { tableNumber = it },
                    onChangePaymentMethod = { paymentMethod = it },
                    onClearCart = { cartItems = emptyList() },
                    onContinueOrdering = { currentScreen = MingSokDestination.MENU },
                    onProceedToPay = {
                        pickupDialogCode = "M048"
                    },
                )
            }

            MingSokDestination.MENU -> {
                MenuScreen(
                    cartCount = cartItems.sumOf { it.quantity },
                    totalCents = cartItems.sumOf { it.lineTotalCents },
                    onAddDish = { dish ->
                        val existing = cartItems.indexOfFirst { it.menuId == dish.id && it.subItems.isEmpty() }
                        cartItems = if (existing >= 0) {
                            cartItems.mapIndexed { idx, item ->
                                if (idx == existing) item.copy(quantity = item.quantity + 1) else item
                            }
                        } else {
                            cartItems + CartItem(
                                lineId = "${dish.id}-${System.currentTimeMillis()}",
                                menuId = dish.id,
                                name = dish.name,
                                category = dish.category,
                                quantity = 1,
                                basePriceCents = dish.basePriceCents,
                            )
                        }
                    },
                    onGoToCheckout = { currentScreen = MingSokDestination.CHECKOUT },
                )
            }
        }
    }

    pickupDialogCode?.let { code ->
        AlertDialog(
            onDismissRequest = { pickupDialogCode = null },
            title = { Text("支付成功 · 取餐号 $code") },
            text = {
                Text("Ming SOK 后厨制作中，请留意叫号。")
            },
            confirmButton = {
                Button(
                    onClick = {
                        pickupDialogCode = null
                        cartItems = emptyList()
                    },
                ) {
                    Text("完成")
                }
            },
        )
    }
}
