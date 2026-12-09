import { CartItem, MenuCategory, MenuItemDefinition } from '../types/order';

export const MENU_CATEGORIES: MenuCategory[] = [
  '全部',
  '招牌套餐',
  '主食汉堡',
  '汤品小食',
  '甜品饮品',
];

export const INITIAL_CART_ITEMS: CartItem[] = [
  {
    lineId: 'seed-beef-burger',
    menuId: 'beef-burger',
    name: '牛肉堡',
    category: '主食汉堡',
    quantity: 1,
    basePriceCents: 100, // ¥1.00
    subItems: [],
  },
  {
    lineId: 'seed-steak-combo-1',
    menuId: 'steak-combo',
    name: '香煎牛排套餐',
    category: '招牌套餐',
    quantity: 1,
    basePriceCents: 10800, // ¥108.00 + ¥0.10 = ¥108.10
    subItems: [
      {
        id: 'steak-main',
        name: '牛排',
        options: ['微微辣', '少盐', '不加'],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'mushroom-soup',
        name: '奶油蘑菇汤',
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'tiramisu',
        name: '提拉米苏',
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'berry-smoothie',
        name: '莓果冰沙',
        options: ['多冰'],
        quantity: 1,
        unitPriceCents: 10,
      },
    ],
  },
  {
    lineId: 'seed-steak-combo-2',
    menuId: 'steak-combo',
    name: '香煎牛排套餐',
    category: '招牌套餐',
    quantity: 1,
    basePriceCents: 10800, // ¥108.00 + ¥0.10 + ¥0.02 = ¥108.12
    subItems: [
      {
        id: 'steak-main',
        name: '牛排',
        options: ['微微辣', '少盐', '不加'],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'borscht-soup',
        name: '罗宋汤',
        options: ['少盐', '不加', '微微辣'],
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'tiramisu',
        name: '提拉米苏',
        quantity: 1,
        unitPriceCents: 0,
      },
      {
        id: 'berry-smoothie',
        name: '莓果冰沙',
        options: ['多冰'],
        quantity: 1,
        unitPriceCents: 10,
      },
      {
        id: 'sticker-addon',
        name: '贴纸',
        quantity: 1,
        unitPriceCents: 2,
      },
    ],
  },
];

