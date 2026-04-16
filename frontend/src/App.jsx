import { useEffect, useMemo, useState } from 'react';

const API_BASE = '';
const skuOptions = [
  'PowerEdge Server CPU',
  'GPU Module',
  'Helium-Dependent Memory Chip',
  'Aluminum Chassis Component',
  'Tungsten Precision Component',
];

const menuItems = [
  { key: 'overview', label: 'Overview', icon: '⌂' },
  { key: 'bom', label: 'Bill of Materials', icon: '📦' },
  { key: 'geography', label: 'Geography and Vendors', icon: '🌍' },
  { key: 'global-logistics', label: 'Global Logistics', icon: '🌐' },
  { key: 'logistics', label: 'Logistics Planner', icon: '🚚' },
  { key: 'shock', label: 'Geopolitical Shock', icon: '⚡' },
  { key: 'scenario', label: 'Scenario Planner', icon: '📈' },
];

const componentRiskRows = [
  { component: 'Intel Core Ultra', trend: 'down', tariff: '34%', trigger: 'D9' },
  { component: 'OLED Display Panel', trend: 'down', tariff: '25%', trigger: 'D10' },
  { component: '32 GB LPDDR5', trend: 'flat', tariff: '22%', trigger: 'D13' },
  { component: '86 Wh Battery', trend: 'up', tariff: '145%', trigger: 'D7' },
  { component: '1 TB NVMe', trend: 'down', tariff: '10%', trigger: 'D14' },
  { component: 'Wi-Fi 7 Module', trend: 'flat', tariff: '34%', trigger: 'D13' },
];

const tariffExposures = [
  { label: 'Intel Core', value: 34 },
  { label: 'OLED Display', value: 25 },
  { label: '32 GB', value: 22 },
  { label: '86 Wh', value: 145 },
  { label: '1 TB', value: 10 },
  { label: 'Wi-Fi 7', value: 34 },
];

const geoDistribution = [
  { label: 'Taiwan', value: 2 },
  { label: 'South Korea', value: 2 },
  { label: 'China', value: 1 },
  { label: 'Thailand', value: 1 },
];

const geographyComponents = [
  'Intel Core Ultra 9 CPU',
  'OLED Display Panel',
  '32 GB LPDDR5 RAM',
  '86 Wh Battery Pack',
  '1 TB NVMe SSD',
  'Wi-Fi 7 / BT module',
];

const geographyData = {
  'Intel Core Ultra 9 CPU': {
    title: 'Intel Core Ultra 9 CPU',
    location: 'Taiwan / TSMC',
    unitCost: '$312',
    leadTime: '24d',
    safetyStock: '18d',
    inventory: '28d',
    qtyPerLaptop: 1,
    tariffExposure: '34%',
    vendorRows: [
      { vendor: 'TSMC', origin: 'TW', status: 'ACTIVE', capacity: 49803, cost: 187, lead: '18d', risk: 14, qual: 99, otd: '97%' },
      { vendor: 'Samsung Foundry', origin: 'KR', status: 'AT-RISK', capacity: 45892, cost: 220.66, lead: '14d', risk: 52, qual: 94, otd: '92%' },
      { vendor: 'GlobalFoundries', origin: 'US', status: 'ACTIVE', capacity: 36370, cost: 252.45, lead: '16d', risk: 28, qual: 90, otd: '96%' },
      { vendor: 'UMC', origin: 'TW', status: 'AT-RISK', capacity: 33356, cost: 239.36, lead: '20d', risk: 61, qual: 86, otd: '88%' },
    ],
  },
  'OLED Display Panel': {
    title: 'OLED Display Panel',
    location: 'South Korea / LG',
    unitCost: '$142',
    leadTime: '32d',
    safetyStock: '14d',
    inventory: '22d',
    qtyPerLaptop: 1,
    tariffExposure: '25%',
    vendorRows: [
      { vendor: 'LG Display', origin: 'KR', status: 'ACTIVE', capacity: 28400, cost: 142, lead: '32d', risk: 18, qual: 97, otd: '95%' },
      { vendor: 'Innolux', origin: 'TW', status: 'ACTIVE', capacity: 25800, cost: 148, lead: '36d', risk: 22, qual: 93, otd: '92%' },
      { vendor: 'Sharp', origin: 'JP', status: 'ACTIVE', capacity: 17800, cost: 165, lead: '28d', risk: 12, qual: 91, otd: '94%' },
    ],
  },
  '32 GB LPDDR5 RAM': {
    title: '32 GB LPDDR5 RAM',
    location: 'South Korea / Samsung',
    unitCost: '$88',
    leadTime: '16d',
    safetyStock: '10d',
    inventory: '18d',
    qtyPerLaptop: 1,
    tariffExposure: '22%',
    vendorRows: [
      { vendor: 'Samsung', origin: 'KR', status: 'ACTIVE', capacity: 61000, cost: 88, lead: '16d', risk: 12, qual: 98, otd: '98%' },
      { vendor: 'SK Hynix', origin: 'KR', status: 'ACTIVE', capacity: 39000, cost: 92, lead: '18d', risk: 16, qual: 95, otd: '96%' },
      { vendor: 'Micron', origin: 'US', status: 'AT-RISK', capacity: 24800, cost: 100, lead: '22d', risk: 42, qual: 89, otd: '89%' },
    ],
  },
  '86 Wh Battery Pack': {
    title: '86 Wh Battery Pack',
    location: 'China / CATL',
    unitCost: '$65',
    leadTime: '30d',
    safetyStock: '12d',
    inventory: '20d',
    qtyPerLaptop: 1,
    tariffExposure: '145%',
    vendorRows: [
      { vendor: 'CATL', origin: 'CN', status: 'AT-RISK', capacity: 45000, cost: 65, lead: '30d', risk: 72, qual: 88, otd: '85%' },
      { vendor: 'LG Chem', origin: 'KR', status: 'ACTIVE', capacity: 36000, cost: 84, lead: '26d', risk: 34, qual: 92, otd: '91%' },
      { vendor: 'Panasonic', origin: 'JP', status: 'ACTIVE', capacity: 22000, cost: 91, lead: '28d', risk: 28, qual: 94, otd: '94%' },
    ],
  },
  '1 TB NVMe SSD': {
    title: '1 TB NVMe SSD',
    location: 'China / YMTC',
    unitCost: '$97',
    leadTime: '20d',
    safetyStock: '16d',
    inventory: '24d',
    qtyPerLaptop: 1,
    tariffExposure: '10%',
    vendorRows: [
      { vendor: 'YMTC', origin: 'CN', status: 'AT-RISK', capacity: 29000, cost: 97, lead: '20d', risk: 48, qual: 90, otd: '88%' },
      { vendor: 'Samsung', origin: 'KR', status: 'ACTIVE', capacity: 41000, cost: 108, lead: '18d', risk: 26, qual: 95, otd: '96%' },
      { vendor: 'Western Digital', origin: 'US', status: 'ACTIVE', capacity: 33000, cost: 112, lead: '22d', risk: 24, qual: 92, otd: '94%' },
    ],
  },
  'Wi-Fi 7 / BT module': {
    title: 'Wi-Fi 7 / BT module',
    location: 'Taiwan / MediaTek',
    unitCost: '$42',
    leadTime: '14d',
    safetyStock: '12d',
    inventory: '19d',
    qtyPerLaptop: 1,
    tariffExposure: '34%',
    vendorRows: [
      { vendor: 'MediaTek', origin: 'TW', status: 'ACTIVE', capacity: 52000, cost: 42, lead: '14d', risk: 20, qual: 96, otd: '97%' },
      { vendor: 'Broadcom', origin: 'US', status: 'ACTIVE', capacity: 31000, cost: 48, lead: '16d', risk: 22, qual: 94, otd: '95%' },
      { vendor: 'Qualcomm', origin: 'US', status: 'ACTIVE', capacity: 27000, cost: 45, lead: '18d', risk: 18, qual: 93, otd: '93%' },
    ],
  },
};

const shockScenarios = [
  { label: 'China tariff escalation (145% → 200%)', value: 'china-escalation' },
  { label: 'Red Sea shipping blockade', value: 'red-sea-blockade' },
  { label: 'U.S.–Gulf supply chain disruption', value: 'gulf-disruption' },
];

const scenarioEventTypes = [
  'Strait of Hormuz Closure',
  'Export Control Lift',
  'Labor Strike',
  'Port Congestion',
];

const scenarioComponents = [
  'Aluminum Chassis',
  'Intel Core Ultra 9 CPU',
  'OLED Display Panel',
  '86 Wh Battery Pack',
  '1 TB NVMe SSD',
];

const scenarioHorizons = [
  '30 days',
  '60 days',
  '90 days',
];

const scenarioPriorities = [
  'Minimize Cost',
  'Maximize Fulfillment',
  'Balance Risk',
];

const scenarioPlans = [
  { id: 'A', title: 'Single Vendor Swap', fulfilment: '98%', cost: '$11.0M', lead: '14d', risk: '35', confidence: '±8%' },
  { id: 'B', title: 'Split Fulfillment 60/40', fulfilment: '96%', cost: '$1.3M', lead: '16d', risk: '28', confidence: '±6%' },
  { id: 'C', title: 'Partial + Day 90 Defer', fulfilment: '88%', cost: '$0.3M', lead: '18d', risk: '42', confidence: '±12%' },
  { id: 'D', title: 'Air Freight Escalation', fulfilment: '92%', cost: '$2.1M', lead: '10d', risk: '38', confidence: '±10%' },
  { id: 'E', title: 'Emergency Spot Market', fulfilment: '85%', cost: '$3.3M', lead: '24d', risk: '55', confidence: '±18%' },
];

