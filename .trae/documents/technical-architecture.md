## 1. 架构设计

```mermaid
graph TD
    A["Electron 桌面应用容器"] --> B["React 前端应用层"]
    B --> C["UI 组件层"]
    B --> D["状态管理层 (Zustand)"]
    B --> E["路由层 (React Router)"]
    C --> F["业务组件"]
    C --> G["通用组件"]
    D --> H["数据 Mock 层"]
    D --> I["业务逻辑层"]
    H --> J["本地数据存储"]
    E --> K["页面路由"]
    K --> L["实时数据看板页"]
    K --> M["补货计划页"]
    K --> N["促销管理页"]
    K --> O["收银交易页"]
    K --> P["员工排班页"]
    K --> Q["统计分析页"]
    
    style A fill:#1E3A5F,color:#fff
    style B fill:#10B981,color:#fff
    style C fill:#3B82F6,color:#fff
    style D fill:#8B5CF6,color:#fff
```

## 2. 技术描述

- **前端框架**：React@18.2 + TypeScript@5.4
- **构建工具**：Vite@5.2
- **样式方案**：TailwindCSS@3.4
- **状态管理**：Zustand@4.5
- **路由管理**：react-router-dom@6.22
- **图表库**：recharts@2.12（数据可视化）
- **图标库**：lucide-react@0.363
- **PDF导出**：jspdf@2.5 + html2canvas@1.4
- **UI组件**：自定义组件库（基于TailwindCSS）
- **桌面容器**：Electron@29（后续集成，当前以Web形式开发）
- **数据方案**：前端Mock数据 + LocalStorage持久化
- **代码规范**：ESLint + Prettier

## 3. 目录结构

```
├── src/
│   ├── components/          # 通用组件
│   │   ├── ui/             # 基础UI组件（按钮、输入框、模态框等）
│   │   ├── layout/         # 布局组件（侧边栏、顶部栏等）
│   │   └── charts/         # 图表组件
│   ├── pages/              # 页面组件
│   │   ├── Dashboard/      # 实时数据看板
│   │   ├── Replenishment/  # 补货计划
│   │   ├── Promotion/      # 促销管理
│   │   ├── Cashier/        # 收银交易
│   │   ├── Scheduling/     # 员工排班
│   │   └── Analytics/      # 统计分析
│   ├── store/              # Zustand状态管理
│   │   ├── index.ts
│   │   ├── dashboardStore.ts
│   │   ├── replenishmentStore.ts
│   │   ├── promotionStore.ts
│   │   ├── cashierStore.ts
│   │   ├── schedulingStore.ts
│   │   └── analyticsStore.ts
│   ├── mock/               # Mock数据
│   │   ├── index.ts
│   │   ├── products.ts
│   │   ├── stores.ts
│   │   ├── employees.ts
│   │   ├── transactions.ts
│   │   └── promotions.ts
│   ├── types/              # TypeScript类型定义
│   │   ├── index.ts
│   │   ├── product.ts
│   │   ├── store.ts
│   │   ├── employee.ts
│   │   ├── transaction.ts
│   │   └── promotion.ts
│   ├── utils/              # 工具函数
│   │   ├── format.ts       # 格式化工具
│   │   ├── calculator.ts   # 计算工具（优惠、库存等）
│   │   └── pdf.ts          # PDF导出工具
│   ├── hooks/              # 自定义Hooks
│   │   ├── useRealtime.ts  # 实时数据更新Hook
│   │   └── useToast.ts     # 通知Hook
│   ├── App.tsx             # 根组件
│   ├── main.tsx            # 入口文件
│   └── index.css           # 全局样式
├── public/                 # 静态资源
├── .trae/
│   └── documents/          # 项目文档
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## 4. 路由定义

| 路由 | 页面名称 | 模块 |
|------|----------|------|
| /dashboard | 实时数据看板 | 首页默认页面 |
| /replenishment | 补货计划列表 | 补货计划模块 |
| /replenishment/approval | 补货审批 | 补货计划模块 |
| /replenishment/warehouse | 库房确认 | 补货计划模块 |
| /promotion | 促销活动列表 | 促销管理模块 |
| /promotion/create | 创建促销活动 | 促销管理模块 |
| /promotion/analysis | 促销效果分析 | 促销管理模块 |
| /cashier | 收银交易 | 收银模块 |
| /cashier/records | 交易记录 | 收银模块 |
| /scheduling | 排班日历 | 员工排班模块 |
| /scheduling/swap | 调班申请 | 员工排班模块 |
| /analytics/reports | 经营报表 | 统计分析模块 |
| /analytics/heatmap | 热力图展示 | 统计分析模块 |

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    STORE ||--o{ PRODUCT : contains
    STORE ||--o{ EMPLOYEE : has
    STORE ||--o{ TRANSACTION : generates
    PRODUCT ||--o{ INVENTORY : has
    PRODUCT ||--o{ PROMOTION_PRODUCT : participates
    PROMOTION ||--o{ PROMOTION_PRODUCT : includes
    EMPLOYEE ||--o{ SCHEDULE : has
    TRANSACTION ||--|{ TRANSACTION_ITEM : contains
    REPLENISHMENT_PLAN ||--|{ REPLENISHMENT_ITEM : includes
    
    STORE {
        string id PK
        string name
        string address
        string manager
        number area
    }
    
    PRODUCT {
        string id PK
        string name
        string category
        string barcode
        number price
        number cost
        number safetyStock
    }
    
    INVENTORY {
        string id PK
        string productId FK
        string storeId FK
        number quantity
        date lastRestock
    }
    
    EMPLOYEE {
        string id PK
        string name
        string role
        string storeId FK
        string phone
    }
    
    SCHEDULE {
        string id PK
        string employeeId FK
        date date
        string shift
        string status
    }
    
    TRANSACTION {
        string id PK
        string storeId FK
        string cashierId FK
        datetime timestamp
        number totalAmount
        number discountAmount
        string paymentMethod
        string status
    }
    
    TRANSACTION_ITEM {
        string id PK
        string transactionId FK
        string productId FK
        number quantity
        number unitPrice
        number discount
    }
    
    PROMOTION {
        string id PK
        string name
        string type
        string rule
        date startDate
        date endDate
        number minDiscountRate
        string status
    }
    
    PROMOTION_PRODUCT {
        string id PK
        string promotionId FK
        string productId FK
    }
    
    REPLENISHMENT_PLAN {
        string id PK
        string storeId FK
        date generateDate
        string status
        string approverId
        date approvalDate
        string approvalOpinion
    }
    
    REPLENISHMENT_ITEM {
        string id PK
        string planId FK
        string productId FK
        number suggestQuantity
        number approvedQuantity
        number actualQuantity
    }
```