export const MENU_CATALOG: MenuItemDefinition[] = [
  {
    id: 'steak-combo',
    name: '香煎牛排套餐',
    category: '招牌套餐',
    description: '谷饲西冷牛排配例汤、提拉米苏及现打饮品，支持口味与配餐定制。',
    basePriceCents: 10800,
    visualTone: 'steak',
    optionGroups: [
      {
        id: 'steak-seasoning',
        title: '主菜 · 牛排口味',
        required: true,
        defaultChoiceIds: ['mild-spicy-less-salt'],
        choices: [
          {
            id: 'mild-spicy-less-salt',
            label: '牛排（微微辣 / 少盐 / 不加）',
            extraCents: 0,
            options: ['微微辣', '少盐', '不加'],
          },
          {
            id: 'black-pepper',
            label: '牛排（黑椒汁 / 正常盐）',
            extraCents: 0,
            options: ['黑椒汁', '正常盐'],
          },
          {
            id: 'sea-salt-original',
            label: '牛排（海盐原味 / 少盐）',
            extraCents: 0,
            options: ['海盐原味', '少盐'],
          },
        ],
      },
      {
        id: 'soup-choice',
        title: '例汤二选一',
        required: true,
        defaultChoiceIds: ['mushroom-soup'],
        choices: [
          {
            id: 'mushroom-soup',
            label: '奶油蘑菇汤',
            extraCents: 0,
          },
          {
            id: 'borscht-soup',
            label: '罗宋汤（少盐 / 不加 / 微微辣）',
            extraCents: 0,
            options: ['少盐', '不加', '微微辣'],
          },
        ],
      },
      {
        id: 'dessert-choice',
        title: '甜品搭配',
        required: true,
        defaultChoiceIds: ['tiramisu'],
        choices: [
          {
            id: 'tiramisu',
            label: '提拉米苏',
            extraCents: 0,
          },
          {
            id: 'basque-cake',
            label: '焦糖巴斯克蛋糕',
            extraCents: 400,
          },
        ],
      },
      {
        id: 'drink-choice',
        title: '随餐饮品',
        required: true,
        defaultChoiceIds: ['berry-smoothie-more-ice'],
        choices: [
          {
            id: 'berry-smoothie-more-ice',
            label: '莓果冰沙（多冰）',
            extraCents: 10,
            options: ['多冰'],
          },
          {
            id: 'berry-smoothie-less-ice',
            label: '莓果冰沙（少冰）',
            extraCents: 10,
            options: ['少冰'],
          },
          {
            id: 'lemon-tea',
            label: '手打鸭屎香柠檬茶（少糖）',
            extraCents: 0,
            options: ['少糖'],
          },
        ],
      },
      {
        id: 'combo-addons',
        title: '加购小物（可选）',
        required: false,
        multiSelect: true,
        defaultChoiceIds: [],
        choices: [
          {
            id: 'sticker-addon',
            label: 'Ming 限定主题贴纸',
            extraCents: 2,
          },
        ],
      },
    ],
  },
  {
    id: 'beef-burger',
    name: '牛肉堡',
    category: '主食汉堡',
    description: '现煎厚切手打牛肉饼搭配切达芝士与焦糖洋葱，门店特惠单品。',
    basePriceCents: 100,
    visualTone: 'burger',
    optionGroups: [
      {
        id: 'burger-sauce',
        title: '酱料与配菜',
        required: true,
        defaultChoiceIds: ['classic-burger'],
        choices: [
          {
            id: 'classic-burger',
            label: '招牌经典口味',
            extraCents: 0,
          },
          {
            id: 'no-onion',
            label: '免洋葱 / 少酱',
            extraCents: 0,
            options: ['免洋葱', '少酱'],
          },
        ],
      },
    ],
  },
  {
    id: 'angus-rice-bowl',
    name: '黑椒安格斯牛排饭',
    category: '招牌套餐',
    description: '炙烤谷饲牛排切片铺于香米之上，搭配温泉蛋与现磨黑椒汁。',
    basePriceCents: 4600,
    visualTone: 'steak',
    optionGroups: [
      {
        id: 'rice-size',
        title: '主食分量',
        required: true,
        defaultChoiceIds: ['regular-rice'],
        choices: [
          { id: 'regular-rice', label: '标准米饭', extraCents: 0 },
          { id: 'more-rice', label: '加饭', extraCents: 200 },
        ],
      },
    ],
  },
  {
    id: 'double-cheese-burger',
    name: '双层芝士和牛肉堡',
    category: '主食汉堡',
    description: '双倍厚实和牛饼配烟熏培根与布里欧修面包胚。',
    basePriceCents: 3800,
    visualTone: 'burger',
  },
  {
    id: 'mushroom-soup-single',
    name: '奶油蘑菇汤',
    category: '汤品小食',
    description: '鲜口蘑与淡奶油慢火熬煮，搭配酥脆蒜香法棍片。',
    basePriceCents: 1800,
    visualTone: 'soup',
  },
  {
    id: 'borscht-soup-single',
    name: '经典红烩罗宋汤',
    category: '汤品小食',
    description: '慢炖牛腩与番茄洋葱熬出酸甜醇厚汤底，支持减盐减辣。',
    basePriceCents: 1800,
    visualTone: 'soup',
  },
  {
    id: 'truffle-fries',
    name: '黑松露帕玛森薯条',
    category: '汤品小食',
    description: '现炸粗切薯条裹以黑松露油与现刨帕玛森干酪。',
    basePriceCents: 2200,
    visualTone: 'side',
  },
  {
    id: 'tiramisu-single',
    name: '经典意式提拉米苏',
    category: '甜品饮品',
    description: '马斯卡彭慕斯浸润现萃意式浓缩与可可粉，入口绵密。',
    basePriceCents: 2400,
    visualTone: 'dessert',
  },
  {
    id: 'berry-smoothie-single',
    name: '鲜果莓果冰沙',
    category: '甜品饮品',
    description: '草莓、蓝莓与树莓现打冰沙，酸甜清爽解腻。',
    basePriceCents: 1900,
    visualTone: 'drink',
    optionGroups: [
      {
        id: 'ice-level',
        title: '冰度选择',
        required: true,
        defaultChoiceIds: ['more-ice'],
        choices: [
          { id: 'more-ice', label: '多冰', extraCents: 0, options: ['多冰'] },
          { id: 'less-ice', label: '少冰', extraCents: 0, options: ['少冰'] },
        ],
      },
    ],
  },
];
