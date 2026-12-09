package com.mingsok.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.mingsok.model.MenuItem
import com.mingsok.model.MingSokSeedData
import com.mingsok.model.formatPriceCents
import com.mingsok.ui.theme.MingSokColors

@Composable
fun MenuScreen(
    cartCount: Int,
    totalCents: Long,
    onAddDish: (MenuItem) -> Unit,
    onGoToCheckout: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val categories = listOf("全部", "招牌套餐", "主食汉堡", "汤品小食", "甜品饮品")
    var selectedCategory by remember { mutableStateOf("全部") }

    val filteredDishes = remember(selectedCategory) {
        if (selectedCategory == "全部") {
            MingSokSeedData.menuCatalog
        } else {
            MingSokSeedData.menuCatalog.filter { it.category == selectedCategory }
        }
    }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = MingSokColors.CanvasBackground,
        bottomBar = {
            Surface(
                color = MingSokColors.CardSurface,
                border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
            ) {
                Button(
                    onClick = onGoToCheckout,
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MingSokColors.InkPrimary,
                        contentColor = Color.White,
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 16.dp, vertical = 12.dp)
                        .height(48.dp),
                ) {
                    Text(
                        text = "去结算 · 共 $cartCount 件商品 · ¥${formatPriceCents(totalCents)}",
                        fontWeight = FontWeight.SemiBold,
                    )
                }
            }
        },
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = "点餐菜单",
                style = MaterialTheme.typography.titleLarge,
                color = MingSokColors.InkPrimary,
            )

            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(categories) { category ->
                    val selected = category == selectedCategory
                    FilterChip(
                        selected = selected,
                        onClick = { selectedCategory = category },
                        label = { Text(category) },
                    )
                }
            }

            LazyVerticalGrid(
                columns = GridCells.Adaptive(minSize = 220.dp),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
                modifier = Modifier.weight(1f),
            ) {
                items(filteredDishes, key = { it.id }) { dish ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MingSokColors.CardSurface,
                        border = BorderStroke(1.dp, MingSokColors.HairlineBorder),
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text(
                                text = dish.category,
                                style = MaterialTheme.typography.labelMedium,
                                color = MingSokColors.InkMuted,
                            )
                            Text(
                                text = dish.name,
                                style = MaterialTheme.typography.titleMedium,
                                color = MingSokColors.InkPrimary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = dish.description,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MingSokColors.InkSecondary,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = "¥${formatPriceCents(dish.basePriceCents)}",
                                    style = MaterialTheme.typography.titleMedium.copy(
                                        fontFeatureSettings = "tnum",
                                    ),
                                    color = MingSokColors.InkPrimary,
                                )
                                FilledIconButton(
                                    onClick = { onAddDish(dish) },
                                    colors = IconButtonDefaults.filledIconButtonColors(
                                        containerColor = MingSokColors.CinnabarPrimary,
                                        contentColor = Color.White,
                                    ),
                                    modifier = Modifier.size(36.dp),
                                ) {
                                    Icon(Icons.Rounded.Add, contentDescription = "加入 ${dish.name}")
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