const logisticsKPIs = [
  { label: 'Total shipments', value: '128' },
  { label: 'In transit', value: '87' },
  { label: 'Delayed shipments ⚠️', value: '18' },
  { label: 'Delivered', value: '23' },
  { label: 'High-risk shipments', value: '12' },
];

const logisticsRoutes = [
  { id: 'route-a', label: 'Route A', from: 'Shenzhen', to: 'Rotterdam', risk: 'High', eta: '5d', cost: '$1000', coords: [[80, 180], [220, 140]] },
  { id: 'route-b', label: 'Route B', from: 'Shanghai', to: 'Hamburg', risk: 'Low', eta: '6d', cost: '$1200', coords: [[90, 190], [230, 130]] },
  { id: 'route-c', label: 'Route C', from: 'Busan', to: 'Los Angeles', risk: 'Medium', eta: '10d', cost: '$1800', coords: [[75, 160], [320, 200]] },
];

const logisticsShipments = [
  {
    id: 'SHIP-1023',
    name: 'Battery pack shipment',
    status: 'In transit',
    route: 'Route A',
    risk: 'High',
    eta: '5d',
    progress: 64,
    origin: 'Shenzhen',
    destination: 'Rotterdam',
    routes: [
      { route: 'Route A', cost: '$1000', time: '5 days', risk: 'High' },
      { route: 'Route B', cost: '$1200', time: '6 days', risk: 'Low ✅' },
      { route: 'Route C', cost: '$1540', time: '8 days', risk: 'Medium' },
    ],
  },
  {
    id: 'SHIP-1181',
    name: 'GPU Module shipment',
    status: 'Delayed',
    route: 'Route C',
    risk: 'High',
    eta: '8d',
    progress: 34,
    origin: 'Busan',
    destination: 'Los Angeles',
    routes: [
      { route: 'Route A', cost: '$980', time: '7 days', risk: 'High' },
      { route: 'Route B', cost: '$1250', time: '9 days', risk: 'Low ✅' },
    ],
  },
  {
    id: 'SHIP-1098',
    name: 'CPU wafer shipment',
    status: 'Delivered',
    route: 'Route B',
    risk: 'Low',
    eta: 'Delivered',
    progress: 100,
    origin: 'Taipei',
    destination: 'Long Beach',
    routes: [
      { route: 'Route A', cost: '$1100', time: '7 days', risk: 'High' },
      { route: 'Route B', cost: '$1200', time: '6 days', risk: 'Low ✅' },
    ],
  },
];

const logisticsDelayTrend = [
  { label: 'Day 10', value: 4 },
  { label: 'Day 15', value: 6 },
  { label: 'Day 20', value: 9 },
  { label: 'Day 25', value: 13 },
  { label: 'Day 30', value: 18 },
  { label: 'Day 35', value: 14 },
  { label: 'Day 40', value: 10 },
  { label: 'Day 45', value: 8 },
];

const logisticsAlerts = [
  { title: 'Route blocked', message: 'Red Sea corridor blocked by conflict', severity: 'critical' },
  { title: 'Shipment delayed', message: 'GPU Module shipment delayed at Busan port', severity: 'warning' },
  { title: 'Cost spike', message: 'Air freight rates spiked 18% for Route A', severity: 'info' },
];

const logisticsRegions = ['All', 'Asia', 'Europe', 'North America'];
const logisticsCarriers = ['All', 'Maersk', 'COSCO', 'Hapag-Lloyd'];
const logisticsRiskEvents = ['All', 'Red Sea blockade', 'Port congestion', 'Carrier strike', 'Weather alert'];
const logisticsDates = ['Last 7 days', 'Last 30 days', 'Last 90 days'];

const logisticsOrders = [
  { order: '120132008', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'In Transit', risk: 'On Time', event: 'Red Sea blockade', eta: '13:30 PM', region: 'Asia' },
  { order: '120122007', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'In Transit', risk: 'On Time', event: 'Red Sea blockade', eta: '10:30 PM', region: 'Asia' },
  { order: '120132001', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'High Risk', risk: 'High Risk', event: 'Carrier strike', eta: '13:32 PM', region: 'Asia' },
  { order: '120132002', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'Pending Pick-up', risk: 'High Risk', event: 'Port congestion', eta: '13:32 PM', region: 'Asia' },
  { order: '120132003', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'High Risk', risk: 'High Risk', event: 'Weather alert', eta: '13:32 PM', region: 'Asia' },
  { order: '120132004', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'In Transit', risk: 'On Time', event: 'Red Sea blockade', eta: '17:30 PM', region: 'Asia' },
];

const orderStatusOverview = [
  { label: 'In Transit', value: 110, color: '#22d3ee' },
  { label: 'Pending Pick-up', value: 72, color: '#fbbf24' },
  { label: 'Delivered', value: 132, color: '#4ade80' },
  { label: 'Flagged', value: 18, color: '#f87171' },
];

const shipmentStatusChart = [
  { label: 'In Transit', value: 12, color: '#3b82f6' },
  { label: 'Pending Pick-up', value: 8, color: '#fbbf24' },
  { label: 'Delivered', value: 18, color: '#22c55e' },
  { label: 'Flagged', value: 20, color: '#ef4444' },
];

const aiInsightsData = [
  {
    title: 'Port Congestion Alert',
    description: 'Shanghai port experiencing 18% higher traffic. SHP-2026-0847 may face a 2-day delay at departure. Consider rerouting via Ningbo.',
    impact: 'High impact',
    confidence: '87%',
    status: 'critical',
  },
  {
    title: 'Route Optimization Available',
    description: 'Switching SHP-2026-0912 from Pacific route to Arctic corridor saves 3 days and $2,400 in fuel costs based on current weather patterns.',
    impact: 'Medium impact',
    confidence: '92%',
    status: 'info',
  },
  {
    title: 'Demand Surge Predicted',
    description: 'Q2 sensor demand expected to increase 34% in EU markets. Pre-position 15% buffer stock in Rotterdam warehouse by May 1.',
    impact: 'High impact',
    confidence: '78%',
    status: 'success',
  },
];

const leadTimeBreakdown = [
  { label: 'In Transit', days: 13, color: '#22c55e' },
  { label: 'Pending Pick-up', days: 10, color: '#38bdf8' },
  { label: 'Delivered', days: 15, color: '#8b5cf6' },
  { label: 'Flagged', days: 13, color: '#f97316' },
];

const routeRecommendations = [
  { id: 'Route A', cost: '$395 USD', transit: '11 days', risk: '83' },
  { id: 'Route B', cost: '$712 USD', transit: '11 days', risk: '36' },
  { id: 'Route C', cost: '$1,000 USD', transit: '11 days', risk: '30' },
];

const globalLogisticsKPIs = [
  { label: 'Total shipments', value: '1,245', variant: 'positive' },
  { label: 'On Time Delivery', value: '94%', variant: 'success' },
  { label: 'Avg transit time', value: '11 days', variant: 'info' },
  { label: 'Active high-risk alerts', value: '18', variant: 'danger' },
];

const globalLogisticsStatus = [
  { label: 'In Transit', value: 118, color: '#38bdf8' },
  { label: 'Pending Pick-up', value: 78, color: '#fbbf24' },
  { label: 'Delivered', value: 132, color: '#4ade80' },
  { label: 'Flagged', value: 42, color: '#f87171' },
];

const globalRiskBreakdown = [
  { label: 'High Risk', value: 74, color: '#ef4444' },
  { label: 'Medium Risk', value: 18, color: '#f59e0b' },
  { label: 'Low Risk', value: 8, color: '#22c55e' },
];

const globalLogisticsRoutes = [
  { id: 'east-west', label: 'East-West Corridor', from: 'Shanghai', to: 'Rotterdam', eta: '11d', cost: '$395', risk: 'High', coords: [[42, 70], [260, 72], [370, 102]] },
  { id: 'pacific-loop', label: 'Pacific Loop', from: 'Busan', to: 'LA', eta: '14d', cost: '$520', risk: 'Medium', coords: [[92, 58], [168, 96], [342, 140]] },
  { id: 'north-route', label: 'Northern Sea', from: 'Hamburg', to: 'NYC', eta: '9d', cost: '$310', risk: 'Low', coords: [[242, 52], [286, 84], [326, 118]] },
];

const globalLogisticsOrders = [
  { order: '120132008', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'In Transit', eta: '13:30', risk: 'High', action: 'View reroute options' },
  { order: '120122007', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'In Transit', eta: '10:30', risk: 'On Time', action: 'View reroute options' },
  { order: '120132001', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'High Risk', eta: '13:32', risk: 'High Risk', action: 'View reroute options' },
  { order: '120132002', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'Pending Pick-up', eta: '13:32', risk: 'High Risk', action: 'View reroute options' },
  { order: '120132003', origin: 'Shanghai', destination: 'Austin, TX', carrier: 'Maersk', status: 'High Risk', eta: '13:32', risk: 'High Risk', action: 'View reroute options' },
];

const globalTransitTrend = [
  { label: '0/4', value: 29 },
  { label: '9/13', value: 68 },
  { label: '9/24', value: 132 },
  { label: '9/30', value: 162 },
];

const globalLeadTimeBreakdown = [
  { label: 'In Transit', days: 13, color: '#22c55e' },
  { label: 'Pending Pick-up', days: 10, color: '#38bdf8' },
  { label: 'Delivered', days: 15, color: '#8b5cf6' },
  { label: 'Flagged', days: 13, color: '#f97316' },
];

const globalRouteRecommendations = [
  { id: 'Northwest Bridge', cost: '$395 USD', transit: '11 days', risk: '83' },
  { id: 'Mediterranean Redirect', cost: '$712 USD', transit: '11 days', risk: '36' },
  { id: 'Trans-Pacific Surge', cost: '$1,000 USD', transit: '11 days', risk: '30' },
];