### 5.2 核心业务规则

1. **补货计划生成规则**
   - 基于商品近30天销量预测
   - 考虑季节性波动系数（1.0-1.5）
   - 叠加促销档期增量（1.2-2.0）
   - 计算公式：建议补货量 = 预测销量 × 季节系数 × 促销系数 - 当前库存 + 安全库存

2. **促销优惠计算规则**
   - 满减：满X元减Y元，可叠加（最多3次）
   - 折扣：按比例折扣，最低折扣率不低于30%
   - 捆绑销售：A+B组合价X元
   - 会员等级叠加：银卡95折、金卡9折、钻石卡85折
   - 校验规则：最终折扣率 ≥ 最低折扣率配置

3. **库存预警规则**
   - 当库存数量 < 安全库存时触发预警
   - 预警级别：黄色（库存<安全库存×0.8）、红色（库存<安全库存×0.5）
   - 收银交易完成后自动更新库存并检查预警

4. **智能排班规则**
   - 基于历史客流预测（按小时粒度）
   - 早班（7:00-15:00）：客流高峰前配置充足人手
   - 中班（12:00-20:00）：覆盖午晚高峰
   - 晚班（15:00-23:00）：覆盖晚间客流
   - 每个时段人数 = 预测客流 ÷ 人均服务效率（20人/小时）

## 6. 状态管理设计

### 6.1 实时数据看板 Store
- `realtimeSales`: 实时销售流水（每5秒更新）
- `inventoryOverview`: 库存概览数据
- `employeeStatus`: 员工在岗状态
- `alerts`: 系统预警列表

### 6.2 补货计划 Store
- `replenishmentPlans`: 补货计划列表
- `currentPlan`: 当前查看的计划详情
- `approvalHistory`: 审批历史记录
- `filterParams`: 筛选参数

### 6.3 促销管理 Store
- `promotions`: 促销活动列表
- `currentPromotion`: 当前编辑的促销活动
- `promotionRules`: 促销规则模板
- `effectData`: 促销效果数据

### 6.4 收银交易 Store
- `cartItems`: 当前购物车商品
- `currentTransaction`: 当前交易
- `memberInfo`: 当前会员信息
- `transactionRecords`: 交易记录列表

### 6.5 员工排班 Store
- `schedules`: 排班数据
- `swapRequests`: 调班申请列表
- `passengerForecast`: 客流预测数据
- `employees`: 员工列表

### 6.6 统计分析 Store
- `salesStatistics`: 销售统计数据
- `inventoryTurnover`: 库存周转数据
- `heatmapData`: 热力图数据
- `reportData`: 报告数据

## 7. 核心组件设计

### 7.1 通用组件
- `DataCard`: 数据卡片，展示关键指标，支持数字滚动动画
- `StatCard`: 统计卡片，含图表
- `StatusBadge`: 状态标签，不同状态不同颜色
- `DataTable`: 数据表格，支持排序、筛选、分页
- `Modal`: 模态框组件
- `Button`: 按钮组件（主按钮、次按钮、危险按钮）
- `Input`: 输入框组件
- `Select`: 下拉选择组件
- `DatePicker`: 日期选择组件
- `Toast`: 通知提示组件

### 7.2 业务组件
- `SalesTrendChart`: 销售趋势折线图
- `InventoryAlertList`: 库存预警列表
- `ReplenishmentApprovalFlow`: 补货审批流程组件
- `PromotionRuleBuilder`: 促销规则构建器
- `CashierCart`: 收银购物车组件
- `ScheduleCalendar`: 排班日历组件
- `HeatmapFloorPlan`: 门店平面图热力图组件
- `PdfReportGenerator`: PDF报告生成器

## 8. 性能优化策略

1. **数据更新优化**
   - 实时数据采用增量更新，避免全量刷新
   - 使用 React.memo 优化列表渲染
   - 大数据表格采用虚拟滚动

2. **状态更新优化**
   - Zustand 使用 selector 避免不必要的重渲染
   - 复杂计算使用 useMemo 缓存

3. **图表优化**
   - 大数据量图表采用采样渲染
   - 图表动画按需开启

4. **资源加载**
   - 路由级代码分割
   - 图标按需导入

## 9. 安全考虑

1. **数据安全**
   - 敏感数据（员工电话、身份证号）脱敏显示
   - 本地存储数据加密
   - 操作日志记录所有关键操作

2. **权限控制**
   - 基于角色的路由访问控制
   - 按钮级权限控制
   - 审批流程权限校验

3. **输入验证**
   - 所有用户输入进行XSS防护
   - 数值输入范围校验
   - 日期范围合法性校验