const blockedRegions = [
  { label: 'Red Sea', left: 202, top: 112 },
  { label: 'Eastern Med', left: 260, top: 120 },
];

const countryRiskExposure = [
  { country: 'China', score: 92, trend: 122, components: 'Battery' },
  { country: 'Taiwan', score: 60, trend: 16, components: 'CPU, Wi-Fi' },
  { country: 'South Korea', score: 30, trend: 12, components: 'RAM, OLED' },
  { country: 'Thailand', score: 18, trend: 14, components: 'SSD' },
  { country: 'Germany', score: 8, trend: 0, components: 'CPU alt' },
];

const componentImpactRows = [
  { label: 'Battery', value: 92, impact: '+$520' },
  { label: 'CPU', value: 68, impact: '+$148' },
  { label: 'Wi-Fi', value: 45, impact: '+$62' },
  { label: 'OLED', value: 34, impact: '+$38' },
  { label: 'SSD', value: 12, impact: 'Minimal' },
];

const shockSignalFeed = [
  { text: 'USTR proposes 200% tariff on Chinese battery cells — comment period open', ago: '4h ago' },
  { text: 'CATL (Battery) – sourcing review escalated to board level', ago: '12h ago' },
  { text: 'LG Energy Solution Korea capacity: 6-week lead time for reallocation', ago: '1d ago' },
  { text: 'Lithium carbonate spot price +18% on Shanghai exchange this week', ago: '2d ago' },
];

const bomTreeRows = [
  { label: 'Dell XPS 15', level: 0, status: 'Final assembly', type: 'root' },
  { label: 'Intel Core Ultra 9 CPU', level: 1, status: 'Critical', tariff: '34%', action: 'Forecast →' },
  { label: 'OLED Display Panel', level: 1, status: 'Critical', tariff: '25%', action: 'Forecast →' },
  { label: '32 GB LPDDR5 RAM', level: 1, status: 'Standard', tariff: '22%', action: 'Forecast →' },
  { label: '86 Wh Battery Pack', level: 1, status: 'Critical', tariff: '145%', action: 'Forecast →' },
  { label: '1 TB NVMe SSD', level: 1, status: 'Standard', tariff: '10%', action: 'Forecast →' },
  { label: 'Wi-Fi 7 / BT module', level: 1, status: 'Standard', tariff: '34%', action: 'Forecast →' },
  { label: 'Chassis & thermal', level: 1, status: 'Standard', type: 'group' },
  { label: 'Aluminum top cover', level: 2, status: 'Sub', type: 'sub' },
  { label: 'Copper heat spreader', level: 2, status: 'Sub', type: 'sub' },
  { label: 'Power management IC', level: 2, status: 'Standard', type: 'sub' },
  { label: 'USB-C controller', level: 3, status: 'Sub', type: 'sub' },
  { label: 'Keyboard / trackpad', level: 1, status: 'Standard', type: 'group' },
];

const statusColor = {
  green: '#16a34a',
  amber: '#f59e0b',
  red: '#dc2626',
};

function App() {
  const [riskData, setRiskData] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [selectedSku, setSelectedSku] = useState(skuOptions[0]);
  const [selectedMaterial, setSelectedMaterial] = useState('helium');
  const [selectedGeoComponent, setSelectedGeoComponent] = useState(geographyComponents[0]);
  const [selectedShockScenario, setSelectedShockScenario] = useState(shockScenarios[0].value);
  const [sourcing, setSourcing] = useState([]);
  const [briefing, setBriefing] = useState({ summary: '', top_material_rationale: '' });
  const [bomRows, setBomRows] = useState(bomTreeRows);
  const [bomSummary, setBomSummary] = useState({ total_components: 47, critical_path: 8, source_countries: 5 });
  const [eventLogs, setEventLogs] = useState([]);
  const [expandedLogIndex, setExpandedLogIndex] = useState(null);
  const [currentDay, setCurrentDay] = useState(1);
  const [isTriggering, setIsTriggering] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(scenarioEventTypes[0]);
  const [selectedScenarioComponent, setSelectedScenarioComponent] = useState(scenarioComponents[0]);
  const [selectedSimulationHorizon, setSelectedSimulationHorizon] = useState(scenarioHorizons[1]);
  const [selectedPriority, setSelectedPriority] = useState(scenarioPriorities[0]);
  const [activePage, setActivePage] = useState('overview');
  const [selectedShipmentId, setSelectedShipmentId] = useState(logisticsShipments[0]?.id);
  const [hoveredRouteId, setHoveredRouteId] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState('Asia');
  const [selectedCarrier, setSelectedCarrier] = useState('Maersk');
  const [selectedRiskEvent, setSelectedRiskEvent] = useState('All');
  const [selectedDate, setSelectedDate] = useState('Last 30 days');
  const [showRiskZones, setShowRiskZones] = useState(true);
  const [showTraffic, setShowTraffic] = useState(true);
  const [showWeather, setShowWeather] = useState(true);

  async function fetchRisk() {
    const response = await fetch(`${API_BASE}/risk-scores`);
    const json = await response.json();
    setRiskData(json.risk);
    setCurrentDay(json.day);
    if (json.risk.length && !selectedMaterial) {
      setSelectedMaterial(json.risk[0].material);
    }
  }

  async function fetchForecast(sku) {
    const response = await fetch(`${API_BASE}/forecast/${encodeURIComponent(sku)}`);
    const data = await response.json();
    setForecast(data);
  }

  async function fetchSourcing(material) {
    const response = await fetch(`${API_BASE}/sourcing/${encodeURIComponent(material)}`);
    const data = await response.json();
    setSourcing(data.recommendations || []);
  }

  async function fetchBom() {
    const response = await fetch(`${API_BASE}/bom`);
    const data = await response.json();
    setBomRows(data.components || bomTreeRows);
    if (data.summary) {
      setBomSummary(data.summary);
    }
  }

  async function fetchSwarmEvents() {
    const response = await fetch(`${API_BASE}/swarm-events`);
    const data = await response.json();
    setEventLogs(data.events || []);
  }

  async function fetchBriefing() {
    const response = await fetch(`${API_BASE}/executive-briefing`);
    const data = await response.json();
    setBriefing(data);
  }

  async function deploySwarm() {
    setIsDeploying(true);
    const response = await fetch(`${API_BASE}/deploy-swarm`, { method: 'POST' });
    if (response.ok) {
      const data = await response.json();
      setEventLogs(data.events || []);
      await fetchRisk();
      await fetchBom();
      setActivePage('geography');
    }
    setIsDeploying(false);
  }

  function handleBomClick(node) {
    const candidate = geographyComponents.find((item) =>
      item.toLowerCase() === node.label.toLowerCase() ||
      item.toLowerCase().includes(node.label.toLowerCase()) ||
      node.label.toLowerCase().includes(item.toLowerCase())
    );
    setSelectedGeoComponent(candidate || geographyComponents[0]);
    setActivePage('geography');
  }

  useEffect(() => {
    fetchRisk();
    fetchForecast(selectedSku);
    fetchBom();
    fetchSwarmEvents();
    if (selectedMaterial) fetchSourcing(selectedMaterial);
    fetchBriefing();
    const interval = setInterval(() => {
      fetchRisk();
      fetchBom();
      fetchSwarmEvents();
      fetchBriefing();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchForecast(selectedSku);
  }, [selectedSku]);

  useEffect(() => {
    if (selectedMaterial) fetchSourcing(selectedMaterial);
  }, [selectedMaterial]);

  useEffect(() => {
    if (activePage === 'geography') {
      const selected = geographyData[selectedGeoComponent];
      if (selected && selected.vendorRows.length > 0) {
        setSourcing(
          selected.vendorRows.map((row) => ({
            supplier_id: row.vendor,
            supplier_name: row.vendor,
            country: row.origin,
            region: ['TW', 'KR'].includes(row.origin) ? 'friend-shore' : 'domestic',
            cost_premium_percent_over_baseline: 0,
            lead_time_days: parseInt(row.lead, 10) || 0,
            reliability_score: row.risk || 0,
            geopolitical_risk_score: 0,
            tariff_rate_percent: 0,
            currently_active: row.status === 'ACTIVE',
            rank_score: row.risk || 0,
          }))
        );
      }
    }
  }, [activePage, selectedGeoComponent]);

  const chartLines = useMemo(() => {
    if (!forecast) return { baseline: [], disruption: [], intervention_day: 45 };
    return {
      baseline: forecast.baseline,
      disruption: forecast.disruption,
      intervention_day: forecast.intervention_day,
    };
  }, [forecast]);

  const maxInventory = useMemo(() => {
    const all = [...(chartLines.baseline || []), ...(chartLines.disruption || [])].map((item) => item.inventory);
    return Math.max(...all, 200);
  }, [chartLines]);

  const selectedShipment = useMemo(() => logisticsShipments.find((shipment) => shipment.id === selectedShipmentId) || logisticsShipments[0], [selectedShipmentId]);
  const hoveredRoute = useMemo(() => logisticsRoutes.find((route) => route.id === hoveredRouteId) || null, [hoveredRouteId]);
  const selectedRoute = useMemo(() => logisticsRoutes.find((route) => route.id === selectedRouteId) || null, [selectedRouteId]);
  const activeRoute = hoveredRoute || selectedRoute;
  const filteredOrders = useMemo(
    () => logisticsOrders.filter((order) =>
      (selectedRegion === 'All' || order.region === selectedRegion) &&
      (selectedCarrier === 'All' || order.carrier === selectedCarrier) &&
      (selectedRiskEvent === 'All' || order.event === selectedRiskEvent)
    ),
    [selectedRegion, selectedCarrier, selectedRiskEvent]
  );

  const filteredGlobalOrders = useMemo(
    () => globalLogisticsOrders.filter((order) =>
      (selectedRegion === 'All' || order.origin.includes(selectedRegion) || order.destination.includes(selectedRegion)) &&
      (selectedCarrier === 'All' || order.carrier === selectedCarrier) &&
      (selectedRiskEvent === 'All' || order.risk.includes(selectedRiskEvent))
    ),
    [selectedRegion, selectedCarrier, selectedRiskEvent]
  );

  const statusMax = useMemo(() => Math.max(...orderStatusOverview.map((item) => item.value), 100), []);

  const drawPath = (points) => {
    const width = 560;
    const height = 240;
    if (!points.length) return '';
    return points
      .map((point, index) => {
        const x = ((point.day - 1) / 89) * width;
        const y = height - (point.inventory / maxInventory) * height;
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  };

  const scenarioAxes = ['Fulfillment', 'Cost Eff.', 'Speed', 'Safety', 'Confidence'];
  const scenarioKeys = ['fulfillment', 'costEff', 'speed', 'safety', 'confidence'];

  const scenarioRadarData = useMemo(() => {
    const parseNumber = (value) => Number(String(value).replace(/[^0-9.]/g, '')) || 0;
    const eventModifiers = {
      'Strait of Hormuz Closure': { fulfillment: -10, costEff: -3, speed: -10, safety: -4, confidence: -8 },
      'Export Control Lift': { fulfillment: 8, costEff: 3, speed: 4, safety: 2, confidence: 6 },
      'Labor Strike': { fulfillment: -12, costEff: 2, speed: -14, safety: -5, confidence: -6 },
      'Port Congestion': { fulfillment: -8, costEff: 0, speed: -16, safety: -3, confidence: -9 },
    };
    const horizonModifiers = {
      '30 days': { fulfillment: 8, costEff: 3, speed: 14, safety: 4, confidence: 4 },
      '60 days': { fulfillment: 0, costEff: 0, speed: 0, safety: 0, confidence: 0 },
      '90 days': { fulfillment: -6, costEff: -2, speed: -12, safety: -8, confidence: -4 },
    };
    const priorityModifiers = {
      'Minimize Cost': { fulfillment: -4, costEff: 14, speed: 0, safety: 0, confidence: 2 },
      'Maximize Fulfillment': { fulfillment: 14, costEff: -4, speed: 3, safety: 0, confidence: 2 },
      'Balance Risk': { fulfillment: 3, costEff: 2, speed: 0, safety: 14, confidence: 6 },
    };
    const componentModifiers = {
      'Aluminum Chassis': { fulfillment: -2, costEff: -1, speed: 0, safety: 4, confidence: 0 },
      'Intel Core Ultra 9 CPU': { fulfillment: 3, costEff: -2, speed: -1, safety: 0, confidence: 2 },
      'OLED Display Panel': { fulfillment: 1, costEff: -1, speed: 0, safety: 1, confidence: 1 },
      '86 Wh Battery Pack': { fulfillment: -4, costEff: -1, speed: -2, safety: -1, confidence: -3 },
      '1 TB NVMe SSD': { fulfillment: 0, costEff: 1, speed: 1, safety: 0, confidence: 0 },
    };

    const eventMod = eventModifiers[selectedEventType] || {};
    const horizonMod = horizonModifiers[selectedSimulationHorizon] || {};
    const priorityMod = priorityModifiers[selectedPriority] || {};
    const componentMod = componentModifiers[selectedScenarioComponent] || {};

    const maxCost = Math.max(...scenarioPlans.map((plan) => parseNumber(plan.cost)), 1);
    const maxLead = Math.max(...scenarioPlans.map((plan) => parseNumber(plan.lead)), 1);
    const maxRisk = Math.max(...scenarioPlans.map((plan) => parseNumber(plan.risk)), 1);
    const maxConfidence = Math.max(...scenarioPlans.map((plan) => parseNumber(plan.confidence)), 1);

    return scenarioPlans.map((plan) => {
      const fulfillment = parseNumber(plan.fulfilment);
      const costEff = Math.max(0, Math.min(100, ((maxCost - parseNumber(plan.cost)) / maxCost) * 100));
      const speed = Math.max(0, Math.min(100, ((maxLead - parseNumber(plan.lead)) / maxLead) * 100));
      const safety = Math.max(0, Math.min(100, ((maxRisk - parseNumber(plan.risk)) / maxRisk) * 100));
      const confidence = Math.max(0, Math.min(100, ((maxConfidence - parseNumber(plan.confidence)) / maxConfidence) * 100));

      const values = {
        fulfillment: Math.min(100, Math.max(0, fulfillment + eventMod.fulfillment + horizonMod.fulfillment + priorityMod.fulfillment + componentMod.fulfillment)),
        costEff: Math.min(100, Math.max(0, costEff + eventMod.costEff + horizonMod.costEff + priorityMod.costEff + componentMod.costEff)),
        speed: Math.min(100, Math.max(0, speed + eventMod.speed + horizonMod.speed + priorityMod.speed + componentMod.speed)),
        safety: Math.min(100, Math.max(0, safety + eventMod.safety + horizonMod.safety + priorityMod.safety + componentMod.safety)),
        confidence: Math.min(100, Math.max(0, confidence + eventMod.confidence + horizonMod.confidence + priorityMod.confidence + componentMod.confidence)),
      };

      const radius = 95;
      const points = scenarioKeys
        .map((key, index) => {
          const angle = (Math.PI * 2 * index) / scenarioKeys.length - Math.PI / 2;
          const pointRadius = (values[key] / 100) * radius;
          return `${140 + Math.cos(angle) * pointRadius},${140 + Math.sin(angle) * pointRadius}`;
        })
        .join(' ');

      return {
        ...plan,
        radarValues: values,
        radarPoints: points,
      };
    });
  }, [selectedEventType, selectedScenarioComponent, selectedSimulationHorizon, selectedPriority]);

  const selectedRadarPlan = useMemo(() => {
    const metricKey = selectedPriority === 'Minimize Cost' ? 'costEff' : selectedPriority === 'Maximize Fulfillment' ? 'fulfillment' : 'safety';
    return scenarioRadarData.reduce((best, plan) => {
      if (!best) return plan;
      return plan.radarValues[metricKey] > best.radarValues[metricKey] ? plan : best;
    }, null);
  }, [scenarioRadarData, selectedPriority]);

  const geographySelected = geographyData[selectedGeoComponent] || geographyData[geographyComponents[0]] || {
    title: 'No component selected',
    location: 'Unavailable',
    unitCost: '--',
    leadTime: '--',
    safetyStock: '--',
    inventory: '--',
    qtyPerLaptop: '--',
    tariffExposure: '--',
    vendorRows: [],
  };
  const activeMaterial = selectedMaterial || riskData[0]?.material || 'helium';

  const pageTitle = menuItems.find((item) => item.key === activePage)?.label || 'Overview';

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <nav className="nav-menu">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`nav-item ${activePage === item.key ? 'active' : ''}`}
              onClick={() => setActivePage(item.key)}
              title={item.label}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="header-row">
          <div>
            <h1>{pageTitle}</h1>
          </div>
          {activePage !== 'bom' && (
            <button className="shock-button" onClick={async () => {
              setIsTriggering(true);
              await fetch(`${API_BASE}/trigger-shock`, { method: 'POST' });
              await fetchRisk();
              await fetchBom();
              await fetchForecast(selectedSku);
              await fetchSourcing(activeMaterial);
              await fetchBriefing();
              setIsTriggering(false);
            }}>
              {isTriggering ? 'Triggering...' : 'Simulate War Shock — Day 45'}
            </button>
          )}
        </header>

        {activePage === 'overview' ? (
          <section className="overview-grid">
            <div className="summary-row">
              <article className="summary-card wide-card">
                <span className="summary-label">Product</span>
                <h2>Dell XPS 15</h2>
                <p className="summary-note">SKU D-XPS15-2024</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Total components</span>
                <h2>47</h2>
                <p className="summary-note">8 critical path</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Source countries</span>
                <h2>5</h2>
                <p className="summary-note">across 3 regions</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Avg tariff exposure</span>
                <h2>47%</h2>
                <p className="summary-note">weighted average</p>
              </article>
            </div>

            <div className="status-row">
              <article className="status-card danger-card">
                <span>2</span>
                <p>Action required</p>
                <small>CPU, Battery pack</small>
              </article>
              <article className="status-card warn-card">
                <span>1</span>
                <p>Monitor</p>
                <small>Display panel</small>
              </article>
              <article className="status-card safe-card">
                <span>3</span>
                <p>Stable</p>
                <small>RAM, SSD, Wi-Fi</small>
              </article>
            </div>

            <div className="overview-panels">
              <section className="panel table-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Risk by component</h2>
                    <p>Trigger days and tariff exposure</p>
                  </div>
                </div>
                <table className="risk-table">
                  <thead>
                    <tr>
                      <th>Component</th>
                      <th>Trend</th>
                      <th>Tariff</th>
                      <th>Trigger</th>
                    </tr>
                  </thead>
                  <tbody>
                    {componentRiskRows.map((row) => (
                      <tr key={row.component}>
                        <td>{row.component}</td>
                        <td>
                          <span className={`trend-dot ${row.trend}`} />
                          {row.trend === 'up' ? 'rising' : row.trend === 'down' ? 'falling' : 'stable'}
                        </td>
                        <td>{row.tariff}</td>
                        <td>{row.trigger}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section className="panel metrics-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Tariff exposure</h2>
                    <p>Top components by landed cost impact</p>
                  </div>
                </div>
                <div className="exposure-list">
                  {tariffExposures.map((item) => (
                    <div key={item.label} className="exposure-row">
                      <div>
                        <span className="exposure-label">{item.label}</span>
                        <span className="exposure-value">{item.value}%</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${Math.min(item.value, 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="geo-panel">
                  <h3>Geo distribution</h3>
                  {geoDistribution.map((item) => (
                    <div key={item.label} className="geo-row">
                      <div className="geo-label">
                        <span>{item.label}</span>
                        <span>{item.value}</span>
                      </div>
                      <div className="bar-track small">
                        <div className="bar-fill" style={{ width: `${item.value * 18}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </section>
        ) : activePage === 'bom' ? (
          <section className="bom-grid">
            <div className="summary-row">
              <article className="summary-card wide-card">
                <span className="summary-label">Product</span>
                <h2>Dell XPS 15</h2>
                <p className="summary-note">SKU D-XPS15-2024</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Components</span>
                <h2>{bomSummary.total_components}</h2>
                <p className="summary-note">{bomSummary.critical_path} critical path</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Geo spread</span>
                <h2>{bomSummary.source_countries}</h2>
                <p className="summary-note">source countries</p>
              </article>
            </div>

            <div className="bom-actions-row">
              <button className="deploy-button" onClick={deploySwarm}>
                {isDeploying ? 'Deploying swarm...' : 'Deploy swarm'}
              </button>
              <span className="bom-actions-note">Live AI swarm deployment and BOM event stream.</span>
            </div>

            <section className="panel bom-panel">
              <div className="panel-heading small">
                <div>
                  <h2>Component tree</h2>
                  <p>Structure, critical status, and forecast actions</p>
                </div>
              </div>
              <div className="bom-tree">
                {bomRows.map((node) => (
                  <div
                    key={`${node.label}-${node.level}`} 
                    className={`bom-node level-${node.level} ${node.material ? 'bom-clickable' : ''}`}
                    onClick={() => handleBomClick(node)}
                  >
                    <div className="bom-node-main">
                      <span className={`bom-icon ${node.type || ''}`} />
                      <div>
                        <div className="bom-label">{node.label}</div>
                      </div>
                    </div>
                    <div className="bom-node-meta">
                      {node.tariff && <span className="bom-badge">{node.tariff}</span>}
                      <span className={`bom-status ${node.status.toLowerCase().replace(' ', '-')}`}>{node.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel event-log-panel">
              <div className="panel-heading small">
                <div>
                  <h2>Swarm event log</h2>
                  <p>Live deployment and BOM intelligence stream</p>
                </div>
              </div>
              <div className="event-log-list">
                {eventLogs.length ? (
                  eventLogs.map((event, idx) => {
                    const expanded = expandedLogIndex === idx;
                    return (
                      <div
                        key={`${event.timestamp}-${idx}`}
                        className={`event-log-item ${expanded ? 'expanded' : ''}`}
                        onClick={() => setExpandedLogIndex(expanded ? null : idx)}
                      >
                        <div className="event-log-content">
                          <div className={`event-badge event-${event.type || 'info'}`} />
                          <div>
                            <strong>{event.type ? event.type.toUpperCase() : 'INFO'} — Day {event.day}</strong>
                            <p>{event.message}</p>
                            {expanded && (
                              <div className="event-log-details">
                                <span>Timestamp: {new Date(event.timestamp * 1000).toLocaleString()}</span>
                                <span>Click to collapse</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <span>{new Date(event.timestamp * 1000).toLocaleTimeString()}</span>
                      </div>
                    );
                  })
                ) : (
                  <p className="empty-state">No swarm events yet. Deploy or trigger the swarm to populate live logs.</p>
                )}
              </div>
            </section>
          </section>
        ) : activePage === 'geography' ? (
          <section className="geo-grid vendor-score-screen">
            <section className="panel component-tree-panel">
              <div className="panel-heading small">
                <div>
                  <h2>BOM Tree</h2>
                  <p>Select a component to view vendor score and sourcing risk.</p>
                </div>
              </div>
              <div className="component-list">
                {geographyComponents.map((label) => {
                  const isSelected = label === selectedGeoComponent;
                  return (
                    <button
                      key={label}
                      className={`component-list-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedGeoComponent(label)}
                    >
                      <span className="component-dot" />
                      <div>
                        <div className="component-name">{label}</div>
                        {geographyData[label]?.tariffExposure && (
                          <div className="component-meta">Tariff {geographyData[label].tariffExposure}</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="panel vendor-score-panel">
              <div className="panel-heading small vendor-panel-heading">
                <div>
                  <p className="vendor-subtitle">{geographySelected.location}</p>
                  <h2>{geographySelected.title}</h2>
                </div>
                <div className="vendor-unit-cost">{geographySelected.unitCost}</div>
              </div>

              <div className="component-metrics-row">
                <article className="metric-card">
                  <span className="metric-label">Lead time</span>
                  <strong>{geographySelected.leadTime}</strong>
                </article>
                <article className="metric-card">
                  <span className="metric-label">Safety stock</span>
                  <strong>{geographySelected.safetyStock}</strong>
                </article>
                <article className="metric-card">
                  <span className="metric-label">Inventory</span>
                  <strong>{geographySelected.inventory}</strong>
                </article>
                <article className="metric-card">
                  <span className="metric-label">Qty / laptop</span>
                  <strong>{geographySelected.qtyPerLaptop}</strong>
                </article>
              </div>

              <div className="vendor-table-wrapper">
                <div className="vendor-table-header">
                  <div>
                    <h3>Vendor comparison</h3>
                    <p>Capacity, landed cost, lead performance, and risk profile</p>
                  </div>
                </div>
                <table className="vendor-table">
                  <thead>
                    <tr>
                      <th>Vendor</th>
                      <th>Origin</th>
                      <th>Status</th>
                      <th>Capacity</th>
                      <th>Cost</th>
                      <th>Lead</th>
                      <th>Risk</th>
                      <th>Qual</th>
                      <th>OTD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(geographySelected.vendorRows || []).map((vendor) => (
                      <tr key={vendor.vendor}>
                        <td>{vendor.vendor}</td>
                        <td>{vendor.origin}</td>
                        <td><span className={`status-pill ${vendor.status.toLowerCase().replace(/ /g, '-')}`}>{vendor.status}</span></td>
                        <td>{vendor.capacity.toLocaleString()}</td>
                        <td>${vendor.cost.toFixed(2)}</td>
                        <td>{vendor.lead}</td>
                        <td>{vendor.risk}</td>
                        <td>{vendor.qual}</td>
                        <td>{vendor.otd}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </section>
        ) : activePage === 'logistics' ? (
          <section className="logistics-page">
            <div className="logistics-kpi-row">
              {logisticsKPIs.map((item) => (
                <article key={item.label} className="logistics-kpi-card">
                  <span>{item.label}</span>
                  <h2>{item.value}</h2>
                </article>
              ))}
            </div>

            <section className="logistics-summary-row">
              <div className="panel logistics-status-overview-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Shipment Status Overview</h2>
                    <p>Current shipment volumes by status.</p>
                  </div>
                </div>
                <div className="status-legend">
                  {shipmentStatusChart.map((item) => (
                    <div key={item.label} className="status-legend-item">
                      <span className="status-dot legend" style={{ background: item.color }} />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
                <div className="logistics-bar-plot">
                  <div className="logistics-chart-body">
                    <div className="logistics-chart-yaxis">
                      <span>20</span>
                      <span>15</span>
                      <span>10</span>
                      <span>5</span>
                      <span>0</span>
                    </div>
                    <div className="logistics-chart-body-right">
                      <div className="logistics-bar-grid">
                        {shipmentStatusChart.map((item) => {
                          const chartMax = Math.max(...shipmentStatusChart.map((row) => row.value));
                          const barHeight = Math.max(16, (item.value / chartMax) * 100);
                          return (
                            <div key={item.label} className="logistics-bar-col">
                              <div className="logistics-bar-value">{item.value}</div>
                              <div className="logistics-bar-track">
                                <div className="logistics-bar-fill" style={{ height: `${barHeight}%`, backgroundColor: item.color, boxShadow: `0 16px 28px ${item.color}33` }} />
                              </div>
                              <div className="logistics-bar-label">{item.label}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="logistics-chart-xaxis">
                        {shipmentStatusChart.map((item) => (
                          <span key={item.label}>{item.label}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel logistics-risk-breakdown-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Risk Level Breakdown</h2>
                    <p>Supply chain risk exposure today.</p>
                  </div>
                </div>
                <div className="risk-breakdown-card logistics-risk-card">
                  <div className="risk-donut" style={{ background: `conic-gradient(${globalRiskBreakdown.map((slice, index) => `${slice.color} ${index === 0 ? 0 : globalRiskBreakdown.slice(0, index).reduce((sum, item) => sum + item.value, 0)}% ${globalRiskBreakdown.slice(0, index + 1).reduce((sum, item) => sum + item.value, 0)}%`).join(', ')})` }} />
                  <div className="risk-legend">
                    {globalRiskBreakdown.map((item) => (
                      <div key={item.label} className="risk-legend-item">
                        <span className="risk-swatch" style={{ background: item.color }} />
                        <span>{item.label}</span>
                        <strong>{item.value}%</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <section className="panel logistics-recommender-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Logistics Recommender</h2>
                    <p>Alternative route options for selected shipments.</p>
                  </div>
                </div>
                {routeRecommendations.map((route) => (
                  <div key={route.id} className="route-card">
                    <div className="route-card-top">
                      <strong>{route.id}</strong>
                      <span>{route.risk} risk</span>
                    </div>
                    <div className="route-card-metrics">
                      <span>{route.cost}</span>
                      <span>{route.transit}</span>
                    </div>
                  </div>
                ))}
              </section>
            </section>

            <div className="logistics-body">
              <aside className="panel logistics-filter-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>View Filters</h2>
                    <p>Refine risk, carriers, and shipping lanes.</p>
                  </div>
                </div>
                <div className="filter-field">
                  <label>Region</label>
                  <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)}>
                    {logisticsRegions.map((region) => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-field">
                  <label>Carrier</label>
                  <select value={selectedCarrier} onChange={(e) => setSelectedCarrier(e.target.value)}>
                    {logisticsCarriers.map((carrier) => (
                      <option key={carrier} value={carrier}>{carrier}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-field">
                  <label>Date range</label>
                  <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
                    {logisticsDates.map((date) => (
                      <option key={date} value={date}>{date}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-field">
                  <label>Risk event</label>
                  <select value={selectedRiskEvent} onChange={(e) => setSelectedRiskEvent(e.target.value)}>
                    {logisticsRiskEvents.map((event) => (
                      <option key={event} value={event}>{event}</option>
                    ))}
                  </select>
                </div>
              </aside>

              <div className="logistics-main-panel">
                <section className="panel logistics-map-panel">
                  <div className="panel-heading small logistics-map-header">
                    <div>
                      <h2>Interactive Global Map</h2>
                      <p>Shipments in transit, reroute options, and high-risk corridors.</p>
                    </div>
                    <div className="logistics-map-meta">
                      <span>{showRiskZones ? 'Risk zones ON' : 'Risk zones OFF'}</span>
                      <span>{showTraffic ? 'Traffic ON' : 'Traffic OFF'}</span>
                    </div>
                  </div>
                  <div className="logistics-map-wrap">
                    <svg viewBox="0 0 420 260" className="logistics-map-svg">
                      <defs>
                        <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto" markerUnits="strokeWidth">
                          <path d="M0,0 L10,5 L0,10 Z" fill="#38bdf8" />
                        </marker>
                        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <rect x="0" y="0" width="420" height="260" fill="rgba(5, 12, 27, 0.9)" />
                      <image
                        href="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/BlankMap-World6.svg/2560px-BlankMap-World6.svg.png"
                        x="0"
                        y="0"
                        width="420"
                        height="260"
                        opacity="0.28"
                        preserveAspectRatio="xMidYMid slice"
                      />
                      <rect x="0" y="0" width="420" height="260" fill="rgba(2, 8, 28, 0.35)" />
                      {blockedRegions.map((region) => (
                        <g key={region.label}>
                          <circle cx={region.left + 42} cy={region.top + 22} r="18" fill="rgba(244,63,94,0.24)" />
                          <circle cx={region.left + 42} cy={region.top + 22} r="8" fill="#f87171" />
                          <text x={region.left + 42} y={region.top + 26} fill="#fee2e2" fontSize="12" textAnchor="middle">{region.label}</text>
                        </g>
                      ))}
                      {logisticsRoutes.map((route) => {
                        const isSelected = selectedRouteId === route.id;
                        const isHovered = hoveredRouteId === route.id;
                        const strokeColor = isSelected ? '#34d399' : isHovered ? '#38bdf8' : 'rgba(56,189,248,0.55)';
                        const strokeWidth = isSelected ? 5 : isHovered ? 4 : 3;
                        return (
                          <g key={route.id}>
                            <path
                              d={`M ${route.coords[0][0]} ${route.coords[0][1]} C ${(route.coords[0][0] + route.coords[1][0]) / 2} ${route.coords[0][1] - 28}, ${(route.coords[0][0] + route.coords[1][0]) / 2} ${route.coords[1][1] + 28}, ${route.coords[1][0]} ${route.coords[1][1]}`}
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth={strokeWidth}
                              strokeLinecap="round"
                              strokeDasharray="8 8"
                              markerEnd="url(#arrow)"
                              className="route-line"
                              onMouseEnter={() => setHoveredRouteId(route.id)}
                              onMouseLeave={() => setHoveredRouteId(null)}
                              onClick={() => setSelectedRouteId(route.id)}
                            />
                            <circle cx={route.coords[0][0]} cy={route.coords[0][1]} r="7" fill={isSelected ? '#22c55e' : '#38bdf8'} opacity="0.92" />
                            <circle cx={route.coords[1][0]} cy={route.coords[1][1]} r="7" fill={isSelected ? '#22c55e' : '#38bdf8'} opacity="0.92" />
                            <text x={(route.coords[0][0] + route.coords[1][0]) / 2} y={(route.coords[0][1] + route.coords[1][1]) / 2 - 16} fill="#e2e8f0" fontSize="11" textAnchor="middle">{route.label}</text>
                          </g>
                        );
                      })}
                      {logisticsShipments.map((shipment, index) => {
                        const route = logisticsRoutes.find((route) => route.label === shipment.route);
                        if (!route) return null;
                        const x = route.coords[0][0] + (route.coords[1][0] - route.coords[0][0]) * (shipment.progress / 100);
                        const y = route.coords[0][1] + (route.coords[1][1] - route.coords[0][1]) * (shipment.progress / 100);
                        return (
                          <g key={shipment.id} className="shipment-marker" style={{ animationDelay: `${index * 0.2}s` }}>
                            <circle cx={x} cy={y} r="6" fill={shipment.status === 'Delayed' ? '#fb923c' : '#38bdf8'} opacity="0.98" />
                            <circle cx={x} cy={y} r="12" fill="url(#halo)" />
                            <text x={x + 12} y={y + 4} fill="#e2e8f0" fontSize="10">{shipment.id}</text>
                          </g>
                        );
                      })}
                    </svg>
                    <div className="logistics-route-tooltip">
                      <strong>{activeRoute ? activeRoute.label : 'Hover or click a route'}</strong>
                      <p>{activeRoute ? `${activeRoute.from} → ${activeRoute.to}` : 'Inspect corridor risk and ETA by moving over a route.'}</p>
                      {activeRoute && (
                        <p>Risk: {activeRoute.risk} · ETA: {activeRoute.eta} · Cost: {activeRoute.cost}</p>
                      )}
                      {selectedRoute && !hoveredRoute && <p className="hint-text">Selected route details shown here.</p>}
                    </div>
                  </div>
                </section>

                <div className="logistics-lower-grid">
                  <section className="panel logistics-orders-panel">
                    <div className="panel-heading small">
                      <div>
                        <h2>Logistics Orders & Recommendations</h2>
                        <p>Filtered orders based on your selected region, carrier, and risk.</p>
                      </div>
                    </div>
                    <div className="table-scroll">
                      <table className="orders-table">
                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>Origin</th>
                            <th>Destination</th>
                            <th>Carrier</th>
                            <th>Status</th>
                            <th>ETA</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredOrders.map((order) => (
                            <tr key={order.order}>
                              <td>{order.order}</td>
                              <td>{order.origin}</td>
                              <td>{order.destination}</td>
                              <td>{order.carrier}</td>
                              <td>
                                <span className={`orders-status-chip status-${order.status.toLowerCase().replace(/ /g, '-')}`}>
                                  <span className={`status-dot status-${order.status.toLowerCase().replace(/ /g, '-')}`} />
                                  {order.status}
                                </span>
                              </td>
                              <td>{order.eta}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  <section className="panel logistics-right-panel">
                    <div className="panel-heading small">
                      <div>
                        <h2>Shipment Dashboard</h2>
                        <p>Overview metrics and route recommendations.</p>
                      </div>
                    </div>
                    <div className="status-bargraph-panel">
                      {orderStatusOverview.map((item) => {
                        const percent = Math.round((item.value / statusMax) * 100);
                        return (
                          <div key={item.label} className="status-bargraph-row">
                            <div className="status-bargraph-meta">
                              <span>{item.label}</span>
                              <strong>{item.value}</strong>
                            </div>
                            <div className="status-bargraph-track">
                              <div className="status-bargraph-fill" style={{ width: `${percent}%`, background: item.color }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>

                <section className="panel logistics-ai-insights-panel">
                  <div className="panel-heading small">
                    <div>
                      <h2>AI Insights & Recommendations</h2>
                      <p>Predictive alerts and route guidance for logistics teams.</p>
                    </div>
                  </div>
                  <div className="ai-insights-grid">
                    {aiInsightsData.map((insight) => (
                      <article key={insight.title} className={`ai-insight-card status-${insight.status}`}>
                        <div className="ai-insight-card-header">
                          <strong>{insight.title}</strong>
                          <span className={`insight-status-pill ${insight.status}`}>{insight.status}</span>
                        </div>
                        <p>{insight.description}</p>
                        <div className="ai-insight-meta">
                          <span>{insight.impact}</span>
                          <span>{insight.confidence}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </section>
        ) : activePage === 'global-logistics' ? (
          <section className="global-logistics-page">
            <div className="global-logistics-kpi-row">
              {globalLogisticsKPIs.map((item) => (
                <article key={item.label} className={`global-kpi-card ${item.variant}`}>
                  <span>{item.label}</span>
                  <h2>{item.value}</h2>
                </article>
              ))}
            </div>

            <div className="global-logistics-body">
              <aside className="panel global-logistics-filter-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>View Filters</h2>
                    <p>Filter shipments, risk corridors, and carrier performance.</p>
                  </div>
                </div>
                <div className="filter-field">
                  <label>Region</label>
                  <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)}>
                    {logisticsRegions.map((region) => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-field">
                  <label>Carrier</label>
                  <select value={selectedCarrier} onChange={(e) => setSelectedCarrier(e.target.value)}>
                    {logisticsCarriers.map((carrier) => (
                      <option key={carrier} value={carrier}>{carrier}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-field">
                  <label>Date / Time</label>
                  <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
                    {logisticsDates.map((date) => (
                      <option key={date} value={date}>{date}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-field">
                  <label>Risk Event</label>
                  <select value={selectedRiskEvent} onChange={(e) => setSelectedRiskEvent(e.target.value)}>
                    {logisticsRiskEvents.map((event) => (
                      <option key={event} value={event}>{event}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-subtitle">Layer Toggles</div>
                <div className="toggle-row">
                  <label className="toggle-pill">
                    <span>Risk Zones</span>
                    <input type="checkbox" checked={showRiskZones} onChange={() => setShowRiskZones((prev) => !prev)} />
                  </label>
                  <label className="toggle-pill">
                    <span>Traffic</span>
                    <input type="checkbox" checked={showTraffic} onChange={() => setShowTraffic((prev) => !prev)} />
                  </label>
                  <label className="toggle-pill">
                    <span>Weather</span>
                    <input type="checkbox" checked={showWeather} onChange={() => setShowWeather((prev) => !prev)} />
                  </label>
                </div>
                <div className="filter-subtitle">Actions</div>
                <div className="action-buttons">
                  <button className="action-button">Issue Alert</button>
                  <button className="action-button secondary">Reroute Order</button>
                  <button className="action-button secondary">Export Report</button>
                </div>
              </aside>

              <div className="global-logistics-main-panel">
                <div className="global-logistics-top-row">
                  <section className="panel global-logistics-map-panel">
                    <div className="panel-heading small logistics-map-header">
                      <div>
                        <h2>Interactive Global Map</h2>
                        <p>Global shipment corridors and active risk alerts.</p>
                      </div>
                      <div className="logistics-map-meta">
                        <span>{showRiskZones ? 'Risk zones ON' : 'Risk zones OFF'}</span>
                        <span>{showTraffic ? 'Traffic ON' : 'Traffic OFF'}</span>
                        <span>{showWeather ? 'Weather ON' : 'Weather OFF'}</span>
                      </div>
                    </div>
                    <div className="global-logistics-map-wrap">
                      <svg viewBox="0 0 540 320" className="global-logistics-map-svg">
                        <defs>
                          <marker id="global-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto" markerUnits="strokeWidth">
                            <path d="M0,0 L10,5 L0,10 Z" fill="#7dd3fc" />
                          </marker>
                          <radialGradient id="global-halo" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <rect x="0" y="0" width="540" height="320" fill="#07101f" />
                        <g fill="#16335c" opacity="0.8">
                          <path d="M12 190 C32 150 82 130 144 128 C202 126 244 150 334 130 C402 114 442 146 486 170 C520 188 538 214 528 236 L526 292 H14 Z" />
                          <path d="M24 92 C62 58 116 50 154 74 C188 96 204 124 246 122 C284 120 314 98 360 96 C402 94 442 126 494 146 C532 162 536 186 532 206 L522 214 C502 198 468 172 420 162 C376 154 336 158 300 150 C262 142 224 126 182 116 C136 102 82 92 24 92 Z" />
                        </g>
                        {globalLogisticsRoutes.map((route) => {
                          const isSelected = selectedRouteId === route.id;
                          const isHovered = hoveredRouteId === route.id;
                          const strokeColor = isSelected ? '#34d399' : isHovered ? '#7dd3fc' : 'rgba(125,211,252,0.65)';
                          const strokeWidth = isSelected ? 5 : isHovered ? 4 : 3;
                          return (
                            <g key={route.id}>
                              <path
                                d={`M ${route.coords[0][0]} ${route.coords[0][1]} C ${(route.coords[0][0] + route.coords[1][0]) / 2} ${route.coords[0][1] - 20}, ${(route.coords[0][0] + route.coords[1][0]) / 2} ${route.coords[1][1] + 20}, ${route.coords[1][0]} ${route.coords[1][1]}`}
                                fill="none"
                                stroke={strokeColor}
                                strokeWidth={strokeWidth}
                                strokeLinecap="round"
                                markerEnd="url(#global-arrow)"
                                onMouseEnter={() => setHoveredRouteId(route.id)}
                                onMouseLeave={() => setHoveredRouteId(null)}
                                onClick={() => setSelectedRouteId(route.id)}
                              />
                              <circle cx={route.coords[0][0]} cy={route.coords[0][1]} r="8" fill={isSelected ? '#34d399' : '#7dd3fc'} opacity="0.9" />
                              <circle cx={route.coords[1][0]} cy={route.coords[1][1]} r="8" fill={isSelected ? '#34d399' : '#7dd3fc'} opacity="0.9" />
                              <text x={(route.coords[0][0] + route.coords[1][0]) / 2} y={(route.coords[0][1] + route.coords[1][1]) / 2 - 14} fill="#e2e8f0" fontSize="11" textAnchor="middle">{route.label}</text>
                            </g>
                          );
                        })}
                        {globalLogisticsOrders.map((order, index) => {
                          const route = globalLogisticsRoutes[index % globalLogisticsRoutes.length];
                          const progress = 0.2 + (index * 0.25);
                          const x = route.coords[0][0] + (route.coords[1][0] - route.coords[0][0]) * progress;
                          const y = route.coords[0][1] + (route.coords[1][1] - route.coords[0][1]) * progress;
                          return (
                            <g key={order.order} className="shipment-marker" style={{ animationDelay: `${index * 0.15}s` }}>
                              <circle cx={x} cy={y} r="7" fill={order.status === 'High Risk' ? '#f97316' : '#7dd3fc'} opacity="0.95" />
                              <circle cx={x} cy={y} r="14" fill="url(#global-halo)" />
                            </g>
                          );
                        })}
                        {showRiskZones && (
                          <g>
                            <circle cx="192" cy="106" r="24" fill="rgba(244,63,94,0.24)" />
                            <circle cx="498" cy="184" r="22" fill="rgba(244,63,94,0.24)" />
                          </g>
                        )}
                      </svg>
                    </div>
                  </section>

                  <section className="panel global-logistics-status-panel">
                    <div className="panel-heading small">
                      <div>
                        <h2>Shipment Status Overview</h2>
                        <p>Status by corridor and risk level.</p>
                      </div>
                    </div>
                    <div className="status-chart-list">
                      {globalLogisticsStatus.map((item) => (
                        <div key={item.label} className="status-chart-item">
                          <span>{item.label}</span>
                          <strong>{item.value}</strong>
                          <div className="status-bar">
                            <div className="status-bar-fill" style={{ width: `${Math.min(item.value, 100)}%`, background: item.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="risk-breakdown-card">
                      <h3>Risk Level Breakdown</h3>
                      <div className="risk-donut" style={{ background: `conic-gradient(${globalRiskBreakdown.map((slice, index) => `${slice.color} ${index === 0 ? 0 : globalRiskBreakdown.slice(0, index).reduce((sum, item) => sum + item.value, 0)}% ${globalRiskBreakdown.slice(0, index + 1).reduce((sum, item) => sum + item.value, 0)}%`).join(', ')})` }} />
                      <div className="risk-legend">
                        {globalRiskBreakdown.map((item) => (
                          <div key={item.label} className="risk-legend-item">
                            <span className="risk-swatch" style={{ background: item.color }} />
                            <span>{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                </div>

                <div className="global-logistics-bottom-row">
                  <section className="panel global-logistics-orders-panel">
                    <div className="panel-heading small">
                      <div>
                        <h2>Logistics Orders & Recommendations</h2>
                        <p>Operational order list and suggested responses.</p>
                      </div>
                    </div>
                    <div className="table-scroll">
                      <table className="orders-table">
                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>Origin</th>
                            <th>Destination</th>
                            <th>Carrier</th>
                            <th>Status</th>
                            <th>ETA</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredGlobalOrders.map((order) => (
                            <tr key={order.order}>
                              <td>{order.order}</td>
                              <td>{order.origin}</td>
                              <td>{order.destination}</td>
                              <td>{order.carrier}</td>
                              <td>
                                <span className={`orders-status-chip status-${order.status.toLowerCase().replace(/ /g, '-')}`}>
                                  <span className={`status-dot status-${order.status.toLowerCase().replace(/ /g, '-')}`} />
                                  {order.status}
                                </span>
                              </td>
                              <td>{order.eta}</td>
                              <td>{order.action}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  <section className="panel global-logistics-summary-panel">
                    <div className="panel-heading small">
                      <div>
                        <h2>Analytics & Recommendations</h2>
                        <p>Transit, lead time, and route optimization summaries.</p>
                      </div>
                    </div>
                    <div className="trend-chart-wrap compact">
                      <svg viewBox="0 0 420 160" className="trend-chart-svg">
                        <polyline
                          fill="none"
                          stroke="#22c55e"
                          strokeWidth="3"
                          points={globalTransitTrend.map((point, index) => `${40 + index * 92} ${130 - Math.min(point.value, 160)}` ).join(' ')}
                        />
                        {globalTransitTrend.map((point, index) => (
                          <circle key={point.label} cx={40 + index * 92} cy={130 - Math.min(point.value, 160)} r="4" fill="#22c55e" />
                        ))}
                      </svg>
                      <div className="trend-keynotes compact">
                        <span>Transit volumes peaked through Europe.</span>
                        <span>Red Sea disruption pushed reroutes north.</span>
                      </div>
                    </div>
                    <div className="lead-list">
                      {globalLeadTimeBreakdown.map((item) => (
                        <div key={item.label} className="lead-item">
                          <div className="lead-label">
                            <span>{item.label}</span>
                            <strong>{item.days} days</strong>
                          </div>
                          <div className="lead-bar">
                            <div className="lead-fill" style={{ width: `${Math.min(item.days, 100)}%`, background: item.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="route-recommendation-list">
                      {globalRouteRecommendations.map((route) => (
                        <div key={route.id} className="route-card">
                          <div className="route-card-top">
                            <strong>{route.id}</strong>
                            <span>{route.risk} risk</span>
                          </div>
                          <div className="route-card-metrics">
                            <span>{route.cost}</span>
                            <span>{route.transit}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <section className="panel global-ai-insights-panel">
                  <div className="panel-heading small">
                    <div>
                      <h2>AI Insights & Recommendations</h2>
                      <p>Actionable alerts, priority actions, and route optimization guidance.</p>
                    </div>
                  </div>
                  <div className="ai-insights-grid">
                    {aiInsightsData.map((insight) => (
                      <article key={insight.title} className={`ai-insight-card status-${insight.status}`}>
                        <div className="ai-insight-card-header">
                          <strong>{insight.title}</strong>
                          <span className={`insight-status-pill ${insight.status}`}>{insight.status}</span>
                        </div>
                        <p>{insight.description}</p>
                        <div className="ai-insight-meta">
                          <span>{insight.impact}</span>
                          <span>{insight.confidence}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </section>
        ) : activePage === 'shock' ? (
          <section className="shock-page">
            <div className="shock-summary-row">
              <article className="summary-card">
                <span className="summary-label">Global shock index</span>
                <h2>74</h2>
                <p className="summary-note">+11 pts — elevated</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Active hotspots</span>
                <h2>6</h2>
                <p className="summary-note">3 critical, 3 watch</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Components exposed</span>
                <h2>5 / 6</h2>
                <p className="summary-note">via sourcing region</p>
              </article>
              <article className="summary-card">
                <span className="summary-label">Worst-case cost impact</span>
                <h2>+$840</h2>
                <p className="summary-note">per unit (Taiwan scenario)</p>
              </article>
            </div>

            <div className="shock-scenario-row">
              <div className="shock-scenario-select">
                <span className="summary-label">Scenario</span>
                <select
                  value={selectedShockScenario}
                  onChange={(e) => setSelectedShockScenario(e.target.value)}
                >
                  {shockScenarios.map((scenario) => (
                    <option key={scenario.value} value={scenario.value}>
                      {scenario.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="shock-alert-strip">
              <span>Urgent — Further US-China tariff hike signals building</span>
              <span className="shock-alert-percent">52% probability of additional escalation</span>
            </div>

            <div className="shock-grid">
              <section className="panel shock-risk-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Country risk exposure</h2>
                    <p>Current geopolitical stress by sourcing market</p>
                  </div>
                </div>
                <table className="risk-table">
                  <thead>
                    <tr>
                      <th>Country</th>
                      <th>Risk score</th>
                      <th>Trend</th>
                      <th>Components</th>
                    </tr>
                  </thead>
                  <tbody>
                    {countryRiskExposure.map((row) => (
                      <tr key={row.country}>
                        <td>{row.country}</td>
                        <td>{row.score}</td>
                        <td>{row.trend}</td>
                        <td>{row.components}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section className="panel shock-probability-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Shock probability — 90-day window</h2>
                  </div>
                </div>
                <div className="probability-chart">
                  <div className="probability-axis">
                    <span>100%</span>
                    <span>75%</span>
                    <span>50%</span>
                    <span>25%</span>
                    <span>0%</span>
                  </div>
                  <div className="probability-plot">
                    <div className="probability-line" />
                    <div className="probability-point" style={{ left: '95%' }} />
                  </div>
                </div>
              </section>
            </div>

            <div className="shock-impact-row">
              <section className="panel impact-panel">
                <div className="panel-heading small">
                  <div>
                    <h2>Scenario impact by component</h2>
                  </div>
                </div>
                <div className="impact-list">
                  {componentImpactRows.map((row) => (
                    <div key={row.label} className="impact-row">
                      <div className="impact-label">
                        <span>{row.label}</span>
                        <strong>{row.impact}</strong>
                      </div>
                      <div className="impact-bar-track">
                        <div className="impact-bar-fill" style={{ width: `${row.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="panel live-feed-panel">
              <div className="panel-heading small">
                <div>
                  <h2>Live signal feed</h2>
                  <p>Latest trade and tariff intelligence alerts</p>
                </div>
              </div>
              <div className="live-feed-list">
                {shockSignalFeed.map((item, idx) => (
                  <div key={idx} className="live-feed-item">
                    <span className="feed-status" />
                    <p>{item.text}</p>
                    <span className="feed-time">{item.ago}</span>
                  </div>
                ))}
              </div>
            </section>
          </section>
        ) : activePage === 'scenario' ? (
          <section className="scenario-grid">
            <section className="panel scenario-sidebar">
              <div className="panel-heading small">
                <div>
                  <h2>Scenario planner</h2>
                  <p>Configure event, component, horizon and priority.</p>
                </div>
              </div>
              <div className="scenario-field">
                <label>Event type</label>
                <select value={selectedEventType} onChange={(e) => setSelectedEventType(e.target.value)}>
                  {scenarioEventTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="scenario-field">
                <label>Affected component</label>
                <select value={selectedScenarioComponent} onChange={(e) => setSelectedScenarioComponent(e.target.value)}>
                  {scenarioComponents.map((component) => (
                    <option key={component} value={component}>{component}</option>
                  ))}
                </select>
              </div>
              <div className="scenario-field">
                <label>Simulation horizon</label>
                <select value={selectedSimulationHorizon} onChange={(e) => setSelectedSimulationHorizon(e.target.value)}>
                  {scenarioHorizons.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="scenario-field">
                <label>Priority</label>
                <select value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value)}>
                  {scenarioPriorities.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <button className="run-scenario-button">Run Simulation</button>
            </section>

            <section className="panel scenario-results">
              <div className="panel-heading small">
                <div>
                  <h2>Scenario comparison</h2>
                  <p>Compare alternative responses across fulfillment, cost, lead, risk, and confidence.</p>
                </div>
              </div>
              <div className="scenario-comparison-table">
                <div className="comparison-row comparison-header">
                  <span>Metric</span>
                  {scenarioPlans.map((plan) => (
                    <span key={plan.id}>{plan.id}</span>
                  ))}
                </div>
                {['Fulfilment %', 'Cost Delta', 'Lead Time', 'Risk Score', 'Confidence'].map((metric) => (
                  <div className="comparison-row" key={metric}>
                    <span>{metric}</span>
                    {scenarioPlans.map((plan) => (
                      <span key={`${plan.id}-${metric}`}>{
                        metric === 'Fulfilment %' ? plan.fulfilment :
                        metric === 'Cost Delta' ? plan.cost :
                        metric === 'Lead Time' ? plan.lead :
                        metric === 'Risk Score' ? plan.risk :
                        plan.confidence
                      }</span>
                    ))}
                  </div>
                ))}
              </div>
              <div className="scenario-chart-panel">
                <div className="scenario-radar-card">
                  <div className="scenario-radar-header">
                    <div>
                      <h3>Multi-axis comparison</h3>
                      <p>Scenario alignment by fulfillment, cost, speed, safety, and confidence.</p>
                    </div>
                    {selectedRadarPlan && <span className="selected-plan-tag">Best: {selectedRadarPlan.title}</span>}
                  </div>
                  <div className="scenario-radar-wrap">
                    <svg viewBox="0 0 300 300" className="scenario-radar-svg">
                      {[20, 40, 60, 80, 100].map((value) => (
                        <circle key={value} cx="150" cy="150" r={(value / 100) * 110} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="1" />
                      ))}
                      {scenarioAxes.map((axis, index) => {
                        const angle = (Math.PI * 2 * index) / scenarioAxes.length - Math.PI / 2;
                        const x = 150 + Math.cos(angle) * 105;
                        const y = 150 + Math.sin(angle) * 105;
                        return (
                          <g key={axis}>
                            <line x1="150" y1="150" x2={x} y2={y} stroke="rgba(148,163,184,0.26)" strokeWidth="1" />
                            <text x={x} y={y} fill="#94a3b8" fontSize="11" textAnchor={x > 150 ? 'start' : x < 150 ? 'end' : 'middle'} dominantBaseline={y > 150 ? 'hanging' : 'central'}>{axis}</text>
                          </g>
                        );
                      })}
                      {scenarioRadarData.map((plan, idx) => (
                        <polygon
                          key={plan.id}
                          points={plan.radarPoints}
                          fill={`rgba(${idx * 40 + 40}, 149, 255, 0.12)`}
                          stroke={`rgba(${idx * 40 + 40}, 149, 255, 0.4)`}
                          strokeWidth="1.5"
                        />
                      ))}
                      {selectedRadarPlan && (
                        <polygon
                          points={selectedRadarPlan.radarPoints}
                          fill="rgba(56, 189, 248, 0.26)"
                          stroke="#38bdf8"
                          strokeWidth="3"
                        />
                      )}
                    </svg>
                  </div>
                  <div className="scenario-radar-legend">
                    {scenarioRadarData.map((plan, idx) => (
                      <div key={plan.id} className="legend-item">
                        <span className="legend-mark" style={{ background: `rgba(${idx * 40 + 40}, 149, 255, 0.8)` }} />
                        <span>{plan.id}: {plan.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </section>
        ) : (
          <section className="placeholder-panel panel">
            <div className="panel-heading small">
              <div>
                <h2>Page content</h2>
                <p>Data for this section will appear here as part of the next design iteration.</p>
              </div>
            </div>
            <div className="placeholder-body">
              {activePage === 'geography' && <p>Geography and vendor mapping with supplier exposures and region risk.</p>}
              {activePage === 'shock' && <p>Geopolitical shock overview with war damage, timeline, and action recommendations.</p>}
            </div>
          </section>
        )}

        <footer className="executive-strip">
          <h3>Executive briefing</h3>
          <p>{briefing.summary}</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
